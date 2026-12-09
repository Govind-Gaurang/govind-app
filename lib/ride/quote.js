import crypto from 'crypto';

export const MAX_KM = 250;
export const INTERCITY_KM = 50;
export const STOP_FEE = 15;

const FARES = {
  BIKE: { base: 18, perKm: 6.5, longKm: 4.1 },
  AUTO: { base: 39, perKm: 11, longKm: 9.5 },
  CAB: { base: 99, perKm: 14, longKm: 9.5 }
};
export const VEHICLE_IDS = Object.keys(FARES);

export function isNightTime() {
  const istHour = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }));
  return istHour >= 23 || istHour < 5;
}

export function computeFare(vehicle, km, stop, night = isNightTime()) {
  const f = FARES[vehicle];
  const rows = [];
  if (km >= INTERCITY_KM) {
    rows.push({ label: `Intercity ${km} km × ₹${f.longKm}`, amount: Math.round(km * f.longKm) });
  } else {
    rows.push({ label: 'Base fare (first 2 km)', amount: f.base });
    const extra = Math.max(0, km - 2);
    if (extra > 0) rows.push({ label: `${Math.round(extra * 10) / 10} km × ₹${f.perKm}`, amount: Math.round(extra * f.perKm) });
  }
  if (stop) rows.push({ label: 'Extra stop', amount: STOP_FEE });
  const sub = rows.reduce((s, r) => s + r.amount, 0);
  if (night) {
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
