import crypto from 'crypto';

const SCHEME = 'https:' + '//';
const ORDERS_URL = SCHEME + 'https://razorpay.com' + '/v1/orders';

export const PLANS = {
  day: { paise: 2500, label: '1-Day 0% Commission Pass (₹25)' },
  month: { paise: 49900, label: '30-Day 0% Commission Pass (₹499)' },
  topup100: { paise: 10000, label: '7% Commission Wallet Recharge (₹100)' }
};

export async function createRazorpayOrder({ amountPaise, receipt, notes }) {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !keySecret) throw new Error('Razorpay keys are not configured.');

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch(ORDERS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
    cache: 'no-store'
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.id) throw new Error(data?.error?.description || 'Could not create payment order.');
  return { orderId: data.id, amount: data.amount, currency: data.currency, keyId };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(String(signature));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
