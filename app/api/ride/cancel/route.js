import { db } from '../../../../lib/partner/server';
import { getDbRide, publicRide } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const rideId = String(b?.id || '').trim();
  const reason = String(b?.reason || '').trim().slice(0, 200);
  if (!rideId) return Response.json({ error: 'Ride ID is required.' }, { status: 400 });

  const row = await getDbRide(rideId);
  if (!row) return Response.json({ error: 'Ride not found in database.' }, { status: 404 });

  const st = String(row.status || '').toLowerCase();
  if (st === 'cancelled') {
    return Response.json({ ride: await publicRide(row), already: true });
  }
  if (st === 'started' || st === 'completed') {
    return Response.json({ error: 'Cannot cancel a ride after trip has started.' }, { status: 400 });
  }

  // First try updating with full cancellation audit fields
  let res = await db
    .from('rides')
    .update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancelled_by: 'rider',
      cancel_reason: reason || 'Cancelled by rider'
    })
    .eq('id', row.id)
    .select()
    .single();

  // Fallback if optional audit columns are not yet added in Supabase
  if (res.error) {
    res = await db
      .from('rides')
      .update({ status: 'cancelled' })
      .eq('id', row.id)
      .select()
      .single();
  }

  if (res.error || !res.data) {
    return Response.json({ error: res.error?.message || 'Database cancel update failed.' }, { status: 500 });
  }

  if (row.driver_id) {
    await db.from('drivers').update({ status: 'online' }).eq('id', row.driver_id);
  }

  return Response.json({ ride: await publicRide(res.data) });
}
