import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_PIN = process.env.GOVIND_ADMIN_PIN || '';
const SECRET = process.env.GOVIND_ADMIN_SECRET || SERVICE_KEY || '';
const TOKEN_HOURS = 12;
const CATEGORIES = ['civil', 'colour', 'furniture'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEY_RE = /^[a-z0-9_]{2,60}$/;
const ASCII_RE = /^[\x20-\x7E]*$/;
const fails = new Map();
const ROW = 'id,verify_status,is_live,verified_at,reject_reason,plan_expires_at,wallet_balance';
const DEFAULT_SETTINGS = { id: 1, free_trial_days: 30, commission_enabled: true, commission_percent: 15, recharge_packs: '500,1000,2500,5000,10000' };

function db() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
}
const json = (body, status) => NextResponse.json(body, { status: status || 200 });
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const hmac = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');

function makeToken() {
  const raw = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_HOURS * 3600 * 1000 })).toString('base64url');
  return raw + '.' + hmac(raw);
}

function tokenOk(token) {
  if (!token || typeof token !== 'string' || token.indexOf('.') < 0) return false;
  const parts = token.split('.');
  const raw = parts[0];
  const sig = parts[1] || '';
  const want = hmac(raw);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return false;
  try {
    const p = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    return Number(p.exp) > Date.now();
  } catch (e) {
    return false;
  }
}

