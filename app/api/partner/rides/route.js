import { requireDriver } from '../../../../lib/partner/session';
import { db, json } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const d = auth.driver;
  const u = new URL(request.url);
  const qLat = Number(u.searchParams.get('lat'));
  const qLon = Number(u.searchParams.get('lon'));
  const hasLiveGps = Number.isFinite(qLat) && Number.isFinite(qLon) && Math.abs(qLat) > 0.1;
  if (hasLiveGps) {
    await db.from('drivers').update({ lat: qLat, lon: qLon, last_seen: new Date().toISOString() }).eq('id', d.id);
  }
  const { data: active } = await db.from('rides').select('*').eq('driver_id', d.id).in('status', ['accepted', 'arrived', 'started']).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (active) return json({ active, offers: [] });
  const curLat = hasLiveGps ? qLat : d.lat;
  const curLon = hasLiveGps ? qLon : d.lon;
  if (!d.online || curLat == null || curLon == null) return json({ active: null, offers: [] });
  await db.from('drivers').update({ last_seen: new Date().toISOString() }).eq('id', d.id);
  const { data: offers } = await db.rpc('nearby_rides', { p_driver: d.id, p_lat: curLat, p_lon: curLon, p_km: 8 });
  return json({ active: null, offers: offers || [] });
}

export async function POST(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const d = auth.driver;
  const b = await request.json().catch(() => null);
  if (!b || !b.action || !b.rideId) return json({ error: 'Invalid request.' }, 400);

  if (b.action === 'decline') {
    await db.from('ride_declines').upsert({ ride_id: b.rideId, driver_id: d.id }, { onConflict: 'ride_id,driver_id' });
    return json({ ok: true });
  }

  if (b.action === 'accept') {
    const { data, error } = await db.rpc('accept_ride', { p_ride: b.rideId, p_driver: d.id });
    if (error && String(error.message || '').indexOf('DRIVER_BUSY') >= 0) {
      return json({ error: 'Finish your current ride before accepting a new one.' }, 409);
    }
    if (error || !data || !data.id) return json({ error: 'Ride is no longer available.' }, 409);
    return json({ ok: true, ride: data });
  }

  const { data: ride } = await db.from('rides').select('*').eq('id', b.rideId).eq('driver_id', d.id).maybeSingle();
  if (!ride) return json({ error: 'Ride not found.' }, 404);

  if (b.action === 'arrived' && ride.status === 'accepted') {
    const { data } = await db.from('rides').update({ status: 'arrived', arrived_at: new Date().toISOString() }).eq('id', ride.id).select().single();
    return json({ ok: true, ride: data });
  }

  if (b.action === 'start' && ['accepted', 'arrived'].includes(ride.status)) {
    if (String(b.pin || '').trim() !== String(ride.start_pin)) return json({ error: 'Wrong 4-Digit Start PIN. Ask the customer for their PIN.' }, 422);
    const { data } = await db.from('rides').update({ status: 'started', started_at: new Date().toISOString() }).eq('id', ride.id).select().single();
    return json({ ok: true, ride: data });
  }

  if (b.action === 'complete' && ride.status === 'started') {
    const payMode = b.payMode === 'upi' ? 'upi' : 'cash';
    const { data } = await db.from('rides').update({ status: 'completed', pay_mode: payMode, completed_at: new Date().toISOString() }).eq('id', ride.id).select().single();
    await db.rpc('settle_ride', { p_ride: ride.id });
    return json({ ok: true, ride: data });
  }

  return json({ error: 'Invalid ride action.' }, 400);
}
