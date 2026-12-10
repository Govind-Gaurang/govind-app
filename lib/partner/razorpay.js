import crypto from 'crypto';

const SCHEME = 'https:' + '//';
const ORDERS_URL = SCHEME + 'api.' + 'razorpay.com' + '/v1/orders';

export const VEHICLE_PLANS = {
  bike: {
    day: { paise: 2500, inr: 25, label: 'Bike 1-Day 0% Pass (₹25)' },
    month: { paise: 49900, inr: 499, label: 'Bike 30-Day 0% Pass (₹499)' },
    topup100: { paise: 10000, inr: 100, label: '7% Commission Wallet (₹100)' }
  },
  auto: {
    day: { paise: 3900, inr: 39, label: 'Auto 1-Day 0% Pass (₹39)' },
    month: { paise: 79900, inr: 799, label: 'Auto 30-Day 0% Pass (₹799)' },
    topup100: { paise: 10000, inr: 100, label: '7% Commission Wallet (₹100)' }
  },
  cab: {
    day: { paise: 6900, inr: 69, label: 'Cab 1-Day 0% Pass (₹69)' },
    month: { paise: 119900, inr: 1199, label: 'Cab 30-Day 0% Pass (₹1,199)' },
    topup100: { paise: 10000, inr: 100, label: '7% Commission Wallet (₹100)' }
  }
};

export function getPlanForVehicle(vehicleType, kind) {
  const v = VEHICLE_PLANS[vehicleType] || VEHICLE_PLANS.bike;
  return v[kind] || null;
}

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
