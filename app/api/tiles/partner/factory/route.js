import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const CATEGORIES = ['BOTH', 'TILES', 'SANITARYWARE', 'CIVIL', 'COLOUR', 'FURNITURE'];
const TILE_FOCUS = ['BOTH', 'TILES', 'SANITARYWARE'];
const CLUSTERS = ['NH_8A', 'JETPAR_ROAD', 'LAKHDHIRPUR_ROAD', 'RAFALESHWAR', 'THANGADH', 'OTHER'];
const KINDS = ['FACTORY', 'SHOWROOM', 'SHOP', 'MANUFACTURER'];
const UNITS = ['unit', 'bag', 'ton', 'kg', 'piece', 'sqft', 'cuft', 'm', 'litre', 'sheet', 'day'];
const ORDERS_TABLE = 'tile_orders';
const BUCKETS = { photo: 'shop-images', gst: 'tile-docs' };
const COLUMNS = { photo: 'doc_site_photo_path', gst: 'doc_gst_path' };
const MAX_BYTES = 4 * 1024 * 1024;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GST_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DEFAULT_SETTINGS = { id: 1, free_trial_days: 30, commission_enabled: true, commission_percent: 15, recharge_packs: '500,1000,2500,5000,10000' };

const MSG = {
  BAD_PHONE: 'A valid 10-digit mobile number is required.',
  BAD_EMAIL: 'A valid email address is required.',
  EMAIL_REQUIRED: 'Enter the email address saved for this shop.',
  EMAIL_MISMATCH: 'The email does not match this mobile number.',
  NAME_ADDR: 'Shop name and address are required.',
  BAD_GSTIN: 'GST number is not valid.',
  GPS_REQUIRED: 'Live shop location is required.',
  BAD_PLAN: 'Choose a valid business type and plan.',
  ITEMS_REQUIRED: 'Select at least one item.',
  PLAN_EXPIRED: 'Your plan has expired. Please renew.',
  NOT_FOUND: 'Shop not found.',
  BAD_ITEM: 'This item is not part of your plan.',
  BAD_RATE: 'Rate must be a number between 0 and 100000000.',
  TOO_LARGE: 'File is too large. Maximum size is 4 MB.',
  BAD_FILE: 'Upload a JPG, PNG, WEBP or PDF file.',
  BAD_REQUEST: 'Invalid request.',
  DB: 'Server error. Please try again.',
};
const fail = (code, status) => NextResponse.json({ code, error: MSG[code] || code }, { status: status || 400 });

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? '+91' + digits : '';
}
function cleanEmail(raw) {
  const e = String(raw || '').trim().toLowerCase().slice(0, 120);
  return EMAIL_RE.test(e) ? e : '';
}
function geo(v, lo, hi) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return isFinite(n) && n >= lo && n <= hi ? n : null;
}
function gstinValid(raw) {
  const g = String(raw || '').trim().toUpperCase();
  if (!GSTIN_RE.test(g)) return false;
  const st = Number(g.slice(0, 2));
  if (!((st >= 1 && st <= 38) || st === 97 || st === 99)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const prod = GST_CHARS.indexOf(g[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  return GST_CHARS[(36 - (sum % 36)) % 36] === g[14];
}
const isExpired = (f) => Boolean(f && f.plan_expires_at && new Date(f.plan_expires_at).getTime() < Date.now());

async function signed(bucket, path) {
  if (!path) return '';
  try {
    const { data } = await db.storage.from(bucket).createSignedUrl(path, 3600);
    return (data && data.signedUrl) || '';
  } catch (e) {
    return '';
  }
}
async function withUrls(f) {
  if (!f) return f;
  return { ...f, photo_url: await signed(BUCKETS.photo, f.doc_site_photo_path), gst_url: await signed(BUCKETS.gst, f.doc_gst_path) };
}

async function loadCatalog() {
  let settings = DEFAULT_SETTINGS;
  let plans = [];
  try {
    const s = await db.from('platform_settings').select('*').eq('id', 1).maybeSingle();
    if (!s.error && s.data) settings = s.data;
  } catch (e) {}
  try {
    const p = await db.from('category_plans').select('*').order('sort_order', { ascending: true });
    if (!p.error && Array.isArray(p.data)) plans = p.data;
  } catch (e) {}
  return { settings, plans };
}

async function authFactory(phone, email) {
  const { data: f, error } = await db.from('tile_factories').select('*').eq('owner_phone', phone).maybeSingle();
  if (error) return { res: fail('DB', 500) };
  if (!f) return { none: true };
  if (f.owner_email) {
    const given = cleanEmail(email);
    if (!given) return { res: fail('EMAIL_REQUIRED', 401) };
    if (given !== String(f.owner_email).toLowerCase()) return { res: fail('EMAIL_MISMATCH', 401) };
  }
  return { f };
}
function planFields(b, rows) {
  const list = Array.isArray(rows) ? rows : [];
  const focus = CATEGORIES.indexOf(b.category_focus) >= 0 ? b.category_focus : '';
  if (!focus) return { code: 'BAD_PLAN' };
  if (TILE_FOCUS.indexOf(focus) >= 0) {
    const tier = String(b.plan_tier || '');
    if (!list.some((r) => r.group_cat === 'tiles' && r.item_key === tier)) return { code: 'BAD_PLAN' };
    return { focus, tier, subs: [] };
  }
  const group = focus.toLowerCase();
  const valid = list.filter((r) => r.group_cat === group).map((r) => r.item_key);
  const given = Array.isArray(b.sub_items) ? b.sub_items.map(String) : [];
  const subs = given.filter((k, i) => valid.indexOf(k) >= 0 && given.indexOf(k) === i);
  if (!subs.length) return { code: 'ITEMS_REQUIRED' };
  return { focus, tier: null, subs };
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const cat = await loadCatalog();
  if (sp.get('view') === 'plans') return NextResponse.json(cat);

  const phone = cleanPhone(sp.get('phone'));
  if (!phone) return fail('BAD_PHONE');
  const a = await authFactory(phone, sp.get('email'));
  if (a.res) return a.res;
  if (a.none) return NextResponse.json({ factory: null, orders: [], items: [], ...cat });
  const factory = a.f;

  let orders = [];
  try {
    let r = await db.from(ORDERS_TABLE).select('*').eq('factory_id', factory.id).order('created_at', { ascending: false }).limit(100);
    if (r.error) r = await db.from(ORDERS_TABLE).select('*').eq('factory_id', factory.id).limit(100);
    if (!r.error && Array.isArray(r.data)) orders = r.data;
  } catch (e) {
    orders = [];
  }
  let items = [];
  try {
    const r = await db.from('shop_items').select('*').eq('factory_id', factory.id);
    if (!r.error && Array.isArray(r.data)) items = r.data;
  } catch (e) {
    items = [];
  }
  return NextResponse.json({ factory: await withUrls(factory), orders, items, ...cat });
}

async function uploadDoc(req) {
  const fd = await req.formData();
  const phone = cleanPhone(fd.get('phone'));
  const kind = String(fd.get('kind') || '');
  const file = fd.get('file');
  if (!phone) return fail('BAD_PHONE', 401);
  if (!BUCKETS[kind]) return fail('BAD_REQUEST');
  if (!file || typeof file !== 'object' || !file.size) return fail('BAD_FILE');
  if (file.size > MAX_BYTES) return fail('TOO_LARGE', 413);

  const mime = String(file.type || '').toLowerCase();
  const allowed = kind === 'gst' ? ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] : ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.indexOf(mime) < 0) return fail('BAD_FILE');

  const a = await authFactory(phone, fd.get('email'));
  if (a.res) return a.res;
  if (a.none) return fail('NOT_FOUND', 404);
  const factory = a.f;

  const path = factory.id + '/' + kind + '-' + Date.now() + '.' + EXT[mime];
  const buf = Buffer.from(await file.arrayBuffer());
  const up = await db.storage.from(BUCKETS[kind]).upload(path, buf, { contentType: mime, upsert: false });
  if (up.error) return fail('DB', 500);

  const patch = { [COLUMNS[kind]]: path };
  if (factory.verify_status === 'REJECTED') {
    patch.verify_status = 'PENDING';
    patch.reject_reason = null;
  }
  const { data: updated, error } = await db.from('tile_factories').update(patch).eq('id', factory.id).select().single();
  if (error) return fail('DB', 500);
  return NextResponse.json({ factory: await withUrls(updated) });
}
async function saveItem(b, phone) {
  const a = await authFactory(phone, b.email);
  if (a.res) return a.res;
  if (a.none) return fail('NOT_FOUND', 404);
  const f = a.f;
  if (isExpired(f)) return fail('PLAN_EXPIRED', 403);
  const key = String(b.item_key || '');
  if (!Array.isArray(f.sub_items) || f.sub_items.indexOf(key) < 0) return fail('BAD_ITEM');

  let rate = null;
  if (b.rate_inr !== null && b.rate_inr !== undefined && String(b.rate_inr).trim() !== '') {
    const n = Number(b.rate_inr);
    if (!isFinite(n) || n < 0 || n > 100000000) return fail('BAD_RATE');
    rate = Math.round(n * 100) / 100;
  }
  const unit = UNITS.indexOf(b.unit) >= 0 ? b.unit : 'unit';
  const row = {
    factory_id: f.id,
    item_key: key,
    brand_name: String(b.brand_name || '').trim().slice(0, 60) || null,
    unit,
    rate_inr: rate,
    in_stock: b.in_stock !== false,
    note: String(b.note || '').trim().slice(0, 200) || null,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await db.from('shop_items').upsert(row, { onConflict: 'factory_id,item_key' }).select().single();
  if (error) return fail('DB', 500);
  return NextResponse.json({ item: data });
}

async function setPlan(b, phone) {
  const a = await authFactory(phone, b.email);
  if (a.res) return a.res;
  if (a.none) return fail('NOT_FOUND', 404);
  const cat = await loadCatalog();
  const p = planFields(b, cat.plans);
  if (p.code) return fail(p.code);
  const { data, error } = await db.from('tile_factories')
    .update({ category_focus: p.focus, plan_tier: p.tier, sub_items: p.subs })
    .eq('id', a.f.id).select().single();
  if (error) return fail('DB', 500);
  return NextResponse.json({ factory: await withUrls(data) });
}

export async function POST(req) {
  const ctype = req.headers.get('content-type') || '';
  if (ctype.includes('multipart/form-data')) return uploadDoc(req);

  const b = await req.json().catch(() => null);
  if (!b) return fail('BAD_REQUEST');
  const phone = cleanPhone(b.owner_phone || b.phone);
  if (!phone) return fail('BAD_PHONE');

  if (b.action === 'save_item') return saveItem(b, phone);
  if (b.action === 'set_plan') return setPlan(b, phone);

  const business_name = String(b.business_name || '').trim().slice(0, 120);
  const address = String(b.address || '').trim().slice(0, 300);
  if (business_name.length < 2 || address.length < 3) return fail('NAME_ADDR');

  const cluster = CLUSTERS.indexOf(b.cluster) >= 0 ? b.cluster : null;
  const kindIn = KINDS.indexOf(b.kind) >= 0 ? b.kind : null;
  const gstin = String(b.gstin || '').trim().toUpperCase();
  const email = cleanEmail(b.owner_email);
  const lat = geo(b.lat, -90, 90);
  const lon = geo(b.lon, -180, 180);
  const hasGeo = lat !== null && lon !== null;

  const a = await authFactory(phone, b.email || b.owner_email);
  if (a.res) return a.res;

  if (a.f) {
    const existing = a.f;
    if (gstin && !gstinValid(gstin)) return fail('BAD_GSTIN');
    if (String(b.owner_email || '').trim() && !email) return fail('BAD_EMAIL');
    const patch = {
      business_name,
      kind: kindIn || existing.kind,
      cluster: cluster || existing.cluster,
      address,
    };
    if (gstin) patch.gstin = gstin;
    if (email) patch.owner_email = email;
    if (hasGeo) {
      patch.lat = lat;
      patch.lon = lon;
    }
    if (existing.verify_status === 'REJECTED') {
      patch.verify_status = 'PENDING';
      patch.reject_reason = null;
    }
    const { data: updated, error } = await db.from('tile_factories').update(patch).eq('id', existing.id).select().single();
    if (error) return fail('DB', 500);
    return NextResponse.json({ factory: await withUrls(updated) });
  }

  if (!email) return fail('BAD_EMAIL');
  if (!gstinValid(gstin)) return fail('BAD_GSTIN');
  if (!hasGeo) return fail('GPS_REQUIRED');
  const cat = await loadCatalog();
  const p = planFields(b, cat.plans);
  if (p.code) return fail(p.code);

  const row = {
    owner_phone: phone,
    owner_email: email,
    business_name,
    kind: kindIn || (TILE_FOCUS.indexOf(p.focus) >= 0 ? 'FACTORY' : 'SHOP'),
    category_focus: p.focus,
    plan_tier: p.tier,
    sub_items: p.subs,
    cluster: cluster || 'NH_8A',
    address,
    gstin,
    lat,
    lon,
    verify_status: 'PENDING',
    wallet_balance: 0,
  };
  const { data: created, error } = await db.from('tile_factories').insert(row).select().single();
  if (error) return fail('DB', 500);
  return NextResponse.json({ factory: await withUrls(created) }, { status: 201 });
}
