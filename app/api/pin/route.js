export async function GET(req) {
  const code = new URL(req.url).searchParams.get('code');
  try {
    const r = await fetch(`https://openstreetmap.org{code}&country=India&format=json&addressdetails=1`, {
      headers: { 'User-Agent': 'GovindAppIndia/1.0' }
    });
    const d = await r.json();
    if (Array.isArray(d) && d.length > 0) {
      const a = d[0]?.address || {};
      const city = a.town || a.city || a.county || a.suburb || a.state_district || '';
      const state = a.state || '';
      return Response.json({ ok: true, text: `${city}, ${state}` });
    }
    return Response.json({ ok: false, text: 'Pincode not found' });
  } catch {
    return Response.json({ ok: false, text: `Pincode ${code} Active` });
  }
}
