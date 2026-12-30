import { MAX_KM, GOODS_MAX_KM, VEHICLE_IDS, maxKmFor, computeFare, signQuote } from '../../../../lib/ride/quote';
import { OSRM_BASE } from '../../../../lib/geo/endpoints';
import { checkPickupZone } from '../../../../lib/ride/zoneCheck';

export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const HELPER_VEHICLES = ['EECO', 'CHHOTA_HATHI', 'BOLERO', 'TRUCK', 'MEDIUM_TRUCK'];
const TRUCK_ONLY_VEHICLES = ['TRUCK', 'MEDIUM_TRUCK', 'HEAVY_TRUCK', 'CONTAINER'];
const valid = (p) => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;
const fail = (error, status, extra = {}) => Response.json({ error, ...extra }, { status });

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return fail('Invalid JSON body.', 400);
  }
  const pickup = {
    lat: Number(b?.pickup?.lat),
    lon: Number(b?.pickup?.lon),
    text: String(b?.pickup?.text || '').trim()
  };
  const drop = { lat: Number(b?.drop?.lat), lon: Number(b?.drop?.lon) };
  if (!valid(pickup) || !valid(drop)) return fail('Valid pickup and drop locations are required.', 400);

  const mode = String(b?.mode || 'ride');
  const zoneRes = await checkPickupZone(pickup, mode);
  if (!zoneRes.allowed) {
    return fail(zoneRes.message, 422, { zoneBlocked: true, zone: zoneRes.zone });
  }

  let r;
  try {
    const url = `${OSRM_BASE}/route/v1/driving/${pickup.lon},${pickup.lat};${drop.lon},${drop.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { headers: { 'User-Agent': UA }, cache: 'no-store' });
    const d = await res.json().catch(() => null);
    if (!d) return fail(`Routing service error (HTTP ${res.status}).`, 502);
    if (d.code === 'NoRoute') return fail('No road route found between pickup and drop.', 404);
    if (d.code === 'NoSegment') return fail('Pickup or drop is too far from a road. Choose a point nearer a road.', 404);
    if (d.code !== 'Ok' || !d.routes?.[0]) return fail(`Routing failed: ${d.message || d.code || `HTTP ${res.status}`}.`, 502);
    r = d.routes[0];
  } catch (e) {
    return fail(`Routing service unreachable: ${e?.message || 'unknown error'}`, 502);
  }

  const km = Math.max(1, Math.round(r.distance / 100) / 10);
  const minutes = Math.max(2, Math.round(r.duration / 60));
  const limit = mode === 'truck' ? GOODS_MAX_KM : MAX_KM;
  if (km > limit) return fail(`Distance is ${km} km. The maximum is ${limit} km.`, 422, { tooFar: true, km });

  const stop = b.stop === true;
  const helper = b.helper === true;
  const exp = Date.now() + 5 * 60 * 1000;
  const disabled = (Array.isArray(zoneRes.disabledVehicles) ? zoneRes.disabledVehicles : []).map((v) => String(v).toUpperCase());
  const zoneCity = String(zoneRes.city || '');
  const zoneState = String(zoneRes.state || '');
  const options = VEHICLE_IDS
    .filter((v) => km <= maxKmFor(v))
    .filter((v) => disabled.indexOf(v) < 0)
    .filter((v) => !zoneRes.truckOnly || TRUCK_ONLY_VEHICLES.indexOf(v) >= 0)
    .map((vehicle) => {
      const f = computeFare(vehicle, km, stop, undefined, helper && HELPER_VEHICLES.includes(vehicle));
      return { vehicle, fare: f.total, breakdown: f.breakdown, quoteId: signQuote({ vehicle, km, fare: f.total, pickup, drop, stop, exp, city: zoneCity, state: zoneState }) };
    })
    .filter((o) => Number.isFinite(o.fare) && o.fare > 0);
  return Response.json({ km, minutes, options, expiresAt: exp, coords: r.geometry.coordinates.map(([lng, lat]) => new Array(lat, lng)) });
}
