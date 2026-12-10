import { db, json } from '../../../lib/partner/server';

export const dynamic = 'force-dynamic';

function checkPass(request) {
  const secret = process.env.RIDER_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'govind2026';
  const sent = String(request.headers.get('x-admin-pass') || '').trim();
  return sent.length > 0 && sent === secret;
}

export async function GET(request) {
  if (!checkPass(request)) return json({ error: 'Wrong Admin Password.' }, 401);

  const [{ data: drivers }, { data: rides }] = await Promise.all([
    db.from('drivers').select('*').order('created_at', { ascending: false }).limit(50),
    db.from('rides').select('*').in('status', ['searching', 'accepted', 'arrived', 'started']).order('created_at', { ascending: false }).limit(30)
  ]);

  return json({ drivers: drivers || [], rides: rides || [] });
}

export async function POST(request) {
  if (!checkPass(request)) return json({ error: 'Wrong Admin Password.' }, 401);
  const b = await request.json().catch(() => null);
  if (!b || !b.action) return json({ error: 'Invalid request.' }, 400);

  if (b.action === 'kyc') {
    const status = b.status === 'approved' ? 'approved' : 'rejected';
    await db.from('drivers').update({ kyc_status: status, ...(status !== 'approved' ? { online: false } : {}) }).eq('id', b.driverId);
    return json({ ok: true });
  }

  if (b.action === 'assign_ride') {
    if (!b.rideId || !b.driverId) return json({ error: 'Select a ride and a captain.' }, 422);
    const { data, error } = await db.rpc('accept_ride', { p_ride: b.rideId, p_driver: b.driverId });
    if (error || !data) return json({ error: 'Could not assign ride (captain busy or ride taken).' }, 409);
    return json({ ok: true, ride: data });
  }

  return json({ error: 'Unknown action.' }, 400);
}
