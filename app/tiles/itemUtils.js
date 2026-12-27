import { GOLD, faceUrl } from './lib';
import { DEFAULT_SQFT_PER_BOX } from './demoPanels';

export const G = typeof GOLD === 'string' && GOLD ? GOLD : '#d4af37';

export const SIZE_TABS = new Array(
  { key: '600x1200', label: '600x1200 mm (2x4 ft)' },
  { key: '300x450', label: '300x450 mm (12x18 in)' },
  { key: '600x600', label: '600x600 mm (2x2 ft)' },
  { key: '1200x600', label: '1200x600 mm (4x2 ft)' },
  { key: '400x400', label: '400x400 mm (16x16 in)' },
  { key: '800x2400', label: '800x2400 mm (15mm Counter)' },
  { key: '1200x1800', label: '1200x1800 mm (4x6 Slab)' },
  { key: '1200x2400', label: '1200x2400 mm (4x8 Slab)' },
  { key: 'all', label: 'All Sizes' }
);

const FT_MM = {
  '2x4': '600x1200', '4x2': '1200x600', '2x2': '600x600', '12x18': '300x450',
  '16x16': '400x400', '15mm': '800x2400', '4x6': '1200x1800', '4x8': '1200x2400',
};

export function arr(x) { return Array.isArray(x) ? x : new Array(); }

export function normSize(it) {
  const src = it ? new Array(it.size_code, it.size_label, it.size_key, it.size) : new Array();
  for (let i = 0; i < src.length; i++) {
    const raw = String(src[i] || '');
    const m = raw.match(/(\d{3,4})\s*[xX*\u00d7]\s*(\d{3,4})/);
    if (m) return m[1] + 'x' + m[2];
    const low = raw.toLowerCase().replace(/\s+/g, '');
    const keys = Object.keys(FT_MM);
    for (let j = 0; j < keys.length; j++) {
      if (low.indexOf(keys[j]) >= 0) return FT_MM[keys[j]];
    }
  }
  return '';
}

export function tileMm(it) {
  const k = normSize(it);
  if (!k) return new Array(600, 600);
  const p = k.split('x').map(Number);
  return new Array(p[0] || 600, p[1] || 600);
}

export function skuOf(it) {
  const s = arr(it && (it.tile_skus || it.skus));
  return s[0] || {};
}
export function imgOf(it) {
  if (!it) return '';
  if (it.texture_url) return it.texture_url;
  const media = arr(it.tile_media || it.media);
  for (let i = 0; i < media.length; i++) {
    const u = media[i] && (media[i].image_url || media[i].url);
    if (u) return u;
  }
  if (it.image_url) return it.image_url;
  try {
    const u = faceUrl(it, 0);
    if (typeof u === 'string' && u) return u;
  } catch (e) {}
  return '';
}

export function priceInfo(it) {
  const s = skuOf(it);
  const inr = Number((it && it.price_inr) || s.price_per_box_inr || s.price_inr || 0) || 0;
  const usd = Number((it && it.price_usd) || s.price_usd || 0) || 0;
  const def = typeof DEFAULT_SQFT_PER_BOX === 'number' ? DEFAULT_SQFT_PER_BOX : 15.5;
  const sqft = Number((it && it.sqft_per_box) || s.sqft_per_box || 0) || def;
  return { inr, usd, sqft, onRequest: !(inr > 0 || usd > 0) };
}

export function procDataUrl(it, w, h) {
  const W = w || 512, H = h || 512;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const seed = String((it && (it.design_code || it.name)) || 'x');
  let n = 0;
  for (let i = 0; i < seed.length; i++) n = (n * 31 + seed.charCodeAt(i)) % 9973;
  const light = 88 + (n % 8);
  x.fillStyle = 'hsl(' + (30 + (n % 30)) + ',8%,' + light + '%)';
  x.fillRect(0, 0, W, H);
  x.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    x.strokeStyle = 'rgba(' + (90 + (i * 11) % 60) + ',' + (90 + (i * 7) % 50) + ',' + (95 + (i * 5) % 40) + ',' + (0.12 + (i % 3) * 0.08) + ')';
    x.lineWidth = 1 + (i % 3);
    x.beginPath();
    let px = ((n * (i + 3)) % W), py = 0;
    x.moveTo(px, py);
    for (let k = 1; k <= 6; k++) {
      px += ((n * (k + i)) % 90) - 45; py = (H / 6) * k;
      x.quadraticCurveTo(px + 30, py - H / 12, px, py);
    }
    x.stroke();
  }
  return c.toDataURL('image/jpeg', 0.85);
}

export function waLink(phone, text) {
  let p = String(phone || '').replace(/\D/g, '');
  if (p.length === 10) p = '91' + p;
  return 'https://wa.me' + p + '?text=' + encodeURIComponent(text || '');
}

export function specText(it, factory, extra) {
  const ex = extra || {};
  const lines = new Array(
    'Enquiry via Morbi Tiles by Govind',
    'Factory: ' + ((factory && (factory.business_name || factory.name)) || '-'),
    'Design: ' + ((it && (it.design_code || it.name)) || '-'),
    'Size: ' + (normSize(it) || (it && it.size) || '-'),
    'Finish: ' + ((it && it.finish) || '-')
  );
  if (ex.boxes) lines.push('Boxes: ' + ex.boxes);
  if (ex.room) lines.push('Room: ' + ex.room);
  if (ex.buyer) lines.push('Name: ' + ex.buyer);
  if (ex.city) lines.push('City: ' + ex.city);
  lines.push('Please share the live factory rate.');
  return lines.join('\n');
}

export function boxesFor(areaSqft, sqftPerBox, wastagePct) {
  const a = Number(areaSqft) || 0;
  const s = Number(sqftPerBox) || 15.5;
  const wp = typeof wastagePct === 'number' ? wastagePct : 10;
  if (a <= 0) return 0;
  return Math.ceil((a * (1 + wp / 100)) / s);
}
