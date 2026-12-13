import { TOP_AIRPORTS, TOP_BUS_CITIES, TOP_HOTEL_CITIES } from '../../../../lib/travel/data';
import { GET as geoSearch } from '../../geo/search/route';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const AUTOCOMPLETE = SCHEME + 'https://travelpayouts.com' + '/places2';
const BUS_WORDS = /bus|stand|stop|depot|terminal|station|stn|nagar/i;
const hits = new Map();

function throttled(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 90;
}

async function tpPlaces(term, type) {
  const url = new URL(AUTOCOMPLETE);
  url.searchParams.set('term', term);
  url.searchParams.set('locale', 'en');
  url.searchParams.append('types[]', type);
  const res = await fetch(url, { signal: AbortSignal.timeout(6000), next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`autocomplete_${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

const airportItem = (a) => ({ id: `ap-${a.code}`, kind: 'airport', code: a.code, title: `${a.city || a.city_name || a.name} (${a.code})`, subtitle: `${a.name}${a.country || a.country_name ? `, ${a.country || a.country_name}` : ''}` });

export async function GET(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return Response.json({ items: [], error: 'Too many searches. Please wait a minute.' }, { status: 429 });

  const sp = new URL(request.url).searchParams;
  const mode = String(sp.get('mode') || '').toUpperCase();
  const term = (sp.get('term') || '').trim().slice(0, 60);
  if (!['FLIGHT', 'BUS', 'HOTEL'].includes(mode)) return Response.json({ items: [], error: 'Invalid mode.' }, { status: 400 });

  try {
    if (mode === 'FLIGHT') {
      const q = term.toLowerCase();
      const local = TOP_AIRPORTS.filter((a) => !q || a.code.toLowerCase() === q || a.city.toLowerCase().startsWith(q) || a.name.toLowerCase().includes(q)).map(airportItem);
      if (term.length < 2) return Response.json({ items: local.slice(0, 10) });
      let remote = [];
      try {
        remote = (await tpPlaces(term, 'airport')).filter((r) => r.type === 'airport' && /^[A-Z]{3}$/.test(r.code || '')).map(airportItem);
      } catch {}
      const seen = new Set();
      const items = [...local, ...remote].filter((i) => (seen.has(i.code) ? false : seen.add(i.code))).slice(0, 8);
      return Response.json({ items });
    }

    if (mode === 'HOTEL') {
      if (term.length < 2) return Response.json({ items: TOP_HOTEL_CITIES.map((c) => ({ id: `ct-${c}`, kind: 'city', title: c, subtitle: '' })) });
      const rows = await tpPlaces(term, 'city');
      const seen = new Set();
      const items = rows.filter((r) => r.type === 'city' && r.name && !seen.has(r.code) && seen.add(r.code))
        .slice(0, 8).map((r) => ({ id: `ct-${r.code}`, kind: 'city', title: r.name, subtitle: r.country_name || '' }));
      return Response.json({ items });
    }

    if (term.length < 2) return Response.json({ items: TOP_BUS_CITIES.map((c) => ({ id: `bs-${c}`, kind: 'bus', title: c, subtitle: 'City' })) });
    const inner = new URL('/api/geo/search', request.url);
    inner.searchParams.set('q', term);
    inner.searchParams.set('app', 'rider');
    for (const k of ['lat', 'lon']) if (sp.get(k)) inner.searchParams.set(k, sp.get(k));
    const r = await geoSearch(new Request(inner, { headers: request.headers }));
    const d = await r.json().catch(() => ({ results: [] }));
    const rows = Array.isArray(d.results) ? d.results : [];
    const items = rows
      .map((p) => ({ id: `bs-${p.placeId || `${p.lat},${p.lon}`}`, kind: 'bus', title: p.name, subtitle: p.area || '', isStop: BUS_WORDS.test(p.name || '') }))
      .sort((a, b) => Number(b.isStop) - Number(a.isStop))
      .slice(0, 8)
      .map(({ isStop, ...rest }) => rest);
    return Response.json({ items });
  } catch {
    return Response.json({ items: [], error: 'Search is unavailable right now.' }, { status: 502 });
  }
}
