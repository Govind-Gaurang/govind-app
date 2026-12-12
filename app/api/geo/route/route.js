import { OSRM_URL } from '../../../../lib/geo/endpoints';
import { getSecret } from '../../../../lib/platform/settings';

export const dynamic = 'force-dynamic';

const OLA_DIR = 'https:' + '//api.' + 'olamaps.io' + '/routing/v1/directions';

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const slat = Number(sp.get('slat'));
  const slon = Number(sp.get('slon'));
  const dlat = Number(sp.get('dlat'));
  const dlon = Number(sp.get('dlon'));
  const app = sp.get('app') === 'captain' ? 'captain' : 'rider';

  if (![slat, slon, dlat, dlon].every(Number.isFinite)) {
    return Response.json({ error: 'Invalid coordinates.' }, { status: 400 });
  }

  const primaryKey = app === 'captain' ? 'OLA_CAPTAIN_API_KEY' : 'OLA_RIDER_API_KEY';
  const fallbackKey = app === 'captain' ? 'OLA_RIDER_API_KEY' : 'OLA_CAPTAIN_API_KEY';
  const olaKey = (await getSecret(primaryKey)) || (await getSecret(fallbackKey)) || (await getSecret('OLA_MAPS_API_KEY'));

  if (olaKey) {
    try {
      const u = new URL(OLA_DIR);
      u.searchParams.set('origin', `${slat},${slon}`);
      u.searchParams.set('destination', `${dlat},${dlon}`);
      u.searchParams.set('api_key', olaKey);
      const r = await fetch(u.toString(), { method: 'POST', cache: 'no-store' });
      const d = await r.json();
      const leg = d?.routes?.[0]?.legs?.[0];
      if (r.ok && leg?.distance) {
        const km = Math.max(0.5, Number((Number(leg.distance) / 1000).toFixed(2)));
        const mins = Math.max(1, Math.round(Number(leg.duration || 60) / 60));
        return Response.json({ km, mins, provider: `ola-${app}` });
      }
    } catch {}
  }

  try {
    const url = `${OSRM_URL}/${slon},${slat};${dlon},${dlat}?overview=full&geometries=geojson`;
    const r = await fetch(url, { cache: 'no-store' });
    const d = await r.json();
    const route = d?.routes?.[0];
    if (r.ok && route?.distance) {
      const km = Math.max(0.5, Number((Number(route.distance) / 1000).toFixed(2)));
      const mins = Math.max(1, Math.round(Number(route.duration || 60) / 60));
      return Response.json({ km, mins, geometry: route.geometry || null, provider: 'osrm' });
    }
  } catch {}

  const p = Math.PI / 180;
  const x = Math.sin(((dlat - slat) * p) / 2) ** 2 + Math.cos(slat * p) * Math.cos(dlat * p) * Math.sin(((dlon - slon) * p) / 2) ** 2;
  const km = Math.max(0.5, Number((6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 1.25).toFixed(2)));
  return Response.json({ km, mins: Math.max(2, Math.round(km * 3)), provider: 'haversine' });
}
