import { getRideById, updateRide } from '../../../../lib/ride/store';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const ride = getRideById(b?.id);
  if (!ride) return Response.json({ error: 'Ride not found.' }, { status: 404 });
  if (ride.status === 'STARTED' || ride.status === 'COMPLETED') {
    return Response.json({ error: 'Cannot cancel a ride after trip has started.' }, { status: 400 });
  }

  const updated = updateRide(ride.id, { status: 'CANCELLED' });
  return Response.json({ ride: updated });
}
