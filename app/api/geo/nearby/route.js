export const dynamic = 'force-dynamic';

const OVERPASS = process.env.OVERPASS_URL || 'https://overpass-api.de';
const UA = process.env.OVERPASS_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const TYPES = [
  { label: 'Railway station', test: (t) => t.railway === 'station' },
  { label: 'Bus stand', test: (t) => t.amenity === 'bus_station' },
  { label: 'Mall', test: (t) => t.shop === 'mall' },
  { label: 'Hospital', test: (t) => t.amenity === 'hospital' }
];

const inflight = new Map();
const hits = new Map();

function throttled(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

function distKm(a, b, c, d) {
  const R = 6371;
  const dLat = ((c - a) * Math.PI) / 180;
  const dLon = ((d - b) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function fetchCell(lat, lon, radius) {
  const key = `${lat},${lon},${radius}`;
  if (inflight.has(key)) return inflight.get(key);
  const around = `(around:${radius},${lat},${lon})`;
  const q = `[out:json][timeout:15];(nwr["railway"="station"]["name"]${around};nwr["amenity"="bus_station"]["name"]${around};nwr["shop"="mall"]["name"]${around};nwr["amenity"="hospital"]["name"]${around};);out center 80;`;
  const p = (async () => {
    const res = await fetch(`${OVERPASS}?data=${encodeURIComponent(q)}`, { headers: { 'User-Agent': UA }, next: { revalidate: 86400 } });
    if (!res.ok) throw new Error(`Places service busy (HTTP ${res.status}). Please try again shortly.`);
    const d = await res.json();
    return Array.isArray(d.elements) ? d.elements : [];
  })().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

export async function GET(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return Response.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });

  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: 'Valid lat and lon are required.' }, { status: 400 });
  }

  const cLat = Math.round(lat * 100) / 100;
  const cLon = Math.round(lon * 100) / 100;
  try {
    let els = await fetchCell(cLat, cLon, 3000);
    if (els.length < 3) els = await fetchCell(cLat, cLon, 10000);

    const buckets = TYPES.map((t) => ({ label: t.label, items: [] }));
    for (const el of els) {
      const tags = el.tags || {};
      const pLat = el.lat ?? el.center?.lat;
      const pLon = el.lon ?? el.center?.lon;
      if (!tags.name || !Number.isFinite(pLat) || !Number.isFinite(pLon)) continue;
      const i = TYPES.findIndex((t) => t.test(tags));
      if (i === -1) continue;
      buckets[i].items.push({ name: tags.name, type: buckets[i].label, area: buckets[i].label, lat: pLat, lon: pLon, km: Math.round(distKm(lat, lon, pLat, pLon) * 10) / 10 });
    }
    buckets.forEach((b) => b.items.sort((x, y) => x.km - y.km));

    const places = [];
    for (let round = 0; places.length < 6 && round < 6; round++) {
      for (const b of buckets) {
        if (b.items[round] && places.length < 6) places.push(b.items[round]);
      }
    }
    return Response.json({ places }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
  } catch (e) {
    return Response.json({ error: e?.message || 'Could not load nearby places.' }, { status: 502 });
  }
}
