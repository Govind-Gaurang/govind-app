export const MORBI = { lat: 22.812, lon: 70.828 };
export const CLUSTERS = ['NH_8A', 'JETPAR_ROAD', 'LAKHDHIRPUR_ROAD', 'RAFALESHWAR', 'THANGADH'];
export const CLUSTER_LABELS = {
  NH_8A: '8A National Highway',
  JETPAR_ROAD: 'Jetpar Road',
  LAKHDHIRPUR_ROAD: 'Lakhdhirpur Road',
  RAFALESHWAR: 'Rafaleshwar',
  THANGADH: 'Thangadh'
};
export const GOLD = '#d4a84b';

export const T = {
  en: {
    search: 'Search 2x4, glossy, bathroom…',
    box: 'Boxes',
    order: 'Order / Book Morbi Truck',
    tryon: 'Try on My Room Photo & 3D Room',
    single: 'Single',
    book: '4-Tile Bookmatch',
    grid: 'Endless Grid',
    enter: 'Open Glass Door & Enter Showroom →',
    next: 'Next Panel →',
    prev: '← Prev',
    live: 'LIVE',
    closed: 'CLOSED',
    finder: 'Find Showrooms',
    none: 'No tiles found',
    more: 'Load more'
  },
  gu: {
    search: '2x4, ગ્લોસી, બાથરૂમ શોધો…',
    box: 'બોક્સ',
    order: 'ઓર્ડર / મોરબી ટ્રક બુક કરો',
    tryon: 'મારા રૂમ ફોટા પર અજમાવો & 3D રૂમ',
    single: 'એક ટાઇલ',
    book: '4-ટાઇલ બુકમેચ',
    grid: 'એન્ડલેસ ગ્રિડ',
    enter: 'કાચનો દરવાજો ખોલો & શોરૂમમાં પ્રવેશો →',
    next: 'આગળની પેનલ →',
    prev: '← પાછળ',
    live: 'લાઇવ',
    closed: 'બંધ',
    finder: 'શોરૂમ શોધો',
    none: 'કોઈ ટાઇલ મળી નથી',
    more: 'વધુ જુઓ'
  },
  hi: {
    search: '2x4, ग्लॉसी, बाथरूम खोजें…',
    box: 'बॉक्स',
    order: 'ऑर्डर / मोरबी ट्रक बुक करें',
    tryon: 'मेरे रूम फोटो पर आज़माएँ & 3D रूम',
    single: 'सिंगल',
    book: '4-टाइल बुकमैच',
    grid: 'एंडलेस ग्रिड',
    enter: 'काँच का दरवाज़ा खोलें & शोरूम में जाएँ →',
    next: 'अगला पैनल →',
    prev: '← पिछला',
    live: 'लाइव',
    closed: 'बंद',
    finder: 'शोरूम खोजें',
    none: 'कोई टाइल नहीं मिली',
    more: 'और देखें'
  }
};
export const SPEECH = { en: 'en-IN', gu: 'gu-IN', hi: 'hi-IN' };

export function detectCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return /Kolkata|Calcutta/.test(tz) ? 'IN' : 'INTL';
  } catch {
    return 'IN';
  }
}

export function haversine(a, b) {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const etaDays = (km) => Math.max(1, Math.ceil(km / 450));

export function money(sku, country, qty = 1) {
  if (!sku) return '—';
  if (country === 'IN') {
    const unit = Number(sku.price_inr ?? sku.price_per_box_inr ?? 0);
    const base = unit * qty;
    return `₹${Math.round(base).toLocaleString('en-IN')} + 18% GST`;
  }
  const usd = Number(sku.price_usd || (Number(sku.price_inr ?? sku.price_per_box_inr ?? 0) / 84.5));
  return `$${(usd * qty).toFixed(2)} USD`;
}

const ALIAS = { '600x1200': '2x4', '1200x600': '4x2', '600x600': '2x2', '300x450': '12x18', '800x800': '2.5x2.5' };
const norm = (s) => String(s || '').toLowerCase().replace(/[×*\s]/g, '').replace(/mm|ft/g, '');
function sizeKeys(label) {
  const n = norm(label);
  const keys = new Set([n]);
  if (ALIAS[n]) keys.add(ALIAS[n]);
  Object.entries(ALIAS).forEach(([k, v]) => v === n && keys.add(k));
  return keys;
}
export function matchTile(p, q) {
  const tokens = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const keys = sizeKeys(p.size_label || p.size_code);
  const hay = [p.name, p.finish, p.body_type, p.application_zone, (p.rooms || []).join(' ')].join(' ').toLowerCase();
  return tokens.every((t) => (/^\d+(\.\d+)?[x×]\d+(\.\d+)?$/.test(t) ? keys.has(norm(t)) : hay.includes(t)));
}

export const faceUrl = (p) => {
  const list = [...(p.tile_media || [])].sort((a, b) => (a.sort_order ?? a.face_index ?? 0) - (b.sort_order ?? b.face_index ?? 0));
  const face = list.find((m) => String(m.kind || '').toLowerCase().includes('face') || m.kind === 'CLEAN_CUT') || list[0];
  return face?.url || face?.image_url || '';
};

export function orderLink(text) {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP || '919999999999';
  return `https://wa.me{wa}?text=${encodeURIComponent(text)}`;
}
