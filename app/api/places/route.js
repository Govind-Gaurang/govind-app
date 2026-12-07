import { NextResponse } from 'next/server';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const raw = (searchParams.get('q') || '').trim();
  if (raw.length < 2) return NextResponse.json({ results: [] });

  const q = raw
    .replace(/ahe[mn]dabad|ahmdabad|amdavad/gi, 'Ahmedabad')
    .replace(/chokdi/gi, 'Chowkdi')
    .replace(/bhavanagar/gi, 'Bhavnagar');

  const headers = { 'User-Agent': 'GovindAppIndia/1.0 (chavdagaurang@gmail.com)' };

  try {
    const r1 = await fetch('https://openstreetmap.org' + encodeURIComponent(q), { headers });
    const d1 = await r1.json();
    if (Array.isArray(d1) && d1.length > 0) {
      return NextResponse.json({
        results: d1.map((it) => ({
          name: it.display_name.split(',')[0],
          area: it.display_name,
          lat: Number(it.lat),
          lon: Number(it.lon)
        }))
      });
    }
  } catch {}

  try {
    const r2 = await fetch('https://komoot.io' + encodeURIComponent(q + ' India') + '&limit=7', { headers });
    const d2 = await r2.json();
    if (d2 && Array.isArray(d2.features)) {
      return NextResponse.json({
        results: d2.features.map((f) => {
          const p = f.properties || {};
          const [lon, lat] = f.geometry.coordinates;
          return {
            name: p.name || p.street || p.city || q,
            area: [p.street, p.district, p.city, p.state, p.postcode].filter(Boolean).join(', ') || 'India',
            lat,
            lon
          };
        })
      });
    }
  } catch {}

  return NextResponse.json({ results: [] });
}
