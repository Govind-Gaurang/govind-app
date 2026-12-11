import crypto from 'crypto';

const SCHEME = 'https:' + '//';
const API_BASE = SCHEME + 'api.' + 'razorpay.com' + '/v1';

export const BASE_PRICES = {
  bike: { day: 2500, month: 49900, topup: 10000 },
  auto: { day: 3900, month: 79900, topup: 10000 },
  cab: { day: 6900, month: 119900, topup: 10000 }
};

export const KINDS = new Array('day', 'month', 'topup');

export function priceBreakdown(vehicleType, kind) {
  const v = BASE_PRICES[vehicleType] || BASE_PRICES.bike;
  const basePaise = v[kind];
  if (!basePaise) return null;
  const feePaise = Math.round(basePaise * 0.024);
  const totalPaise = basePaise + feePaise;
  return {
    kind,
    basePaise,
    feePaise,
    totalPaise,
    baseInr: Number((basePaise / 100).toFixed(2)),
    feeInr: Number((feePaise / 100).toFixed(2)),
    totalInr: Number((totalPaise / 100).toFixed(2))
  };
}

export async function rzpFetch(path, body = null) {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !keySecret) throw new Error('Razorpay keys are not configured.');

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch(API_BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error?.description || 'Payment gateway error.');
  return { data, keyId };
}

export function verifyHmac(rawBody, signature, secret) {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(String(signature));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
