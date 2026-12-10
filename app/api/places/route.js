import { PHOTON_URL } from '../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const NOMINATIM_SEARCH = SCHEME + 'nominatim.openstreetmap.org' + '/search';
const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const INDIA_BBOX = '68.1,6.5,97.4,35.7';

export async function GET(request) {
  const q = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 80);
  if (q.length < 3) return Response.json({ results: [] });

  const seen = new Set();
  const results = [];

  try {
    const url = `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=8&lang=en&bbox=${INDIA_BBOX}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 3600 } });
    if (res.ok) {
      const d = await res.json();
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
      }
    }
  } catch {}

  if (results.length < 3) {
    try {
      const nUrl = `${NOMINATIM_SEARCH}?format=jsonv2&countrycodes=in&limit=6&q=${encodeURIComponent(q)}`;
      const nRes = await fetch(nUrl, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, next: { revalidate: 3600 } });
      if (nRes.ok) {
        const arr = await nRes.json();
        for (const item of Array.isArray(arr) ? arr : []) {
          const parts = String(item.display_name || '').split(',').map((s) => s.trim());
          const name = parts[0] || q;
          const area = parts.slice(1, 4).join(', ');
          const key = `${name}|${area}`;
          if (seen.has(key)) continue;
          seen.add(key);
          results.push({ name, area, lat: Number(item.lat), lon: Number(item.lon) });
        }
      }
    } catch {}
  }

  return Response.json({ results: results.slice(0, 6) }, { headers: { 'Cache-Control': 'public, s-maxage=3600' } });
}
