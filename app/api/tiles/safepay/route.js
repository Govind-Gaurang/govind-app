import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '';
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

const clean = (v, n) =>
  String(v == null ? '' : v)
    .replace(/[-\u001F]/g, ' ')
    .trim()
    .slice(0, n);

const money = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

async function razorpay(path, body) {
  const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64');

  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error?.description || data?.error?.reason || 'Razorpay request failed.');
  }

  return data;
}

export async function POST(request) {
  if (!KEY_ID || !KEY_SECRET) {
    return fail('Razorpay keys are not configured on the server.', 500);
  }

  const body = await request.json().catch(() => null);

  if (!body) return fail('Invalid request.');

  const action = clean(body.action, 20).toLowerCase();

  if (action === 'create') {
    const orderId = clean(body.orderId, 80);
    const amount = money(body.amount);

    if (!orderId) return fail('Order ID is missing.');
    if (amount < 1) return fail('Payment amount is invalid.');
    if (amount > 100000000) return fail('Payment amount is too large.');

    const orderCheck = await db
      .from('tile_orders')
      .select('id,total_inr,status')
      .eq('id', orderId)
      .maybeSingle();

    if (orderCheck.error || !orderCheck.data) {
      return fail('Order not found.', 404);
    }

    try {
      const rzpOrder = await razorpay('orders', {
        amount: amount * 100,
        currency: 'INR',
        receipt: `tile_${String(orderId).slice(-20)}`,
        notes: {
          order_id: String(orderId),
          platform: 'GOVIND ENTERPRISE',
          purpose: 'Tiles Safe-Pay',
          mode: clean(body.mode, 20) || 'advance',
        },
      });

      return NextResponse.json({
        ok: true,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency || 'INR',
        keyId: KEY_ID,
      });
    } catch (e) {
      return fail(e.message || 'Could not create Razorpay order.', 502);
    }
  }

  if (action === 'verify') {
    const razorpayOrderId = clean(body.razorpay_order_id, 120);
    const razorpayPaymentId = clean(body.razorpay_payment_id, 120);
    const razorpaySignature = clean(body.razorpay_signature, 256);
    const orderId = clean(body.orderId, 80);
    const paid = money(body.amount);
    const mode = clean(body.mode, 20) || 'advance';

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return fail('Payment details are incomplete.');
    }

    if (!orderId) return fail('Order ID is missing.');

    const expected = crypto
      .createHmac('sha256', KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(razorpaySignature, 'utf8');

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return fail('Payment signature verification failed.', 400);
    }

    const patch = {
      status: 'CONFIRMED',
      payment_status: mode === 'full' ? 'PAID' : 'ADVANCE_PAID',
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      advance_paid_inr: paid,
      paid_at: new Date().toISOString(),
    };

    let update = await db.from('tile_orders').update(patch).eq('id', orderId).select('id').maybeSingle();

    if (update.error) {
      const minimal = {
        status: 'CONFIRMED',
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
      };

      update = await db.from('tile_orders').update(minimal).eq('id', orderId).select('id').maybeSingle();
    }

    if (update.error) {
      return fail('Payment verified but order update failed. Please contact support.', 500);
    }

    return NextResponse.json({
      ok: true,
      orderId,
      paid,
      mode,
      paymentStatus: mode === 'full' ? 'PAID' : 'ADVANCE_PAID',
    });
  }

  return fail('Unknown action.', 400);
}

export async function GET() {
  return fail('Method not allowed.', 405);
}
