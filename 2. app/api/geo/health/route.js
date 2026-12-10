import { OSRM_BASE, OVERPASS_URL, PHOTON_URL } from '../../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const STYLE = process.env.NEXT_PUBLIC_MAP_STYLE_URL || SCHEME + 'tiles.openfreemap.org' + '/styles/liberty';

async function probe(name, url, check) {
  const t = Date.now();
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'GovindRider/1.0 health' }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
    const body = await res.json().catch(() => null);
    return { name, ok: res.ok && check(body), status: res.status, ms: Date.now() - t, url };
  } catch (e) {
    return { name, ok: false, status: 0, ms: Date.now() - t, url, error: e?.message };
  }
}

export async function GET() {
  const results = await Promise.all([
    probe('map-style', STYLE, (b) => Array.isArray(b?.layers)),
    probe('route', `${OSRM_BASE}/route/v1/driving/72.5714,23.0225;72.5800,23.0300?overview=false`, (b) => b?.code === 'Ok'),
    probe('places', `${PHOTON_URL}?q=Ahmedabad&limit=1`, (b) => Array.isArray(b?.features)),
    probe('nearby', `${OVERPASS_URL}?data=${encodeURIComponent('[out:json][timeout:5];node(1);out;')}`, (b) => Array.isArray(b?.elements))
  ]);
  return Response.json({ allOk: results.every((r) => r.ok), results });
}
