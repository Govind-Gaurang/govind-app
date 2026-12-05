import { NextResponse } from 'next/server';

export async function GET(req) {
  const pin = new URL(req.url).searchParams.get('pin') || '';
  if (!/^\d{6}$/.test(pin)) return NextResponse.json({ label: '' });
  try {
    const res = await fetch(`https://postalpincode.in{pin}`);
    const data = await res.json();
    const po = data?.[0]?.PostOffice?.[0];
    return NextResponse.json({ label: po ? `${po.Name}, ${po.District}, ${po.State}` : '' });
  } catch {
    return NextResponse.json({ label: '' });
  }
}
