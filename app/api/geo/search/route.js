import { randomUUID } from 'crypto';
import { PHOTON_URL } from '../../../../lib/geo/endpoints';
import { getSecret } from '../../../../lib/platform/settings';

export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const OLA_AUTO = 'https:' + '//api.' + 'olamaps.io' + '/places/v1/autocomplete';

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const q = String(sp.get('q') || '').trim();
  const app = sp.get('app') === 'captain' ? 'captain' : 'rider';
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (q.length < 2) return Response.json({ items: [] });

  const primaryKey = app === 'captain' ? 'OLA_CAPTAIN_API_KEY' : 'OLA_RIDER_API_KEY';
  const fallbackKey = app === 'captain' ? 'OLA_RIDER_API_KEY' : 'OLA_CAPTAIN_API_KEY';
  const olaKey = (await getSecret(primaryKey)) || (await getSecret(fallbackKey)) || (await getSecret('OLA_MAPS_API_KEY'));

  if (olaKey) {
    try {
      const u = new URL(OLA_AUTO);
      u.searchParams.set('input', q);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        u.searchParams.set('location', `${lat},${lon}`);
        u.searchParams.set('radius', '50000');
      }
      u.searchParams.set('api_key', olaKey);
      const r = await fetch(u.toString(), {
        headers: { 'X-Request-Id': randomUUID(), Accept: 'application/json' },
        cache: 'no-store'
      });
      const d = await r.json();
      if (r.ok && Array.isArray(d.predictions)) {
        const items = d.predictions.slice(0, 8).map((p) => ({
          id: p.place_id || p.reference,
          name: p.structured_formatting?.main_text || p.description,
          label: p.description,
          lat: Number(p.geometry?.location?.lat || 0),
          lon: Number(p.geometry?.location?.lng || 0)
        })).filter((x) => x.lat && x.lon);
        if (items.length) return Response.json({ items, provider: `ola-${app}` });
      }
    } catch {}
  }

  try {
    const u = new URL(PHOTON_URL);
    u.searchParams.set('q', q);
    u.searchParams.set('limit', '6');
    u.searchParams.set('lang', 'en');
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      u.searchParams.set('lat', lat.toFixed(3));
      u.searchParams.set('lon', lon.toFixed(3));
    }
    const r = await fetch(u.toString(), { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 300 } });
    const d = await r.json();
    const list = Array.isArray(d.features) ? d.features : [];
    const items = list.map((f, idx) => {
      const p = f.properties || {};
      const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [];
      const parts = [p.name, p.street, p.city || p.district, p.state].filter(Boolean);
      return { id: String(p.osm_id || idx), name: p.name || parts[0] || q, label: parts.join(', '), lat: Number(coords[1]), lon: Number(coords[0]) };
    }).filter((x) => Number.isFinite(x.lat) && Number.isFinite(x.lon));
    return Response.json({ items, provider: 'photon' });
  } catch {
    return Response.json({ items: [] });
  }
}
