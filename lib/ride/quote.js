import crypto from 'crypto';

export const MAX_KM = 800;
export const GOODS_MAX_KM = 2000;
export const STOP_FEE = 15;
export const VEHICLE_IDS = ['BIKE', 'AUTO', 'CAB', 'CAB_PREMIUM', 'EECO', 'CHHOTA_HATHI', 'BOLERO', 'TRUCK'];

export function maxKmFor(v) {
  if (v === 'AUTO') return 35;          // Auto only for city rides up to 35 km
  if (v === 'BIKE') return 130;         // Bike local + short intercity up to 130 km (e.g. Bhavnagar to Sarangpur)
  if (v === 'CAB' || v === 'CAB_PREMIUM') return 800; // Long intercity (e.g. Ahmedabad to Jamnagar ~305 km)
  return GOODS_MAX_KM;
}

const RATES = {
  BIKE: { base: 18, perKm: 6.5, min: 25 },
  AUTO: { base: 25, perKm: 10.5, min: 35 },
  CAB: { base: 55, perKm: 14.5, min: 80 },
  CAB_PREMIUM: { base: 85, perKm: 18.0, min: 130 },
  EECO: { base: 120, perKm: 18, min: 180 },
  CHHOTA_HATHI: { base: 180, perKm: 24, min: 280 },
  BOLERO: { base: 280, perKm: 32, min: 450 },
  TRUCK: { base: 650, perKm: 52, min: 1200 }
};

export function computeFare(vehicle, km, stop = false, _unused, helper = false) {
  const r = RATES[vehicle] || RATES.CAB;
  const distFare = Math.round(r.base + Math.max(0, km - 1.5) * r.perKm);
  const stopCharge = stop ? STOP_FEE : 0;
  const helperCharge = helper ? 150 : 0;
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
    if (data.vehicle === 'CAB_PREMIUM') data.vehicle = 'CAB'; // Maps cleanly to DB constraint
    return data;
  } catch {
    return null;
  }
}
