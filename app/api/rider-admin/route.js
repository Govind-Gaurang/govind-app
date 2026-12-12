import { createHash, createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { db, BUCKET } from '../../../lib/partner/server';
import { kycComplete } from '../../../lib/partner/validators';
import { setSecret, secretHint } from '../../../lib/platform/settings';

export const dynamic = 'force-dynamic';

const COOKIE = 'ga_admin';
const SESSION_MS = 8 * 3600 * 1000;
const REFERRAL_TARGET = 100;
const REFERRAL_BONUS_PAISE = 4900;
const MAX_ADJUST_RUPEES = 10000;
const SECRET_KEYS = ['OLA_RIDER_API_KEY', 'OLA_CAPTAIN_API_KEY'];
const ACTIVE_RIDE = ['searching', 'accepted', 'arrived', 'started'];
const UUID = /^[0-9a-f-]{36}$/i;

const reply = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

const sha = (s) => createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => timingSafeEqual(sha(a), sha(b));
const adminPassword = () => process.env.RIDER_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'govindadmin2026';
const sessionSecret = () => process.env.ADMIN_SESSION_SECRET || `gs:${adminPassword()}`;
const sign = (exp) => createHmac('sha256', sessionSecret()).update(`admin:${exp}`).digest('hex');

function makeToken() {
  const exp = Date.now() + SESSION_MS;
  return `${exp}.${sign(exp)}`;
}

function validToken(token) {
  const [exp, sig] = String(token || '').split('.');
  const n = Number(exp);
  if (!Number.isFinite(n) || n < Date.now() || !sig) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(n));
  return a.length === b.length && timingSafeEqual(a, b);
}

