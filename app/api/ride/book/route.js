import { verifyQuote } from '../../../../lib/ride/quote';
import { createRideRecord } from '../../../../lib/ride/store';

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
    return Response.json({ error: 'Quote expired or invalid. Please refresh fare.' }, { status: 400 });
  }

  const userKey = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'guest';
  const ride = createRideRecord({
    quote,
    payMode: b.payMode,
    pickupText: b.pickupText,
    dropText: b.dropText,
    stopText: b.stopText,
    userKey
  });

  return Response.json({ ride });
}
