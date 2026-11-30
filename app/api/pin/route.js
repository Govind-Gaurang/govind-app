export async function GET(req) {
  const code = new URL(req.url).searchParams.get('code');
  try {
    const r = await fetch(`https://postalpincode.in{code}`);
    const d = await r.json();
    const first = Array.isArray(d) ? d[0] : d;
    if (first?.Status === 'Success' && first?.PostOffice?.length) {
      const p = first.PostOffice[0];
      return Response.json({ ok: true, text: `${p.Block || p.Name}, ${p.District}, ${p.State}` });
    }
    return Response.json({ ok: false, text: 'Pincode not found' });
  } catch {
    return Response.json({ ok: false, text: 'Pincode active' });
  }
}
