import { db } from '../../../../lib/partner/server';
import { getCustomerId, getDbRide, publicRide } from '../../../../lib/ride/db';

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

  const customerId = getCustomerId(request);
  if (row.customer_id && customerId && row.customer_id !== customerId) {
    return Response.json({ error: 'You can only cancel your own ride.' }, { status: 403 });
  }

  const st = String(row.status || '').toLowerCase();
  if (st === 'cancelled') {
    return Response.json({ ride: await publicRide(row), already: true });
  }
  if (st === 'started' || st === 'completed') {
    return Response.json({ error: 'Cannot cancel a ride after trip has started.' }, { status: 400 });
  }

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
