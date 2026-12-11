import { db } from '../../../../../lib/partner/server';
import { verifyHmac } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const raw = await request.text();
  const sig = request.headers.get('x-razorpay-signature') || '';
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '';

  if (!verifyHmac(raw, sig, secret)) {
    return new Response('Invalid signature', { status: 401 });
  }

  const event = JSON.parse(raw);
  if (event?.event === 'order.paid' || event?.event === 'payment.captured') {
    const p = event?.payload?.payment?.entity;
    if (p?.order_id && p?.id && p?.amount) {
      await db.rpc('activate_rzp_order', {
        p_order: p.order_id,
        p_payment: p.id,
        p_paid_paise: Number(p.amount)
      });
    }
  }

  return new Response('ok', { status: 200 });
}
