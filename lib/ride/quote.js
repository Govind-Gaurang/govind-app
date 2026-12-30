import crypto from 'crypto';

export const MAX_KM = 800;
export const GOODS_MAX_KM = 2000;
export const STOP_FEE = 15;
export const HELPER_FEE = 200;
export const VEHICLE_IDS = ['BIKE', 'AUTO', 'CAB', 'CAB_PREMIUM', 'PARCEL', 'EECO', 'CHHOTA_HATHI', 'BOLERO', 'TRUCK', 'MEDIUM_TRUCK', 'HEAVY_TRUCK', 'CONTAINER'];

export function maxKmFor(v) {
  if (v === 'AUTO') return 35;
  if (v === 'BIKE') return 130;
  if (v === 'CAB' || v === 'CAB_PREMIUM') return 800;
  if (v === 'PARCEL') return 60;
  if (v === 'EECO' || v === 'CHHOTA_HATHI') return 500;
  if (v === 'BOLERO') return 1000;
  return GOODS_MAX_KM;
}

const RATES = {
  BIKE: { base: 18, perKm: 6.5, min: 25 },
  AUTO: { base: 25, perKm: 10.5, min: 35 },
  CAB: { base: 55, perKm: 14.5, min: 80 },
  CAB_PREMIUM: { base: 85, perKm: 18.0, min: 130 },
  PARCEL: { base: 18, perKm: 6.5, min: 25 },
  EECO: { base: 180, perKm: 15, min: 220 },
  CHHOTA_HATHI: { base: 280, perKm: 20, min: 350 },
  BOLERO: { base: 450, perKm: 28, min: 550 },
  TRUCK: { base: 650, perKm: 52, min: 1200 },
  MEDIUM_TRUCK: { base: 650, perKm: 52, min: 1200 },
  HEAVY_TRUCK: { base: 3500, perKm: 72, min: 4500 },
  CONTAINER: { base: 5000, perKm: 85, min: 6500 }
};

export function computeFare(vehicle, km, stop = false, _unused, helper = false) {
  const r = RATES[vehicle] || RATES.CAB;
  const distFare = Math.round(r.base + Math.max(0, km - 1.5) * r.perKm);
  const stopCharge = stop ? STOP_FEE : 0;
  const helperCharge = helper ? HELPER_FEE : 0;
  const total = Math.max(r.min, distFare + stopCharge + helperCharge);
  return {
    total,
    breakdown: { base: r.base, distance: distFare - r.base, stop: stopCharge, helper: helperCharge }
  };
}

const SECRET = process.env.QUOTE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'govind-quote-key';

export function signQuote(payload) {
  const raw = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(raw).digest('base64url');
  return `${raw}.${sig}`;
}

export function verifyQuote(quoteId) {
  if (!quoteId || typeof quoteId !== 'string' || !quoteId.includes('.')) return null;
  const [raw, sig] = quoteId.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(raw).digest('base64url');
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (data.exp && Date.now() > data.exp) return null;
    if (data.vehicle === 'CAB_PREMIUM') data.vehicle = 'CAB';
    return data;
  } catch {
    return null;
  }
}
