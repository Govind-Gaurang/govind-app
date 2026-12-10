import { listNearbyDrivers } from '../../../../lib/ride/store';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return Response.json({ drivers: [] });
  }
  const drivers = listNearbyDrivers(lat, lon).map((d) => ({
    id: d.id,
    vehicle: d.vehicle || 'BIKE',
    lat: d.lat,
    lon: d.lon
  }));
  return Response.json({ drivers });
}
