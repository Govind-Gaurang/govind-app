import { requireDriver } from '../../../../../lib/partner/session';
import { db, json } from '../../../../../lib/partner/server';
import { getPlanForVehicle, verifyRazorpaySignature } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const b = await request.json().catch(() => null);
  if (!b) return json({ error: 'Invalid JSON body.' }, 400);

  const kind = String(b.kind || '');
  const plan = getPlanForVehicle(auth.driver.vehicle_type, kind);
  if (!plan) return json({ error: 'Invalid plan.' }, 422);

  const ok = verifyRazorpaySignature({
    orderId: b.razorpay_order_id,
    paymentId: b.razorpay_payment_id,
    signature: b.razorpay_signature
  });
  if (!ok) return json({ error: 'Payment signature verification failed.' }, 400);

  const paymentId = String(b.razorpay_payment_id);
  if (kind === 'day' || kind === 'month') {
    await db.rpc('buy_pass', { p_driver: auth.driver.id, p_kind: kind, p_payment: paymentId });
  } else {
    await db.rpc('credit_wallet', { p_driver: auth.driver.id, p_paise: plan.paise, p_ref: paymentId, p_reason: 'Wallet recharge ₹100' });
    await db.from('drivers').update({ plan_mode: 'commission' }).eq('id', auth.driver.id);
  }

  const { data: driver } = await db.from('drivers').select('*').eq('id', auth.driver.id).single();
  return json({ ok: true, driver });
}
