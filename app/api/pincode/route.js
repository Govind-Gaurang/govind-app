import { NextResponse } from 'next/server';

const FAST_ZONES = [
  [/^364/, 'Bhavnagar, Gujarat'], [/^360/, 'Rajkot, Gujarat'], [/^361/, 'Jamnagar, Gujarat'],
  [/^362/, 'Junagadh, Gujarat'], [/^363/, 'Surendranagar, Gujarat'], [/^365/, 'Amreli, Gujarat'],
  [/^370/, 'Kutch (Bhuj), Gujarat'], [/^380/, 'Ahmedabad, Gujarat'], [/^382/, 'Gandhinagar, Gujarat'],
  [/^384/, 'Mehsana, Gujarat'], [/^385/, 'Banaskantha, Gujarat'], [/^387/, 'Kheda, Gujarat'],
  [/^388/, 'Anand, Gujarat'], [/^390/, 'Vadodara, Gujarat'], [/^392/, 'Bharuch, Gujarat'],
  [/^394/, 'Surat Rural, Gujarat'], [/^395/, 'Surat City, Gujarat'], [/^396/, 'Valsad / Vapi, Gujarat'],
  [/^400/, 'Mumbai, Maharashtra'], [/^411/, 'Pune, Maharashtra'], [/^110/, 'New Delhi, Delhi'],
  [/^302/, 'Jaipur, Rajasthan'], [/^700/, 'Kolkata, West Bengal'], [/^560/, 'Bengaluru, Karnataka']
];

export async function GET(req) {
  const pin = new URL(req.url).searchParams.get('pin') || '';
  if (!/^\d{6}$/.test(pin)) return NextResponse.json({ label: '' });
  const hit = FAST_ZONES.find(([rx]) => rx.test(pin));
  try {
    const res = await fetch(`https://openstreetmap.org{pin}&country=India&format=json&limit=1`, { headers: { 'User-Agent': 'govind.shop' } });
    const d = await res.json();
    const city = d?.[0]?.display_name?.split(',').slice(0, 3).join(',') || '';
    return NextResponse.json({ label: city || (hit ? hit[1] : `India (${pin})`) });
  } catch {
    return NextResponse.json({ label: hit ? hit[1] : `India (${pin})` });
  }
}
