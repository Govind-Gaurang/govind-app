import { getRideById } from '../../../../lib/ride/store';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ error: 'Ride id is required.' }, { status: 400 });

  const ride = getRideById(id);
  if (!ride) return Response.json({ error: 'Ride not found.' }, { status: 404 });

  return Response.json({ ride });
}
