import { TOP_AIRPORTS, TOP_BUS_CITIES, TOP_HOTEL_CITIES, BUS_STANDS } from '../../../../lib/travel/data';
import { abhiCities, resolveAbhiCity } from '../../../../lib/travel/bus';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const AUTOCOMPLETE = SCHEME + 'autocomplete.' + 'travelpayouts.com' + '/places2';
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
const busItem = (r, title) => ({ id: `bs-${r.id}`, kind: 'bus', title: title || r.city, subtitle: r.state, city: r.city, state: r.state, abhiId: r.id });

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
      const items = rows
        .filter((r) => r.type === 'city' && r.name && !seen.has(r.code) && seen.add(r.code))
        .sort((a, b) => Number(b.country_code === 'IN') - Number(a.country_code === 'IN'))
        .slice(0, 8)
        .map((r) => ({ id: `ct-${r.code}`, kind: 'city', title: r.name, subtitle: r.country_name || '' }));
      return Response.json({ items });
    }

    if (term.length < 2) {
      const settled = await Promise.allSettled(TOP_BUS_CITIES.map((c) => resolveAbhiCity(c.city, c.state)));
      const items = settled.filter((s) => s.status === 'fulfilled' && s.value).map((s) => busItem(s.value));
      return Response.json({ items });
    }
    const q = term.toLowerCase();
    const standHits = BUS_STANDS.filter((s) => s.name.toLowerCase().includes(q) || s.keywords.some((k) => k.startsWith(q) || q.startsWith(k)));
    const standItems = (await Promise.all(standHits.map(async (s) => {
      const r = await resolveAbhiCity(s.city, s.state).catch(() => null);
      return r ? busItem(r, `${s.name}, ${s.city}`) : null;
    }))).filter(Boolean);
    const cities = await abhiCities(term).catch(() => []);
    const seen = new Set(standItems.map((i) => i.id));
    const items = [...standItems, ...cities.filter((r) => !seen.has(`bs-${r.id}`) && seen.add(`bs-${r.id}`)).map((r) => busItem(r))].slice(0, 8);
    return Response.json({ items });
  } catch {
    return Response.json({ items: [], error: 'Search is unavailable right now.' }, { status: 502 });
  }
}
