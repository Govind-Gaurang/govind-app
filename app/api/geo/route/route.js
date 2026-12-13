import { randomUUID } from 'crypto';
import { OSRM_URL } from '../../../../lib/geo/endpoints';
import { getSecret } from '../../../../lib/platform/settings';

export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const OLA_DIR = 'https:' + '//api.' + 'olamaps.io' + '/routing/v1/directions';
const MAX_POINTS = 2500;
const inIndia = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 36 && lon >= 68 && lon <= 98;

function decodePolyline(str) {
  let index = 0, lat = 0, lng = 0;
  const coords = [];
  while (index < str.length) {
    let b, shift = 0, result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);
    shift = 0; result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : (result >> 1);
    coords.push([lat / 1e5, lng / 1e5]);
  }
  return coords;
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const slat = Number(sp.get('slat'));
  const slon = Number(sp.get('slon'));
  const dlat = Number(sp.get('dlat'));
  const dlon = Number(sp.get('dlon'));
  const app = sp.get('app') === 'captain' ? 'captain' : 'rider';

  if (!inIndia(slat, slon) || !inIndia(dlat, dlon)) {
    return Response.json({ error: 'Valid pickup and drop coordinates are required.' }, { status: 400 });
  }

  const keyName = app === 'captain' ? 'OLA_CAPTAIN_API_KEY' : 'OLA_RIDER_API_KEY';
  const olaKey = (await getSecret(keyName)) || (await getSecret('OLA_RIDER_API_KEY')) || (await getSecret('OLA_CAPTAIN_API_KEY'));

  if (olaKey) {
    try {
      const u = new URL(OLA_DIR);
      u.searchParams.set('origin', `${slat},${slon}`);
      u.searchParams.set('destination', `${dlat},${dlon}`);
      u.searchParams.set('api_key', olaKey);
      const r = await fetch(u.toString(), {
        method: 'POST',
        headers: { 'X-Request-Id': randomUUID(), Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
        cache: 'no-store'
      });
      const d = await r.json().catch(() => null);
      const route = d?.routes?.[0];
      const leg = route?.legs?.[0];
      const poly = route?.overview_polyline?.points || route?.overview_polyline;
      if (r.ok && leg?.distance && typeof poly === 'string') {
        const coords = decodePolyline(poly);
        if (coords.length > 1) {
          return Response.json(
            { coords, km: Math.round(Number(leg.distance) / 100) / 10, minutes: Math.max(1, Math.round(Number(leg.duration || 60) / 60)), source: 'ola' },
            { headers: { 'Cache-Control': 'public, s-maxage=300' } }
          );
        }
      }
    } catch {}
  }

  try {
    const url = `${OSRM_URL}/${slon},${slat};${dlon},${dlat}?overview=full&geometries=geojson&steps=false`;
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000), next: { revalidate: 300 } });
    const d = await res.json().catch(() => null);
    const r = d?.routes?.[0];
    if (d?.code === 'Ok' && r?.geometry?.coordinates?.length) {
      let pts = r.geometry.coordinates;
      if (pts.length > MAX_POINTS) {
        const step = Math.ceil(pts.length / MAX_POINTS);
        const last = pts[pts.length - 1];
        pts = pts.filter((_, i) => i % step === 0);
        pts.push(last);
      }
      return Response.json(
        { coords: pts.map(([lng, lat]) => [lat, lng]), km: Math.round(r.distance / 100) / 10, minutes: Math.max(1, Math.round(r.duration / 60)), source: 'osrm' },
        { headers: { 'Cache-Control': 'public, s-maxage=300' } }
      );
    }
  } catch {}

  return Response.json({ error: 'Routing failed.' }, { status: 502 });
}