function clientIp(req) {
  return (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
}

function configured() {
  return Boolean(SUPABASE_URL && SERVICE_KEY && ADMIN_PIN && SECRET);
}

async function signed(client, bucket, path) {
  if (!path) return '';
  try {
    const { data } = await client.storage.from(bucket).createSignedUrl(path, 3600);
    return (data && data.signedUrl) || '';
  } catch (e) {
    return '';
  }
}
export async function GET(req) {
  if (!configured()) return json({ error: 'Admin is not configured. Set GOVIND_ADMIN_PIN and SUPABASE_SERVICE_ROLE_KEY.' }, 503);
  if (!tokenOk(req.headers.get('x-admin-token'))) return json({ error: 'Unauthorized' }, 401);

  const sp = new URL(req.url).searchParams;
  const view = sp.get('view');
  const client = db();

  if (view === 'rates') {
    const cat = sp.get('category');
    if (CATEGORIES.indexOf(cat) < 0) return json({ error: 'Unknown category.' }, 400);
    const { data, error } = await client.from('rate_board')
      .select('item_key,category,name_en,unit,rate_inr,in_stock,is_active,note,updated_at,sort_order')
      .eq('category', cat)
      .order('sort_order', { ascending: true });
    if (error) return json({ error: error.message }, 500);
    return json({ rows: Array.isArray(data) ? data : [] });
  }

  if (view === 'plans') {
    const [s, p] = await Promise.all([
      client.from('platform_settings').select('*').eq('id', 1).maybeSingle(),
      client.from('category_plans').select('*').order('group_cat', { ascending: true }).order('sort_order', { ascending: true }),
    ]);
    if (p.error) return json({ error: p.error.message }, 500);
    return json({ settings: (!s.error && s.data) || DEFAULT_SETTINGS, plans: Array.isArray(p.data) ? p.data : [] });
  }

  if (view === 'shops') {
    const status = sp.get('status') || 'pending';
    let q = client.from('tile_factories')
      .select('id,business_name,kind,category_focus,cluster,address,owner_phone,gstin,lat,lon,doc_gst_path,doc_site_photo_path,verify_status,verified_at,reject_reason,is_live,is_featured,created_at,owner_email,sub_items,plan_tier,wallet_balance,plan_expires_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (status === 'pending') q = q.or('verify_status.eq.PENDING,verify_status.is.null');
    else if (status === 'verified') q = q.eq('verify_status', 'VERIFIED');
    else if (status === 'rejected') q = q.eq('verify_status', 'REJECTED');
    const { data, error } = await q;
    if (error) return json({ error: error.message }, 500);
    const list = Array.isArray(data) ? data : [];
    const rows = await Promise.all(list.map(async (f) => ({
      ...f,
      photo_url: await signed(client, 'shop-images', f.doc_site_photo_path),
      gst_url: await signed(client, 'tile-docs', f.doc_gst_path),
    })));
    return json({ rows });
  }
  if (view === 'enquiries') {
    const [a, b] = await Promise.all([
      client.from('tile_enquiries').select('*').order('created_at', { ascending: false }).limit(50),
      client.from('tile_buyer_activity').select('*')
        .or('action_type.ilike.civil*,action_type.ilike.colour*,action_type.ilike.furniture*')
        .order('updated_at', { ascending: false })
        .limit(50),
    ]);
    const tiles = (!a.error && Array.isArray(a.data) ? a.data : []).map((e) => ({
      id: 'e' + e.id,
      category: 'Tiles',
      when: e.created_at,
      buyer_name: e.buyer_name || '',
      buyer_phone: e.buyer_phone || '',
      shop: e.factory_name || '',
      item: [e.design_code, e.size_key, e.finish].filter(Boolean).join(' | '),
      qty: e.boxes ? e.boxes + ' boxes' : '',
      total: e.estimated_total || null,
      status: e.status || '',
    }));
    const other = (!b.error && Array.isArray(b.data) ? b.data : []).map((e) => {
      const t = String(e.action_type || '').toLowerCase();
      const cat = t.indexOf('civil') === 0 ? 'Civil' : t.indexOf('colour') === 0 ? 'Colour' : 'Furniture';
      return {
        id: 'a' + e.id,
        category: cat,
        when: e.updated_at || e.created_at,
        buyer_name: e.buyer_name || '',
        buyer_phone: e.buyer_phone || '',
        shop: e.factory_name || '',
        item: e.product_name || e.design_code || e.action_type || '',
        qty: e.room_area_sqft ? e.room_area_sqft + ' sq ft' : '',
        total: null,
        status: e.action_type || '',
      };
    });
    const rows = tiles.concat(other)
      .sort((x, y) => new Date(y.when || 0).getTime() - new Date(x.when || 0).getTime())
      .slice(0, 50);
    return json({ rows });
  }

  return json({ error: 'Unknown view.' }, 400);
}

export async function POST(req) {
  if (!configured()) return json({ error: 'Admin is not configured. Set GOVIND_ADMIN_PIN and SUPABASE_SERVICE_ROLE_KEY.' }, 503);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.action !== 'string') return json({ error: 'Invalid request.' }, 400);

  if (b.action === 'login') {
    const ip = clientIp(req);
    const rec = fails.get(ip) || { n: 0, until: 0 };
    if (rec.until > Date.now()) return json({ error: 'Too many wrong attempts. Try again in 15 minutes.' }, 429);
    const ok = crypto.timingSafeEqual(sha(String(b.pin || '')), sha(ADMIN_PIN));
    if (!ok) {
      rec.n += 1;
      if (rec.n >= 5) {
        rec.n = 0;
        rec.until = Date.now() + 15 * 60 * 1000;
      }
      fails.set(ip, rec);
      return json({ error: 'Wrong PIN.' }, 401);
    }
    fails.delete(ip);
    return json({ token: makeToken() });
  }

  if (!tokenOk(req.headers.get('x-admin-token'))) return json({ error: 'Unauthorized' }, 401);
  const client = db();

  if (b.action === 'save_rate') {
    const key = String(b.item_key || '');
    if (!KEY_RE.test(key)) return json({ error: 'Invalid item.' }, 400);
    let rate = null;
    if (b.rate_inr !== null && b.rate_inr !== undefined && String(b.rate_inr).trim() !== '') {
      const n = Number(b.rate_inr);
      if (!isFinite(n) || n < 0 || n > 10000000) return json({ error: 'Rate must be a number between 0 and 10000000.' }, 400);
      rate = Math.round(n * 100) / 100;
    }
    const note = String(b.note || '').trim().slice(0, 200);
    if (!ASCII_RE.test(note)) return json({ error: 'Note must be English text only.' }, 400);
    const { data, error } = await client.from('rate_board')
      .update({ rate_inr: rate, in_stock: b.in_stock !== false, note: note || null, updated_by: 'admin' })
      .eq('item_key', key)
      .select('item_key,rate_inr,in_stock,note,updated_at')
      .single();
    if (error) return json({ error: error.message }, error.code === 'PGRST116' ? 404 : 500);
    return json({ ok: true, row: data });
  }
  if (b.action === 'save_settings') {
    const days = Math.round(Number(b.free_trial_days));
    const pct = Number(b.commission_percent);
    if (!isFinite(days) || days < 0 || days > 365) return json({ error: 'Free trial days must be between 0 and 365.' }, 400);
    if (!isFinite(pct) || pct < 0 || pct > 100) return json({ error: 'Commission percent must be between 0 and 100.' }, 400);
    const packs = String(b.recharge_packs || '').split(',').map((x) => Math.round(Number(String(x).trim()))).filter((n) => isFinite(n) && n > 0 && n <= 10000000);
    if (packs.length < 1 || packs.length > 8) return json({ error: 'Enter 1 to 8 recharge amounts separated by commas.' }, 400);
    const { data, error } = await client.from('platform_settings')
      .upsert({ id: 1, free_trial_days: days, commission_enabled: b.commission_enabled === true, commission_percent: Math.round(pct * 100) / 100, recharge_packs: packs.join(',') }, { onConflict: 'id' })
      .select('*').single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, settings: data });
  }

  if (b.action === 'save_plan') {
    const key = String(b.item_key || '');
    const rent = Number(b.monthly_rent_inr);
    if (!/^[A-Za-z0-9_]{2,60}$/.test(key)) return json({ error: 'Invalid plan item.' }, 400);
    if (!isFinite(rent) || rent < 0 || rent > 10000000) return json({ error: 'Rent must be a number between 0 and 10000000.' }, 400);
    const { data, error } = await client.from('category_plans')
      .update({ monthly_rent_inr: Math.round(rent * 100) / 100 }).eq('item_key', key).select('*').single();
    if (error) return json({ error: error.message }, error.code === 'PGRST116' ? 404 : 500);
    return json({ ok: true, row: data });
  }

  const id = String(b.id || '');
  if (!UUID_RE.test(id)) return json({ error: 'Invalid shop id.' }, 400);

  if (b.action === 'approve') {
    const { data: cur, error: curErr } = await client.from('tile_factories').select('plan_expires_at').eq('id', id).maybeSingle();
    if (curErr) return json({ error: curErr.message }, 500);
    if (!cur) return json({ error: 'Shop not found.' }, 404);
    const st = await client.from('platform_settings').select('free_trial_days').eq('id', 1).maybeSingle();
    const days = !st.error && st.data && isFinite(Number(st.data.free_trial_days)) ? Number(st.data.free_trial_days) : 30;
    const patch = { verify_status: 'VERIFIED', is_live: true, verified_at: new Date().toISOString(), reject_reason: null };
    if (!cur.plan_expires_at) patch.plan_expires_at = new Date(Date.now() + days * 86400000).toISOString();
    const { data, error } = await client.from('tile_factories').update(patch).eq('id', id).select(ROW).single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, row: data });
  }

  if (b.action === 'extend_plan') {
    const add = Math.round(Number(b.days) || 30);
    if (add < 1 || add > 366) return json({ error: 'Days must be between 1 and 366.' }, 400);
    const { data: cur, error: curErr } = await client.from('tile_factories').select('plan_expires_at').eq('id', id).maybeSingle();
    if (curErr) return json({ error: curErr.message }, 500);
    if (!cur) return json({ error: 'Shop not found.' }, 404);
    const base = Math.max(Date.now(), cur.plan_expires_at ? new Date(cur.plan_expires_at).getTime() : 0);
    const { data, error } = await client.from('tile_factories')
      .update({ plan_expires_at: new Date(base + add * 86400000).toISOString() }).eq('id', id).select(ROW).single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, row: data });
  }

  if (b.action === 'credit_wallet') {
    const amt = Math.round(Number(b.amount) * 100) / 100;
    if (!isFinite(amt) || amt <= 0 || amt > 10000000) return json({ error: 'Amount must be between 1 and 10000000.' }, 400);
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: cur, error: curErr } = await client.from('tile_factories').select('wallet_balance').eq('id', id).maybeSingle();
      if (curErr) return json({ error: curErr.message }, 500);
      if (!cur) return json({ error: 'Shop not found.' }, 404);
      const old = Number(cur.wallet_balance) || 0;
      const next = Math.round((old + amt) * 100) / 100;
      const { data, error } = await client.from('tile_factories')
        .update({ wallet_balance: next }).eq('id', id).eq('wallet_balance', old).select(ROW);
      if (error) return json({ error: error.message }, 500);
      if (Array.isArray(data) && data.length === 1) return json({ ok: true, row: data[0] });
    }
    return json({ error: 'Wallet changed at the same time. Please try again.' }, 409);
  }

  if (b.action === 'reject') {
    const reason = String(b.reason || '').trim().slice(0, 200);
    if (reason.length < 3) return json({ error: 'Please write a reason (at least 3 characters).' }, 400);
    const { data, error } = await client.from('tile_factories')
      .update({ verify_status: 'REJECTED', is_live: false, verified_at: null, reject_reason: reason })
      .eq('id', id).select(ROW).single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, row: data });
  }

  if (b.action === 'set_live') {
    const live = b.is_live === true;
    if (live) {
      const { data: cur } = await client.from('tile_factories').select('verify_status').eq('id', id).maybeSingle();
      if (!cur || cur.verify_status !== 'VERIFIED') return json({ error: 'Only a verified shop can go live.' }, 400);
    }
    const { data, error } = await client.from('tile_factories')
      .update({ is_live: live }).eq('id', id).select(ROW).single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, row: data });
  }

  return json({ error: 'Unknown action.' }, 400);
}