function cookieOf(request, name) {
  const hit = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

const ipHash = (request) =>
  createHash('sha256').update(`ip:${(request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim()}`).digest('hex').slice(0, 32);

function sameOrigin(request) {
  const o = request.headers.get('origin');
  if (!o) return true;
  try { return new URL(o).host === request.headers.get('host'); } catch { return false; }
}

async function audit(action, target, detail, ih) {
  try { await db.from('admin_audit').insert({ action, target: target ? String(target) : null, detail: detail || {}, ip_hash: ih }); } catch {}
}

const clean = (s) => String(s || '').replace(/[^\p{L}\p{N}\s+\-.]/gu, '').trim().slice(0, 40);
const slug = (city) => String(city || '').trim().toLowerCase();

function km(a, b, c, d) {
  const R = 6371, p = Math.PI / 180;
  const x = Math.sin(((c - a) * p) / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin(((d - b) * p) / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function mapRide(r, driver) {
  return {
    id: r.id, status: r.status, vehicle: r.vehicle, city: r.city || null,
    pickup: r.pickup_text, drop: r.drop_text, pickupLat: r.pickup_lat, pickupLon: r.pickup_lon,
    km: r.km != null ? Number(r.km) : null, fare: Number(r.fare_paise || 0) / 100, tip: Number(r.tip_paise || 0) / 100,
    pin: r.pin ?? r.start_pin ?? null, payMode: r.pay_mode, rating: r.rating ?? null,
    riderId: r.rider_id ?? r.customer_id ?? null, driverId: r.driver_id || null,
    driver: driver ? { name: driver.full_name, phone: driver.phone } : null,
    cancelReason: r.cancel_reason || null, createdAt: r.created_at
  };
}

async function recompute(driverId) {
  const { data: docs } = await db.from('driver_documents').select('doc_type,status').eq('driver_id', driverId);
  const rejected = (docs || []).some((x) => x.status === 'rejected');
  const approved = new Set((docs || []).filter((x) => x.status === 'approved').map((x) => x.doc_type));
  const kyc = rejected ? 'rejected' : kycComplete(approved) ? 'approved' : 'pending';
  await db.from('drivers').update({ kyc_status: kyc, ...(kyc !== 'approved' ? { online: false } : {}) }).eq('id', driverId);
  return kyc;
}

async function login(request, b) {
  const ih = ipHash(request);
  const { data: row } = await db.from('admin_login_attempts').select('*').eq('ip_hash', ih).maybeSingle();
  const fresh = row && Date.now() - new Date(row.first_at).getTime() < 15 * 60 * 1000;
  if (fresh && row.failed >= 5) return reply({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);

  if (!safeEq(b?.password ?? '', adminPassword())) {
    await db.from('admin_login_attempts').upsert({ ip_hash: ih, failed: fresh ? row.failed + 1 : 1, first_at: fresh ? row.first_at : new Date().toISOString() });
    await audit('login_failed', null, {}, ih);
    return reply({ error: 'Wrong password.' }, 401);
  }
  await db.from('admin_login_attempts').delete().eq('ip_hash', ih);
  await audit('login', null, {}, ih);
  return reply({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=${makeToken()}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_MS / 1000}` });
}
export async function GET(request) {
  if (!validToken(cookieOf(request, COOKIE))) return reply({ error: 'Login required.' }, 401);
  const sp = new URL(request.url).searchParams;
  const view = sp.get('view') || 'session';

  if (view === 'session') return reply({ ok: true });

  if (view === 'captains') {
    const q = clean(sp.get('q'));
    const status = sp.get('status') || '';
    let query = db.from('drivers')
      .select('id,full_name,phone,city,vehicle_type,vehicle_number,fuel_type,upi_id,upi_verified,kyc_status,plan_mode,wallet_paise,online,blocked,created_at')
      .order('created_at', { ascending: false }).limit(60);
    if (['draft', 'pending', 'approved', 'rejected'].includes(status)) query = query.eq('kyc_status', status);
    if (status === 'blocked') query = query.eq('blocked', true);
    if (q) {
      const v = q.replace(/\s+/g, '').toUpperCase();
      query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%,city.ilike.%${q}%,vehicle_number.ilike.%${v}%`);
    }
    const { data, error } = await query;
    if (error) return reply({ error: 'Could not load captains.' }, 500);
    return reply({ captains: data || [] });
  }

  if (view === 'captain') {
    const id = sp.get('id') || '';
    if (!UUID.test(id)) return reply({ error: 'Invalid id.' }, 400);
    const [{ data: d }, { data: docs }, { data: ids }, { data: ledger }] = await Promise.all([
      db.from('drivers').select('*').eq('id', id).maybeSingle(),
      db.from('driver_documents').select('*').eq('driver_id', id),
      db.from('driver_ids').select('*').eq('driver_id', id).maybeSingle(),
      db.from('wallet_ledger').select('delta_paise,reason,ref,created_at').eq('driver_id', id).order('created_at', { ascending: false }).limit(20)
    ]);
    if (!d) return reply({ error: 'Captain not found.' }, 404);
    for (const doc of docs || []) {
      const s = await db.storage.from(BUCKET).createSignedUrl(doc.storage_path, 300);
      doc.url = s.data?.signedUrl || null;
    }
    return reply({ captain: d, docs: docs || [], ids: ids || null, ledger: ledger || [] });
  }

  if (view === 'rides') {
    const status = sp.get('status') || 'active';
    let query = db.from('rides').select('*').order('created_at', { ascending: false }).limit(100);
    query = status === 'active' ? query.in('status', ACTIVE_RIDE) : query.eq('status', status);
    const { data, error } = await query;
    if (error) return reply({ error: 'Could not load rides.' }, 500);
    const ids = [...new Set((data || []).map((r) => r.driver_id).filter(Boolean))];
    const map = {};
    if (ids.length) {
      const { data: ds } = await db.from('drivers').select('id,full_name,phone').in('id', ids);
      (ds || []).forEach((x) => { map[x.id] = x; });
    }
    return reply({ rides: (data || []).map((r) => mapRide(r, map[r.driver_id])) });
  }

  if (view === 'assignable') {
    const id = sp.get('ride') || '';
    if (!UUID.test(id)) return reply({ error: 'Invalid ride.' }, 400);
    const { data: r } = await db.from('rides').select('*').eq('id', id).maybeSingle();
    if (!r) return reply({ error: 'Ride not found.' }, 404);
    const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { data: ds } = await db.from('drivers')
      .select('id,full_name,phone,city,vehicle_number,lat,lon,last_seen')
      .eq('online', true).eq('kyc_status', 'approved').eq('blocked', false).eq('vehicle_type', r.vehicle).gt('last_seen', since).limit(200);
    const list = ds || [];
    const busy = new Set();
    if (list.length) {
      const { data: b } = await db.from('rides').select('driver_id').in('driver_id', list.map((x) => x.id)).in('status', ['accepted', 'arrived', 'started']);
      (b || []).forEach((x) => busy.add(x.driver_id));
    }
    const out = list.filter((x) => !busy.has(x.id) && x.lat != null && x.lon != null)
      .map((x) => ({ id: x.id, name: x.full_name, phone: x.phone, vehicleNumber: x.vehicle_number, km: Math.round(km(r.pickup_lat, r.pickup_lon, x.lat, x.lon) * 10) / 10 }))
      .sort((a, b) => a.km - b.km).slice(0, 20);
    return reply({ drivers: out });
  }

  if (view === 'money') {
    const { data: summary } = await db.rpc('admin_money_summary');
    const orders = await db.from('rzp_orders').select('*').order('created_at', { ascending: false }).limit(20);
    const { data: passes } = await db.from('partner_passes').select('driver_id,kind,starts_at,ends_at').gt('ends_at', new Date().toISOString()).order('ends_at', { ascending: true }).limit(100);
    const { data: ledger } = await db.from('wallet_ledger').select('driver_id,delta_paise,reason,ref,created_at').order('created_at', { ascending: false }).limit(30);
    const ids = [...new Set([...(passes || []), ...(ledger || [])].map((x) => x.driver_id))];
    const names = {};
    if (ids.length) {
      const { data: ds } = await db.from('drivers').select('id,full_name,phone').in('id', ids);
      (ds || []).forEach((x) => { names[x.id] = x.full_name || x.phone; });
    }
    return reply({
      summary: summary || {},
      orders: orders.error ? [] : orders.data,
      ordersWarning: orders.error ? 'rzp_orders could not be read.' : null,
      passes: (passes || []).map((p) => ({ ...p, name: names[p.driver_id] || p.driver_id })),
      ledger: (ledger || []).map((l) => ({ ...l, name: names[l.driver_id] || l.driver_id }))
    });
  }

  if (view === 'referrals') {
    const { data, error } = await db.rpc('admin_referrals');
    if (error) return reply({ error: 'Could not load referrals.' }, 500);
    return reply({ target: REFERRAL_TARGET, bonus: REFERRAL_BONUS_PAISE / 100, rows: (data || []).map((r) => ({ ...r, rides_done: Number(r.rides_done) })) });
  }

  if (view === 'sos') {
    const { data } = await db.from('sos_alerts').select('*').order('created_at', { ascending: false }).limit(50);
    const ids = [...new Set((data || []).map((x) => x.driver_id).filter(Boolean))];
    const names = {};
    if (ids.length) {
      const { data: ds } = await db.from('drivers').select('id,full_name,phone').in('id', ids);
      (ds || []).forEach((x) => { names[x.id] = x; });
    }
    const alerts = (data || []).map((a) => ({ ...a, driver: names[a.driver_id] || null }));
    return reply({ open: alerts.filter((a) => a.status === 'open').length, alerts });
  }

  if (view === 'settings') {
    const { data: rows } = await db.from('platform_settings').select('key,value').like('key', 'dispatch_mode:%');
    const modes = {};
    (rows || []).forEach((r) => { modes[r.key.replace('dispatch_mode:', '')] = r.value; });
    const { data: cities } = await db.from('drivers').select('city').not('city', 'is', null).limit(3000);
    const known = [...new Set((cities || []).map((c) => String(c.city).trim()).filter(Boolean))].sort();
    const secrets = {};
    for (const k of SECRET_KEYS) secrets[k] = await secretHint(k);
    const { data: log } = await db.from('admin_audit').select('action,target,detail,created_at').order('created_at', { ascending: false }).limit(30);
    return reply({ globalMode: modes.global || 'auto', cityModes: Object.fromEntries(Object.entries(modes).filter(([k]) => k.startsWith('city:')).map(([k, v]) => [k.slice(5), v])), cities: known, secrets, audit: log || [] });
  }

  return reply({ error: 'Unknown view.' }, 400);
}
export async function POST(request) {
  if (!sameOrigin(request)) return reply({ error: 'Bad origin.' }, 403);
  const b = await request.json().catch(() => null);
  if (!b || typeof b.action !== 'string') return reply({ error: 'Invalid request.' }, 400);

  if (b.action === 'login') return login(request, b);
  if (!validToken(cookieOf(request, COOKIE))) return reply({ error: 'Login required.' }, 401);
  const ih = ipHash(request);

  if (b.action === 'logout') {
    return reply({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
  }

  if (['doc_review', 'driver_approve', 'driver_reject', 'driver_block', 'driver_unblock', 'wallet_adjust'].includes(b.action) && !UUID.test(String(b.driverId || ''))) {
    return reply({ error: 'Invalid captain.' }, 400);
  }

  if (b.action === 'doc_review') {
    if (!['approve', 'reject'].includes(b.decision) || !b.docType) return reply({ error: 'Invalid request.' }, 400);
    const reason = String(b.reason || '').trim().slice(0, 200);
    if (b.decision === 'reject' && reason.length < 3) return reply({ error: 'Rejection reason is required.' }, 422);
    const up = await db.from('driver_documents').update({
      status: b.decision === 'approve' ? 'approved' : 'rejected',
      reject_reason: b.decision === 'reject' ? reason : null,
      reviewed_at: new Date().toISOString()
    }).eq('driver_id', b.driverId).eq('doc_type', b.docType);
    if (up.error) return reply({ error: 'Could not update the document.' }, 500);
    const kyc = await recompute(b.driverId);
    await audit('doc_review', b.driverId, { docType: b.docType, decision: b.decision, reason }, ih);
    return reply({ ok: true, kyc_status: kyc });
  }

  if (b.action === 'driver_approve') {
    const { data: docs } = await db.from('driver_documents').select('doc_type,status').eq('driver_id', b.driverId);
    const present = new Set((docs || []).filter((x) => x.status !== 'rejected').map((x) => x.doc_type));
    if (!kycComplete(present)) return reply({ error: 'Required documents are missing.' }, 422);
    await db.from('driver_documents').update({ status: 'approved', reject_reason: null, reviewed_at: new Date().toISOString() }).eq('driver_id', b.driverId).neq('status', 'rejected');
    const kyc = await recompute(b.driverId);
    await audit('driver_approve', b.driverId, {}, ih);
    return reply({ ok: true, kyc_status: kyc });
  }

  if (b.action === 'driver_reject') {
    const reason = String(b.reason || '').trim().slice(0, 200);
    if (reason.length < 3) return reply({ error: 'Rejection reason is required.' }, 422);
    await db.from('driver_documents').update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString() }).eq('driver_id', b.driverId).neq('status', 'approved');
    const kyc = await recompute(b.driverId);
    await audit('driver_reject', b.driverId, { reason }, ih);
    return reply({ ok: true, kyc_status: kyc });
  }

  if (b.action === 'driver_block' || b.action === 'driver_unblock') {
    const block = b.action === 'driver_block';
    const reason = String(b.reason || '').trim().slice(0, 200);
    if (block && reason.length < 3) return reply({ error: 'Block reason is required.' }, 422);
    const { error } = await db.from('drivers').update({ blocked: block, blocked_reason: block ? reason : null, blocked_at: block ? new Date().toISOString() : null, ...(block ? { online: false } : {}) }).eq('id', b.driverId);
    if (error) return reply({ error: 'Could not update the captain.' }, 500);
    await audit(b.action, b.driverId, { reason }, ih);
    return reply({ ok: true });
  }
  if (b.action === 'dispatch_set') {
    if (!['auto', 'manual'].includes(b.mode) || !['global', 'city'].includes(b.scope)) return reply({ error: 'Invalid request.' }, 400);
    const city = slug(b.city);
    if (b.scope === 'city' && (city.length < 2 || city.length > 60)) return reply({ error: 'City is required.' }, 422);
    const key = b.scope === 'global' ? 'dispatch_mode:global' : `dispatch_mode:city:${city}`;
    const { error } = await db.from('platform_settings').upsert({ key, value: b.mode, is_secret: false, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) return reply({ error: 'Could not save.' }, 500);
    await audit('dispatch_set', key, { mode: b.mode }, ih);
    return reply({ ok: true });
  }

  if (b.action === 'ride_assign') {
    if (!UUID.test(String(b.rideId || '')) || !UUID.test(String(b.driverId || ''))) return reply({ error: 'Invalid request.' }, 400);
    const [{ data: r }, { data: d }] = await Promise.all([
      db.from('rides').select('id,status,vehicle').eq('id', b.rideId).maybeSingle(),
      db.from('drivers').select('id,online,kyc_status,blocked,vehicle_type').eq('id', b.driverId).maybeSingle()
    ]);
    if (!r || r.status !== 'searching') return reply({ error: 'This ride is no longer searching.' }, 409);
    if (!d || !d.online || d.kyc_status !== 'approved' || d.blocked || d.vehicle_type !== r.vehicle) {
      return reply({ error: 'Captain must be online, approved, not blocked, and have the same vehicle type.' }, 409);
    }
    const { data, error } = await db.rpc('accept_ride', { p_ride: b.rideId, p_driver: b.driverId });
    if (error) return reply({ error: String(error.message).includes('DRIVER_BUSY') ? 'Captain is already on a ride.' : 'Could not assign.' }, String(error.message).includes('DRIVER_BUSY') ? 409 : 500);
    if (!data?.id) return reply({ error: 'This ride was taken or cancelled.' }, 409);
    await audit('ride_assign', b.rideId, { driverId: b.driverId }, ih);
    return reply({ ok: true });
  }

  if (b.action === 'ride_cancel') {
    const reason = String(b.reason || '').trim().slice(0, 120);
    if (!UUID.test(String(b.rideId || '')) || reason.length < 3) return reply({ error: 'Ride and reason are required.' }, 422);
    const { data, error } = await db.from('rides')
      .update({ status: 'cancelled', cancelled_by: 'admin', cancel_reason: reason, cancelled_at: new Date().toISOString() })
      .eq('id', b.rideId).in('status', ACTIVE_RIDE).select('id').maybeSingle();
    if (error) return reply({ error: 'Could not cancel.' }, 500);
    if (!data) return reply({ error: 'Ride is not active.' }, 409);
    await audit('ride_cancel', b.rideId, { reason }, ih);
    return reply({ ok: true });
  }

  if (b.action === 'wallet_adjust') {
    const rupees = Math.round(Number(b.rupees) * 100) / 100;
    const reason = String(b.reason || '').trim().slice(0, 150);
    if (!['credit', 'debit'].includes(b.direction) || !(rupees > 0 && rupees <= MAX_ADJUST_RUPEES)) return reply({ error: `Amount must be between ₹1 and ₹${MAX_ADJUST_RUPEES}.` }, 422);
    if (reason.length < 5) return reply({ error: 'A reason of at least 5 characters is required.' }, 422);
    const paise = Math.round(rupees * 100) * (b.direction === 'credit' ? 1 : -1);
    const { error } = await db.rpc('credit_wallet', { p_driver: b.driverId, p_paise: paise, p_ref: `admin:${randomUUID()}`, p_reason: `admin ${b.direction}: ${reason}` });
    if (error) return reply({ error: b.direction === 'debit' ? 'Debit failed. Wallet balance may be too low.' : 'Credit failed.' }, 422);
    const { data: d } = await db.from('drivers').select('wallet_paise').eq('id', b.driverId).maybeSingle();
    await audit('wallet_adjust', b.driverId, { direction: b.direction, paise, reason }, ih);
    return reply({ ok: true, wallet_paise: Number(d?.wallet_paise || 0) });
  }

  if (b.action === 'referral_pay') {
    if (!UUID.test(String(b.refereeId || ''))) return reply({ error: 'Invalid captain.' }, 400);
    const { data: e } = await db.from('drivers').select('id,referred_by').eq('id', b.refereeId).maybeSingle();
    if (!e?.referred_by) return reply({ error: 'This captain was not referred.' }, 409);
    const { data: r } = await db.from('drivers').select('id').eq('referral_code', e.referred_by).maybeSingle();
    if (!r) return reply({ error: 'Referrer not found.' }, 409);
    const { count } = await db.from('rides').select('id', { count: 'exact', head: true }).eq('driver_id', e.id).eq('status', 'completed');
    if ((count || 0) < REFERRAL_TARGET) return reply({ error: `Only ${count || 0} of ${REFERRAL_TARGET} rides completed.` }, 409);
    const ins = await db.from('referral_bonuses').insert({ referee_id: e.id, referrer_id: r.id, bonus_paise: REFERRAL_BONUS_PAISE, ledger_ref: `referral:${e.id}` });
    if (ins.error) return reply({ error: 'Bonus already paid.' }, 409);
    const cr = await db.rpc('credit_wallet', { p_driver: r.id, p_paise: REFERRAL_BONUS_PAISE, p_ref: `referral:${e.id}`, p_reason: 'Referral bonus ₹49' });
    if (cr.error) {
      await db.from('referral_bonuses').delete().eq('referee_id', e.id);
      return reply({ error: 'Could not credit the bonus.' }, 500);
    }
    await audit('referral_pay', e.id, { referrer: r.id }, ih);
    return reply({ ok: true });
  }

  if (b.action === 'secret_set') {
    const name = String(b.key || '');
    const value = String(b.value || '').trim();
    if (!SECRET_KEYS.includes(name)) return reply({ error: 'Unknown key.' }, 400);
    if (value.length < 10 || value.length > 200 || /\s/.test(value)) return reply({ error: 'Key looks invalid.' }, 422);
    try { await setSecret(name, value); } catch (e) { return reply({ error: e.message || 'Could not save the key.' }, 500); }
    await audit('secret_set', name, {}, ih);
    return reply({ ok: true });
  }

  if (b.action === 'sos_update') {
    if (!UUID.test(String(b.id || '')) || !['ack', 'resolved'].includes(b.status)) return reply({ error: 'Invalid request.' }, 400);
    const { error } = await db.from('sos_alerts').update({ status: b.status, handled_at: new Date().toISOString() }).eq('id', b.id);
    if (error) return reply({ error: 'Could not update.' }, 500);
    await audit('sos_update', b.id, { status: b.status }, ih);
    return reply({ ok: true });
  }

  return reply({ error: 'Unknown action.' }, 400);
}
