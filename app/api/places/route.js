export const dynamic = 'force-dynamic';

export async function GET(request) {
  const q = (new URL(request.url).searchParams.get('q') || '').trim();
  if (q.length < 2) return Response.json({ results: [] });

  try {
    const url = 'https://komoot.io' + encodeURIComponent(q) + '&limit=8&lat=22.5&lon=75.5';
    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();
    const features = Array.isArray(data?.features) ? data.features : [];

    const results = features
      .filter((f) => f?.properties?.countrycode === 'IN' || !f?.properties?.countrycode)
      .map((f) => {
        const p = f.properties || {};
        const coords = f.geometry?.coordinates || new Array(0, 0);
        const name = p.name || p.street || p.locality || q;
        const area = [p.street, p.locality, p.district, p.city, p.state].filter((x, i, a) => x && x !== name && a.indexOf(x) === i).join(', ');
        return { name, area: area || 'India', lat: Number(coords[1]), lon: Number(coords[0]) };
      })
      .filter((it) => Number.isFinite(it.lat) && Number.isFinite(it.lon));

    return Response.json({ results });
  } catch {
    return Response.json({ results: [] });
  }
}
