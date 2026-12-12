import { db, authUser, json } from '../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const b = (await request.json().catch(() => null)) || {};
  const lat = Number(b.lat);
  const lon = Number(b.lon);
  const hasLoc = b.lat != null && b.lon != null && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

  let source = null;
  let driverId = null;
  let riderId = null;

  const user = await authUser(request);
  if (user) {
    const { data: d } = await db.from('drivers').select('id').eq('id', user.id).maybeSingle();
    if (d) {
      source = 'captain';
      driverId = d.id;
    }
  }
  if (!source) {
    riderId = (request.headers.get('x-customer-id') || '').trim();
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(riderId)) return json({ error: 'Not identified.' }, 401);
    source = 'rider';
  }

  const since = new Date(Date.now() - 30000).toISOString();
  let q = db.from('sos_alerts').select('id').gt('created_at', since).limit(1);
  q = driverId ? q.eq('driver_id', driverId) : q.eq('rider_id', riderId);
  const { data: recent } = await q.maybeSingle();
  if (recent) return json({ ok: true, duplicate: true });

  const rideId = /^[0-9a-f-]{36}$/i.test(String(b.rideId || '')) ? b.rideId : null;
  const { error } = await db.from('sos_alerts').insert({
    source,
    driver_id: driverId,
    rider_id: riderId,
    ride_id: rideId,
    lat: hasLoc ? lat : null,
    lon: hasLoc ? lon : null,
    note: String(b.note || '').slice(0, 200) || null
  });
  if (error) return json({ error: 'Could not send the alert. Call 112 now.' }, 500);
  return json({ ok: true });
}
