import { PHOTON_URL } from '../../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 6 || lat > 36 || lon < 68 || lon > 98) {
    return Response.json({ error: 'Valid lat and lon are required.' }, { status: 400 });
  }
  try {
    const url = `${new URL(PHOTON_URL).origin}/reverse?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&lang=en&limit=1`;
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, next: { revalidate: 86400 } });
    if (!res.ok) return Response.json({ error: 'City lookup is unavailable.' }, { status: 502 });
    const d = await res.json();
    const p = d.features?.[0]?.properties || {};
    return Response.json({ city: p.city || p.locality || p.district || p.county || '', state: p.state || '' });
  } catch {
    return Response.json({ error: 'City lookup failed.' }, { status: 502 });
  }
}
