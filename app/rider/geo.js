export const MAX_KM = 800;
export const GOODS_MAX_KM = 2000;
export const STOP_FEE = 15;

export const VEHICLES = [
  { id: 'BIKE', label: 'Bike Taxi', intercityLabel: 'Bike - Intercity', seats: 1, maxKm: 130 },
  { id: 'AUTO', label: 'Auto', intercityLabel: 'Auto', seats: 3, maxKm: 35 },
  { id: 'CAB', label: 'Cab Economy', intercityLabel: 'Cab Economy - Intercity', seats: 4, maxKm: 800 },
  { id: 'CAB_PREMIUM', label: 'Cab Premium', intercityLabel: 'Cab Premium - Intercity', seats: 4, maxKm: 800 }
];

export const GOODS_VEHICLES = [
  { id: 'EECO', label: 'Maruti Eeco', cap: '500 kg • 5 Seats', icon: '🚐', badge: 'SCHOOL / MINI', heavy: false },
  { id: 'CHHOTA_HATHI', label: 'Chhota Hathi (Tata Ace)', cap: '750 kg – 1 Ton • 7ft', icon: '🛻', badge: 'LOCAL GOODS', heavy: false },
  { id: 'BOLERO', label: 'Bolero Pickup', cap: '1.5 – 2 Ton • 8ft', icon: '🚚', badge: 'PICKUP', heavy: false },
  { id: 'MEDIUM_TRUCK', label: 'Eicher / Medium Truck (14–22ft)', cap: '4 – 9 Ton • Open / Closed', icon: '🚛', badge: 'INTERCITY', heavy: true },
  { id: 'HEAVY_TRUCK', label: 'Heavy Multi-Axle Truck (10–16 Chakka)', cap: '16 – 42 Ton • Morbi / Industrial', icon: '🚛', badge: '26–42 TON', heavy: true },
  { id: 'CONTAINER', label: 'Export Container (20ft / 40ft)', cap: '20 – 28 Ton • Port Export Sealed', icon: '🚢', badge: 'EXPORT 26T', heavy: true }
];

export const QUICK_PLACES = [
  { name: 'Bhavnagar Bus Station', area: 'Panwadi, Bhavnagar', lat: 21.7719, lon: 72.1519 },
  { name: 'Morbi Ceramic GIDC (8-A Highway)', area: 'Morbi, Gujarat', lat: 22.8173, lon: 70.8377 },
  { name: 'Mundra Port Container Terminal', area: 'Kutch, Gujarat', lat: 22.7410, lon: 69.7042 },
  { name: 'Gita Mandir Bus Stand', area: 'Ahmedabad', lat: 23.0125, lon: 72.5912 },
  { name: 'Surat Textile Market / Railway Station', area: 'Surat', lat: 21.2049, lon: 72.8411 },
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
