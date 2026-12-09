import { getActiveRideForUser } from '../../../../lib/ride/store';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const userKey = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'guest';
  const ride = getActiveRideForUser(userKey);
  return Response.json({ ride });
}
