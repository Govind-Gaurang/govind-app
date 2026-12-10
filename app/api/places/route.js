import { PHOTON_URL, pickUrl } from '../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const NOMINATIM_URL = pickUrl(process.env.NOMINATIM_URL, SCHEME + 'nominatim.openstreetmap.org' + '/search', true);
const USE_NOMINATIM = process.env.NOMINATIM_FALLBACK === 'on';
const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const INDIA_BBOX = '68.1,6.5,97.4,35.7';
const LOCAL_DEG = 0.45;
const hits = new Map();
let lastNominatim = 0;

function throttled(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 60;
}

function distKm(a, b, c, d) {
  const R = 6371;
  const dLat = ((c - a) * Math.PI) / 180;
  const dLon = ((d - b) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

async function photon(params) {
  const res = await fetch(`${PHOTON_URL}?${params}`, { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Place search is unavailable (HTTP ${res.status}).`);
  const d = await res.json();
  return Array.isArray(d.features) ? d.features : [];
}

function fromPhoton(f) {
  const p = f.properties || {};
  const c = f.geometry?.coordinates;
  const name = p.name || p.street;
  if (!c || !name || p.countrycode !== 'IN') return null;
  const area = [p.district || p.locality, p.city, p.state].filter((v, i, a) => v && v !== name && a.indexOf(v) === i).join(', ');
  return { name, area, lat: c[1], lon: c[0] };
}

async function nominatim(q, box) {
  const now = Date.now();
  if (now - lastNominatim < 1100) return [];
  lastNominatim = now;
  const view = box ? `&viewbox=${box}` : '';
  const res = await fetch(`${NOMINATIM_URL}?q=${encodeURIComponent(q)}&format=jsonv2&limit=8&countrycodes=in${view}`, { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 3600 } });
  if (!res.ok) return [];
  const rows = await res.json().catch(() => []);
  return (Array.isArray(rows) ? rows : []).map((r) => {
    const parts = String(r.display_name || '').split(',').map((s) => s.trim());
    const name = r.name || parts[0];
    return name ? { name, area: parts.slice(1, 4).join(', '), lat: Number(r.lat), lon: Number(r.lon) } : null;
  });
}

export async function GET(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return Response.json({ error: 'Too many searches. Please wait a minute.' }, { status: 429 });

  const sp = new URL(request.url).searchParams;
  const q = (sp.get('q') || '').trim().slice(0, 80);
  if (q.length < 3) return Response.json({ results: [] });

  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  const hasLoc = sp.get('lat') !== null && sp.get('lon') !== null && Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 36 && lon >= 68 && lon <= 98;

  const base = `q=${encodeURIComponent(q)}&lang=en`;
  const bias = hasLoc ? `&lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&zoom=11&location_bias_scale=0.2` : '';
  let box = '';
  if (hasLoc) {
    const dLon = LOCAL_DEG / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    box = `${(lon - dLon).toFixed(3)},${(lat - LOCAL_DEG).toFixed(3)},${(lon + dLon).toFixed(3)},${(lat + LOCAL_DEG).toFixed(3)}`;
  }

  const [local, national] = await Promise.allSettled([
    hasLoc ? photon(`${base}&limit=15${bias}&bbox=${box}`) : Promise.resolve([]),
    photon(`${base}&limit=10${bias}&bbox=${INDIA_BBOX}`)
  ]);
  if (local.status === 'rejected' && national.status === 'rejected') {
    return Response.json({ error: national.reason?.message || 'Place search failed.' }, { status: 502 });
  }

  let items = [...(local.value || []), ...(national.value || [])].map(fromPhoton).filter(Boolean);

  if (USE_NOMINATIM && items.length < 3) {
    try {
      const extra = await nominatim(q, hasLoc ? `${box.split(',')[0]},${box.split(',')[3]},${box.split(',')[2]},${box.split(',')[1]}` : '');
      items = items.concat(extra.filter(Boolean));
    } catch {}
  }

  const seen = new Set();
  const results = [];
  for (const it of items) {
    if (!Number.isFinite(it.lat) || !Number.isFinite(it.lon)) continue;
    const key = `${it.name.toLowerCase()}|${it.lat.toFixed(3)}|${it.lon.toFixed(3)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({ ...it, km: hasLoc ? Math.round(distKm(lat, lon, it.lat, it.lon) * 10) / 10 : null });
  }
  if (hasLoc) results.sort((a, b) => a.km - b.km);

  return Response.json({ results: results.slice(0, 8), near: hasLoc }, { headers: { 'Cache-Control': 'public, s-maxage=600' } });
}
