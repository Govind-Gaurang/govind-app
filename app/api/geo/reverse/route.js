export const dynamic = 'force-dynamic';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: 'Valid lat and lon are required.' }, { status: 400 });
  }
  try {
    const url = `https://openstreetmap.org{lat.toFixed(5)}&lon=${lon.toFixed(5)}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, next: { revalidate: 86400 } });
    if (!res.ok) return Response.json({ error: `Geocoder error (HTTP ${res.status}).` }, { status: 502 });
    const d = await res.json();
    const name = d?.display_name ? d.display_name.split(',').slice(0, 3).join(',').trim() : null;
    return Response.json({ name }, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });
  } catch (e) {
    return Response.json({ error: `Geocoder unreachable: ${e?.message || 'unknown error'}` }, { status: 502 });
  }
}
