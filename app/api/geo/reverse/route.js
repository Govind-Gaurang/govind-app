import { randomUUID } from 'crypto';
import { getSecret } from '../../../../lib/platform/settings';
import { parseNominatim, parseOla, mergeAddress, isComplete, score, nearestPlace, EMPTY_ADDRESS } from '../../../../lib/geo/address';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const OLA = SCHEME + 'api.olamaps.io';
const NOMINATIM = SCHEME + 'nominatim.openstreetmap.org';
const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const cache = new Map();
let lastNominatim = 0;
let chain = Promise.resolve();

const inIndia = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 98;

function remember(key, value) {
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  cache.set(key, { exp: Date.now() + 30 * 60 * 1000, value });
  return value;
}

async function olaGet(path, params, key) {
  const url = new URL(path, OLA);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  url.searchParams.set('api_key', key);
  const res = await fetch(url, { headers: { 'X-Request-Id': randomUUID(), Accept: 'application/json' }, signal: AbortSignal.timeout(4500), cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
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

  const key = (await getSecret('OLA_RIDER_API_KEY').catch(() => null)) || (await getSecret('OLA_CAPTAIN_API_KEY').catch(() => null));

  if (sp.get('raw') === '1') {
    if (!process.env.GEO_DEBUG_TOKEN || request.headers.get('x-debug-token') !== process.env.GEO_DEBUG_TOKEN || !key) {
      return Response.json({ error: 'Not allowed.' }, { status: 403 });
    }
    const [reverse, nearby] = await Promise.all([
      olaGet('/places/v1/reverse-geocode', { latlng: `${lat},${lon}` }, key).catch(() => null),
      olaGet('/places/v1/nearbysearch', { location: `${lat},${lon}`, radius: 50, rankBy: 'distance', limit: 5, withCentroid: true }, key).catch(() => null)
    ]);
    return Response.json({ reverse, nearby });
  }

  const ck = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  const hit = cache.get(ck);
  if (hit && hit.exp > Date.now()) return Response.json(hit.value, { headers: { 'Cache-Control': 'private, max-age=60' } });

  let addr = null;
  let source = '';
  let near = null;
  if (key) {
    const [rev, nb] = await Promise.all([
      olaGet('/places/v1/reverse-geocode', { latlng: `${lat},${lon}` }, key).catch(() => null),
      olaGet('/places/v1/nearbysearch', { location: `${lat},${lon}`, radius: 50, rankBy: 'distance', limit: 5, withCentroid: true }, key).catch(() => null)
    ]);
    if (rev) {
      addr = parseOla(rev);
      if (addr.formatted) source = 'ola';
    }
    if (nb) near = nearestPlace(nb, lat, lon, 60);
  }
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
  if (!addr || score(addr) === 0) {
    return Response.json({ error: 'Could not find an address for this location. Please search your village or pin the location on the map.' }, { status: 502 });
  }

  const display = [addr.formatted, near && !addr.formatted.toLowerCase().includes(near.name.toLowerCase()) ? `Near ${near.name}` : ''].filter(Boolean).join(', ');
  const body = {
    ...EMPTY_ADDRESS,
    ...addr,
    formatted: display,
    name: display,
    lat,
    lon,
    source,
    landmark: near ? near.name : '',
    landmarkDistanceM: near ? near.m : 0,
    candidates: addr.candidates || []
  };
  return Response.json(remember(ck, body), { headers: { 'Cache-Control': 'private, max-age=60' } });
}
