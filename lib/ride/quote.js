import crypto from 'crypto';

export const MAX_KM = 250;
export const GOODS_MAX_KM = 2000;
export const INTERCITY_KM = 50;
export const STOP_FEE = 15;
export const HELPER_FEE = 200;

const FARES = {
  BIKE: { base: 18, perKm: 6.5, longKm: 4.1, maxKm: 250 },
  AUTO: { base: 39, perKm: 11, longKm: 9.5, maxKm: 250 },
  CAB: { base: 99, perKm: 14, longKm: 9.5, maxKm: 250 },
  PARCEL: { base: 20, perKm: 7, longKm: 5, maxKm: 60 },
  EECO: { base: 149, perKm: 13, longKm: 11, maxKm: 1000 },
  CHHOTA_HATHI: { base: 220, perKm: 16, longKm: 14, maxKm: 1000 },
  BOLERO: { base: 350, perKm: 22, longKm: 19, maxKm: 1500 },
  MEDIUM_TRUCK: { base: 850, perKm: 32, longKm: 28, maxKm: 2000 },
  HEAVY_TRUCK: { base: 2500, perKm: 55, longKm: 48, maxKm: 2000 },
  CONTAINER: { base: 3500, perKm: 68, longKm: 58, maxKm: 2000 }
};
export const VEHICLE_IDS = Object.keys(FARES);
export const GOODS_IDS = ['EECO', 'CHHOTA_HATHI', 'BOLERO', 'MEDIUM_TRUCK', 'HEAVY_TRUCK', 'CONTAINER'];

export function maxKmFor(vehicle) {
  return FARES[vehicle]?.maxKm || MAX_KM;
}

export function isNightTime() {
  const istHour = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }));
  return istHour >= 23 || istHour < 5;
}

export function computeFare(vehicle, km, stop, night = isNightTime(), helper = false) {
  const f = FARES[vehicle] || FARES.BIKE;
  const rows = [];
  if (km >= INTERCITY_KM) {
    rows.push({ label: `Intercity ${km} km × ₹${f.longKm}`, amount: Math.round(km * f.longKm) });
  } else {
    rows.push({ label: 'Base fare (first 2 km)', amount: f.base });
    const extra = Math.max(0, km - 2);
    if (extra > 0) rows.push({ label: `${Math.round(extra * 10) / 10} km × ₹${f.perKm}`, amount: Math.round(extra * f.perKm) });
  }
  if (stop) rows.push({ label: 'Extra stop', amount: STOP_FEE });
  if (helper) rows.push({ label: 'Loading/Unloading Helper', amount: HELPER_FEE });
  const sub = rows.reduce((s, r) => s + r.amount, 0);
  if (night && !GOODS_IDS.includes(vehicle)) {
    const nightExtra = Math.round(sub * 0.2);
    rows.push({ label: 'Night charge (11 PM – 5 AM • 20%)', amount: nightExtra });
  }
  return { breakdown: rows, total: rows.reduce((s, r) => s + r.amount, 0), night };
}

function secret() {
  if (!process.env.QUOTE_SECRET) throw new Error('QUOTE_SECRET is not set.');
  return process.env.QUOTE_SECRET;
}

export function signQuote(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyQuote(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return p.exp > Date.now() ? p : null;
  } catch {
    return null;
  }
}
