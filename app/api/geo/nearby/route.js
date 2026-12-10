export const dynamic = 'force-dynamic';

const OVERPASS = 'https://overpass-api.de';
const UA = 'GovindRider/1.0 (contact: support@govind.shop)';

function distKm(a, b, c, d) {
  const R = 6371;
  const dLat = ((c - a) * Math.PI) / 180;
  const dLon = ((d - b) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return Response.json({ places: [] });
  }

  try {
    const around = `(around:8000,${lat.toFixed(4)},${lon.toFixed(4)})`;
    const q = `[out:json][timeout:12];(nwr["railway"="station"]["name"]${around};nwr["amenity"="bus_station"]["name"]${around};nwr["shop"="mall"]["name"]${around};nwr["amenity"="hospital"]["name"]${around};);out center 30;`;
    const res = await fetch(OVERPASS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
      body: 'data=' + encodeURIComponent(q),
      next: { revalidate: 86400 }
    });
    const text = await res.text();
    if (!res.ok || text.trim().startsWith('<')) return Response.json({ places: [] });

    const d = JSON.parse(text);
    const els = Array.isArray(d?.elements) ? d.elements : [];
    const seen = new Set();
    const places = [];

    for (const el of els) {
      const tags = el.tags || {};
      const pLat = el.lat ?? el.center?.lat;
      const pLon = el.lon ?? el.center?.lon;
      if (!tags.name || seen.has(tags.name) || !Number.isFinite(pLat) || !Number.isFinite(pLon)) continue;
      seen.add(tags.name);
      const type = tags.railway ? 'Railway Station' : tags.amenity === 'bus_station' ? 'Bus Stand' : tags.shop === 'mall' ? 'Mall' : 'Hospital';
      places.push({ name: tags.name, type, area: type, lat: pLat, lon: pLon, km: Math.round(distKm(lat, lon, pLat, pLon) * 10) / 10 });
    }

    places.sort((a, b) => a.km - b.km);
    return Response.json({ places: places.slice(0, 6) });
  } catch {
    return Response.json({ places: [] });
  }
}
