import { getCustomerId, getActiveDbRide } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const customerId = getCustomerId(request);
  const ride = await getActiveDbRide(customerId);
  return Response.json({ ride });
}
