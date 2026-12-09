import { getRideById, updateRide } from '../../../../lib/ride/store';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const stars = Number(b?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return Response.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 });
  }

  const ride = getRideById(b?.id);
  if (!ride) return Response.json({ error: 'Ride not found.' }, { status: 404 });

  const updated = updateRide(ride.id, { rating: stars });
  return Response.json({ ride: updated, ok: true });
}
