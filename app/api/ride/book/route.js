import { verifyQuote } from '../../../../lib/ride/quote';
import { getCustomerId, getActiveDbRide, createDbRide } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const quote = verifyQuote(b?.quoteId);
  if (!quote) {
    return Response.json({ error: 'Fare quote expired. Please check fare again.' }, { status: 400 });
  }

  try {
    const customerId = getCustomerId(request);
    const active = await getActiveDbRide(customerId);
    if (active) return Response.json({ ride: active });

    const ride = await createDbRide({
      quote,
      payMode: b?.payMode,
      pickupText: b?.pickupText,
      dropText: b?.dropText,
      stopText: b?.stopText,
      customerId,
      refCode: b?.refCode
    });
    return Response.json({ ride });
  } catch (e) {
    return Response.json({ error: e?.message || 'Booking failed.' }, { status: 500 });
  }
}
