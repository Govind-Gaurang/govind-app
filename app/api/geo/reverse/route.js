import { randomUUID } from 'crypto';
import { getSecret } from '../../../../lib/platform/settings';
import { parseNominatim, parseOla, mergeAddress, isComplete, score, EMPTY_ADDRESS } from '../../../../lib/geo/address';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const OLA = SCHEME + 'api.olamaps.io';
const NOMINATIM = SCHEME + 'nominatim.openstreetmap.org';
const UA = process.env.GEO_USER_AGENT || 'GovindSuperApp/1.0 (support@govind.shop)';
const cache = new Map();
let lastNominatim = 0;
let chain = Promise.resolve();

const inIndia = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 98;

function remember(key, value) {
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  cache.set(key, { exp: Date.now() + 60 * 60 * 1000, value });
  return value;
}

async function fromOla(lat, lon) {
  const key = (await getSecret('OLA_RIDER_API_KEY').catch(() => null)) || (await getSecret('OLA_CAPTAIN_API_KEY').catch(() => null));
  if (!key) return null;
  const url = new URL('/places/v1/reverse-geocode', OLA);
  url.searchParams.set('latlng', `${lat},${lon}`);
  url.searchParams.set('api_key', key);
  const res = await fetch(url, { headers: { 'X-Request-Id': randomUUID(), Accept: 'application/json' }, signal: AbortSignal.timeout(5000), cache: 'no-store' });
  if (!res.ok) return null;
  return parseOla(await res.json());
}

function nominatimCall(lat, lon, zoom) {
  const run = async () => {
    const wait = Math.max(0, lastNominatim + 1100 - Date.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    lastNominatim = Date.now();
    const url = new URL('/reverse', NOMINATIM);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lon));
    url.searchParams.set('zoom', String(zoom));
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('accept-language', 'en');
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(6000), cache: 'no-store' });
    if (!res.ok) return null;
    const d = await res.json();
    return d && !d.error ? parseNominatim(d) : null;
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p;
}

async function fromNominatim(lat, lon) {
  let a = await nominatimCall(lat, lon, 18).catch(() => null);
  if (!a || !a.village) {
    const b = await nominatimCall(lat, lon, 13).catch(() => null);
    a = a && b ? mergeAddress(a, b) : a || b;
  }
  return a;
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!inIndia(lat, lon)) return Response.json({ error: 'Location is outside India or invalid.' }, { status: 400 });

  const ck = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const hit = cache.get(ck);
  if (hit && hit.exp > Date.now()) return Response.json(hit.value, { headers: { 'Cache-Control': 'private, max-age=60' } });

  let addr = null;
  let source = '';
  try {
    addr = await fromOla(lat, lon);
    if (addr && addr.formatted) source = 'ola';
  } catch {}
  if (!addr || !isComplete(addr)) {
    let osm = null;
    try {
      osm = await fromNominatim(lat, lon);
    } catch {}
    if (osm) {
      addr = addr && addr.formatted ? mergeAddress(addr, osm) : osm;
      source = source ? 'ola+nominatim' : 'nominatim';
    }
  }
  if (!addr || score(addr) === 0) return Response.json({ error: 'Could not find an address for this GPS point. Pin on map or search village.' }, { status: 502 });

  const body = { ...EMPTY_ADDRESS, ...addr, name: addr.formatted, lat, lon, source };
  return Response.json(remember(ck, body), { headers: { 'Cache-Control': 'private, max-age=60' } });
}
