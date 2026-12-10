import { getDbRide, publicRide } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  const row = await getDbRide(id);
  if (!row) return Response.json({ error: 'Ride not found.' }, { status: 404 });
  return Response.json({ ride: await publicRide(row) });
}
