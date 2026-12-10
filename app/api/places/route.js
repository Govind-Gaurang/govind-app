import { PHOTON_URL } from '../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const INDIA_BBOX = '68.1,6.5,97.4,35.7';
const hits = new Map();

function throttled(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 60;
}

export async function GET(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return Response.json({ error: 'Too many searches. Please wait a minute.' }, { status: 429 });

  const q = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 80);
  if (q.length < 3) return Response.json({ results: [] });

  const url = `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=10&lang=en&bbox=${INDIA_BBOX}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 3600 } });
    if (!res.ok) return Response.json({ error: `Place search is unavailable (HTTP ${res.status}).` }, { status: 502 });
    const d = await res.json();

    const seen = new Set();
    const results = [];
    for (const f of d.features || []) {
      const p = f.properties || {};
      const c = f.geometry?.coordinates;
      const name = p.name || p.street;
      if (!c || !name || p.countrycode !== 'IN') continue;
      const area = [p.district || p.locality, p.city, p.state].filter((v, i, a) => v && v !== name && a.indexOf(v) === i).join(', ');
      const key = `${name}|${area}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({ name, area, lat: c[1], lon: c[0] });
      if (results.length >= 6) break;
    }
    return Response.json({ results }, { headers: { 'Cache-Control': 'public, s-maxage=3600' } });
  } catch (e) {
    return Response.json({ error: `Place search failed: ${e?.message || 'unknown error'}` }, { status: 502 });
  }
}
