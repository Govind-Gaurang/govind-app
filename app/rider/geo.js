export const MAX_KM = 250;
export const GOODS_MAX_KM = 1000;
export const STOP_FEE = 15;

export const VEHICLES = [
  { id: 'BIKE', label: 'Bike Taxi', seats: 1 },
  { id: 'AUTO', label: 'Auto', seats: 3 },
  { id: 'CAB', label: 'Cab', seats: 4 }
];

export const GOODS_VEHICLES = [
  { id: 'EECO', label: 'Maruti Eeco', cap: '500 kg • 5 Seats', icon: '🚐', badge: 'SCHOOL / GOODS' },
  { id: 'CHHOTA_HATHI', label: 'Chhota Hathi (Tata Ace)', cap: '750 kg • 7ft', icon: '🛻', badge: 'POPULAR' },
  { id: 'BOLERO', label: 'Bolero Pickup', cap: '1.5 Ton • 8ft', icon: '🚚', badge: 'HEAVY' },
  { id: 'TRUCK', label: 'Eicher / 14ft-20ft Truck', cap: '3.5 – 7 Ton', icon: '🚛', badge: 'ALL-INDIA' }
];

export const QUICK_PLACES = [
  { name: 'Bhavnagar Bus Station', area: 'Panwadi, Bhavnagar', lat: 21.7719, lon: 72.1519 },
  { name: 'Himalaya Mall', area: 'Iscon Mega City, Bhavnagar', lat: 21.7512, lon: 72.1416 },
  { name: 'Gita Mandir Bus Stand', area: 'Ahmedabad', lat: 23.0125, lon: 72.5912 },
  { name: 'Kalupur Railway Station', area: 'Ahmedabad', lat: 23.0268, lon: 72.6011 },
  { name: 'Surat Railway Station', area: 'Surat', lat: 21.2049, lon: 72.8411 },
  { name: 'Rajkot Gondal Chowkdi', area: 'Rajkot', lat: 22.2568, lon: 70.7952 }
];

export function straightKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const inr = (v) => (Number.isFinite(v) ? `₹${Math.round(v).toLocaleString('en-IN')}` : '—');

export async function apiJson(url, opts = {}, ms = 12000) {
  const ctrl = new AbortController();
  const outer = opts.signal;
  if (outer) outer.addEventListener('abort', () => ctrl.abort(), { once: true });
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    const raw = await res.text();
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {}
    if (!res.ok || !data) {
      const msg = data?.error || (/^\s*</.test(raw) ? `Server error (HTTP ${res.status}).` : raw.slice(0, 200)) || `Request failed (HTTP ${res.status}).`;
      throw Object.assign(new Error(msg), { status: res.status, data });
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') throw Object.assign(new Error(outer?.aborted ? 'aborted' : 'Request timed out.'), { aborted: !!outer?.aborted });
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
