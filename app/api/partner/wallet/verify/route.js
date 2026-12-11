import { requireDriver } from '../../../../../lib/partner/session';
import { db, json } from '../../../../../lib/partner/server';
import { verifyHmac } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const b = await request.json().catch(() => null);
  if (!b?.razorpay_order_id || !b?.razorpay_payment_id || !b?.razorpay_signature) {
    return json({ error: 'Missing payment details.' }, 400);
  }

  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const payload = `${b.razorpay_order_id}|${b.razorpay_payment_id}`;
  if (!verifyHmac(payload, b.razorpay_signature, secret)) {
    return json({ error: 'Payment signature check failed.' }, 400);
  }

  const { data: row } = await db
    .from('rzp_orders')
    .select('total_paise')
    .eq('rzp_order_id', b.razorpay_order_id)
    .eq('driver_id', auth.driver.id)
    .maybeSingle();

  if (!row) return json({ error: 'Order not found.' }, 404);

  const { data: res, error } = await db.rpc('activate_rzp_order', {
    p_order: b.razorpay_order_id,
    p_payment: b.razorpay_payment_id,
    p_paid_paise: Number(row.total_paise)
  });

  if (error || !res?.ok) return json({ error: 'Could not activate pass.' }, 500);
  const { data: order } = await db.from('rzp_orders').select('*').eq('rzp_order_id', b.razorpay_order_id).single();
  return json({ ok: true, order });
}
