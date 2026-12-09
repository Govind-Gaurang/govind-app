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
  if (ride.status !== 'SEARCHING') {
    return Response.json({ error: 'Tip can only be added while searching for a driver.' }, { status: 400 });
  }

  const add = Number(b?.amount);
  if (![10, 20, 30].includes(add)) {
    return Response.json({ error: 'Invalid tip amount.' }, { status: 400 });
  }

  const tip = (ride.tip || 0) + add;
  const updated = updateRide(ride.id, { tip, fare: ride.fare + add });
  return Response.json({ ride: updated });
}
