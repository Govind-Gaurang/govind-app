import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const CATEGORIES = ['BOTH', 'TILES', 'SANITARYWARE', 'CIVIL', 'COLOUR', 'FURNITURE'];
const CLUSTERS = ['NH_8A', 'JETPAR_ROAD', 'LAKHDHIRPUR_ROAD', 'RAFALESHWAR', 'THANGADH', 'OTHER'];
const KINDS = ['FACTORY', 'SHOWROOM', 'SHOP', 'MANUFACTURER'];
const ORDERS_TABLE = 'tile_orders';
const BUCKETS = { photo: 'shop-images', gst: 'tile-docs' };
const COLUMNS = { photo: 'doc_site_photo_path', gst: 'doc_gst_path' };
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const MAX_BYTES = 4 * 1024 * 1024;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? '+91' + digits : '';
}

function geo(v, lo, hi) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return isFinite(n) && n >= lo && n <= hi ? n : null;
}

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
  return {
    ...f,
    photo_url: await signed(BUCKETS.photo, f.doc_site_photo_path),
    gst_url: await signed(BUCKETS.gst, f.doc_gst_path),
  };
}

export async function GET(req) {
  const phone = cleanPhone(new URL(req.url).searchParams.get('phone'));
  if (!phone) return NextResponse.json({ error: 'Valid 10-digit mobile required.' }, { status: 400 });

  const { data: factory, error } = await db.from('tile_factories').select('*').eq('owner_phone', phone).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!factory) return NextResponse.json({ factory: null, orders: [] });

  let orders = [];
  try {
    let r = await db.from(ORDERS_TABLE).select('*').eq('factory_id', factory.id).order('created_at', { ascending: false }).limit(100);
    if (r.error) r = await db.from(ORDERS_TABLE).select('*').eq('factory_id', factory.id).limit(100);
    if (!r.error && Array.isArray(r.data)) orders = r.data;
  } catch (e) {
    orders = [];
  }
  return NextResponse.json({ factory: await withUrls(factory), orders });
}

async function uploadDoc(req) {
  const fd = await req.formData();
  const phone = cleanPhone(fd.get('phone'));
  const kind = String(fd.get('kind') || '');
  const file = fd.get('file');
  if (!phone) return NextResponse.json({ error: 'Partner mobile required.' }, { status: 401 });
  if (!BUCKETS[kind]) return NextResponse.json({ error: 'Unknown document type.' }, { status: 400 });
  if (!file || typeof file !== 'object' || !file.size) return NextResponse.json({ error: 'Please choose a file.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File is too large. Maximum size is 4 MB.' }, { status: 413 });

  const mime = String(file.type || '').toLowerCase();
  const allowed = kind === 'gst' ? ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] : ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.indexOf(mime) < 0) {
    return NextResponse.json({ error: kind === 'gst' ? 'Upload a JPG, PNG, WEBP or PDF file.' : 'Upload a JPG, PNG or WEBP photo.' }, { status: 400 });
  }

  const { data: factory } = await db.from('tile_factories').select('*').eq('owner_phone', phone).maybeSingle();
  if (!factory) return NextResponse.json({ error: 'Please register your shop first.' }, { status: 404 });

  const path = factory.id + '/' + kind + '-' + Date.now() + '.' + EXT[mime];
  const buf = Buffer.from(await file.arrayBuffer());
  const up = await db.storage.from(BUCKETS[kind]).upload(path, buf, { contentType: mime, upsert: false });
  if (up.error) return NextResponse.json({ error: up.error.message }, { status: 500 });

  const patch = { [COLUMNS[kind]]: path };
  if (factory.verify_status === 'REJECTED') {
    patch.verify_status = 'PENDING';
    patch.reject_reason = null;
  }
  const { data: updated, error } = await db.from('tile_factories').update(patch).eq('id', factory.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ factory: await withUrls(updated) });
}
export async function POST(req) {
  const ctype = req.headers.get('content-type') || '';
  if (ctype.includes('multipart/form-data')) return uploadDoc(req);

  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const phone = cleanPhone(b.owner_phone || b.phone);
  if (!phone) return NextResponse.json({ error: 'Valid 10-digit mobile number is required.' }, { status: 400 });

  const business_name = String(b.business_name || '').trim().slice(0, 120);
  const address = String(b.address || '').trim().slice(0, 300);
  if (business_name.length < 2 || address.length < 3) {
    return NextResponse.json({ error: 'Shop / factory name and address are required.' }, { status: 400 });
  }

  const category_focus = CATEGORIES.indexOf(b.category_focus) >= 0 ? b.category_focus : null;
  const cluster = CLUSTERS.indexOf(b.cluster) >= 0 ? b.cluster : null;
  const kindIn = KINDS.indexOf(b.kind) >= 0 ? b.kind : null;
  const gstin = String(b.gstin || '').trim().toUpperCase();
  if (gstin && !GSTIN_RE.test(gstin)) {
    return NextResponse.json({ error: 'GSTIN must be 15 characters in the standard format.' }, { status: 400 });
  }
  const lat = geo(b.lat, -90, 90);
  const lon = geo(b.lon, -180, 180);
  const hasGeo = lat !== null && lon !== null;

  const { data: existing } = await db.from('tile_factories').select('*').eq('owner_phone', phone).maybeSingle();

  if (existing) {
    const patch = {
      business_name,
      kind: kindIn || existing.kind,
      category_focus: category_focus || existing.category_focus,
      cluster: cluster || existing.cluster,
      address,
      gstin: 'gstin' in b ? (gstin || null) : existing.gstin,
    };
    if (hasGeo) {
      patch.lat = lat;
      patch.lon = lon;
    }
    if (existing.verify_status === 'REJECTED') {
      patch.verify_status = 'PENDING';
      patch.reject_reason = null;
    }
    const { data: updated, error } = await db.from('tile_factories').update(patch).eq('id', existing.id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ factory: await withUrls(updated) });
  }

  const focus = category_focus || 'BOTH';
  const row = {
    owner_phone: phone,
    business_name,
    kind: kindIn || (focus === 'CIVIL' || focus === 'COLOUR' || focus === 'FURNITURE' ? 'SHOP' : 'FACTORY'),
    category_focus: focus,
    cluster: cluster || 'NH_8A',
    address,
    gstin: gstin || null,
    verify_status: 'PENDING',
  };
  if (hasGeo) {
    row.lat = lat;
    row.lon = lon;
  }
  const { data: created, error } = await db.from('tile_factories').insert(row).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ factory: await withUrls(created) }, { status: 201 });
}
