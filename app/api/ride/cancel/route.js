import { db } from '../../../../lib/partner/server';
import { getCustomerId, getDbRide, publicRide } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

const VALID_REASONS = new Set([
  'Driver asked me to cancel',
  'Driver is taking too long',
  'Vehicle or driver does not match',
  'Safety concern'
]);

const CANCELLABLE_DB = new Set(['searching', 'accepted', 'arrived']);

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
  if (!row) return Response.json({ error: 'Ride not found.' }, { status: 404 });

  const customerId = getCustomerId(request);
  if (row.customer_id && row.customer_id !== customerId) {
    return Response.json({ error: 'Unauthorized ride cancellation.' }, { status: 403 });
  }

  const st = String(row.status || '').toLowerCase();
  if (st === 'cancelled') {
    return Response.json({ ride: await publicRide(row), already: true });
  }
  if (!CANCELLABLE_DB.has(st)) {
    return Response.json({ error: 'Cannot cancel a ride after trip has started.' }, { status: 400 });
  }

  // Motor Vehicle Aggregator Guidelines cap: ₹0 for searching or valid reason; otherwise max 10% of fare capped at ₹100
  let cancelFeePaise = 0;
  if (st !== 'searching' && reason && !VALID_REASONS.has(reason)) {
    const rawFee = Math.round(Number(row.fare_paise || 0) * 0.10);
    cancelFeePaise = Math.min(rawFee, 10000);
  }

  const { data: updated, error } = await db
    .from('rides')
    .update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancelled_by: 'rider',
      cancel_reason: reason || 'Cancelled by rider',
      cancel_fee_paise: cancelFeePaise
    })
    .eq('id', row.id)
    .in('status', ['searching', 'accepted', 'arrived'])
    .select()
    .single();

  if (error || !updated) {
    const latest = await getDbRide(row.id);
    return Response.json({ error: 'Could not cancel ride. Please refresh.', ride: await publicRide(latest) }, { status: 409 });
  }

  // Release assigned driver back to online
  if (row.driver_id) {
    await db
      .from('drivers')
      .update({ status: 'online', is_online: true })
      .eq('id', row.driver_id);
  }

  return Response.json({
    ride: await publicRide(updated),
    cancelFeeInr: Math.round(cancelFeePaise / 100)
  });
}
