import { createHmac, timingSafeEqual } from 'crypto';
import { db, authUser, json } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

function shiftEndUtc() {
  const istMs = Date.now() + 5.5 * 3600 * 1000;
  const ist = new Date(istMs);
  const h = ist.getUTCHours();
  const endHour = h < 12 ? 12 : h < 16 ? 16 : h < 19 ? 19 : 23;
  const endIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), endHour, 0, 0);
  return new Date(endIst - 5.5 * 3600 * 1000).toISOString();
}

function dayEndUtc() {
  const istMs = Date.now() + 5.5 * 3600 * 1000;
  const ist = new Date(istMs);
  const endIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), 23, 59, 59);
  return new Date(endIst - 5.5 * 3600 * 1000).toISOString();
}

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);

  const b = await request.json().catch(() => ({}));
  const orderId = String(b.razorpay_order_id || '');
  const paymentId = String(b.razorpay_payment_id || '');
  const sig = String(b.razorpay_signature || '');
  const secret = process.env.RAZORPAY_KEY_SECRET || '';

  const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  if (!sig || expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return json({ error: 'Invalid payment signature.' }, 400);
  }

  const { data: ord } = await db.from('rzp_orders').select('*').eq('order_id', orderId).eq('driver_id', user.id).maybeSingle();
  if (!ord) return json({ error: 'Order not found.' }, 404);
  if (ord.status === 'paid') return json({ ok: true, order: ord });

  const now = new Date().toISOString();
  const endsAt = ord.kind === 'shift'
    ? shiftEndUtc()
    : ord.kind === 'day'
    ? dayEndUtc()
    : new Date(Date.now() + 30 * 86400 * 1000).toISOString();

  await db.from('rzp_orders').update({ status: 'paid', payment_id: paymentId, paid_at: now }).eq('id', ord.id);
  await db.from('partner_passes').insert({ driver_id: user.id, kind: ord.kind, starts_at: now, ends_at: endsAt });
  await db.from('drivers').update({ plan_mode: 'pass' }).eq('id', user.id);

  return json({ ok: true, order: { ...ord, result: `pass_${ord.kind}`, ends_at: endsAt } });
}
