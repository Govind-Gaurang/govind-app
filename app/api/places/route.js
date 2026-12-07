import { NextResponse } from 'next/server';

const INDIA_HUBS = [
  { name: 'Bhavnagar Bus Station (ST)', area: 'Panwadi, Bhavnagar, Gujarat', lat: 21.7719, lon: 72.1519 },
  { name: 'Bhavnagar Terminus Railway Station', area: 'Station Road, Bhavnagar, Gujarat', lat: 21.7834, lon: 72.1444 },
  { name: 'Himalaya Mall Bhavnagar', area: 'Iscon Mega City, Bhavnagar, Gujarat', lat: 21.7512, lon: 72.1416 },
  { name: 'Sanskar Mandal Chowk', area: 'Sardar Nagar, Bhavnagar, Gujarat', lat: 21.7575, lon: 72.1432 },
  { name: 'Gangajaliya Talav', area: 'Darbargadh, Bhavnagar, Gujarat', lat: 21.7745, lon: 72.1538 },
  { name: 'Top 3 Circle Bhavnagar', area: 'Adhewada Road, Bhavnagar, Gujarat', lat: 21.7392, lon: 72.1489 },
  { name: 'Nilambaug Circle', area: 'Nilambaug, Bhavnagar, Gujarat', lat: 21.7661, lon: 72.1449 },
  { name: 'Kaliyabid Water Tank', area: 'Kaliyabid, Bhavnagar, Gujarat', lat: 21.7441, lon: 72.1388 },
  { name: 'Chitra GIDC Bhavnagar', area: 'Chitra, Bhavnagar, Gujarat', lat: 21.7521, lon: 72.1065 },
  { name: 'Vartej Chowkdi', area: 'Vartej, Bhavnagar, Gujarat', lat: 21.7418, lon: 72.0695 },
  { name: 'Rangoli Park Hotel & Resort', area: 'Vartej Highway, Bhavnagar, Gujarat', lat: 21.7429, lon: 72.0785 },
  { name: 'Gita Mandir Bus Stand', area: 'Astodia, Ahmedabad, Gujarat', lat: 23.0125, lon: 72.5912 },
  { name: 'Kalupur Railway Station', area: 'Kalupur, Ahmedabad, Gujarat', lat: 23.0268, lon: 72.6011 },
  { name: 'Bapunagar Cross Road', area: 'Bapunagar, Ahmedabad, Gujarat', lat: 23.0387, lon: 72.6305 },
  { name: 'Maninagar Railway Station', area: 'Maninagar, Ahmedabad, Gujarat', lat: 22.9961, lon: 72.6033 },
  { name: 'SG Highway Iskcon Cross Road', area: 'Satellite, Ahmedabad, Gujarat', lat: 23.0278, lon: 72.5065 },
  { name: 'Naroda Patia Bus Stop', area: 'Naroda, Ahmedabad, Gujarat', lat: 23.0685, lon: 72.6532 },
  { name: 'Nikol Gam Road', area: 'Nikol, Ahmedabad, Gujarat', lat: 23.0451, lon: 72.6682 },
  { name: 'Sardar Vallabhbhai Patel Airport', area: 'Hansol, Ahmedabad, Gujarat', lat: 23.0734, lon: 72.6266 },
  { name: 'Rajkot Gondal Chowkdi', area: 'Gondal Road, Rajkot, Gujarat', lat: 22.2568, lon: 70.7952 },
  { name: 'Rajkot Trikon Baug', area: 'Sadar, Rajkot, Gujarat', lat: 22.2973, lon: 70.7995 },
  { name: 'Rajkot Central Bus Station', area: 'Dhebar Road, Rajkot, Gujarat', lat: 22.2921, lon: 70.8021 },
  { name: 'Surat Railway Station', area: 'Varachha Road, Surat, Gujarat', lat: 21.2049, lon: 72.8411 },
  { name: 'Adajan Patia Surat', area: 'Adajan, Surat, Gujarat', lat: 21.1959, lon: 72.7933 },
  { name: 'Vadodara Central Bus Stand', area: 'Sayajigunj, Vadodara, Gujarat', lat: 22.3106, lon: 73.1812 },
  { name: 'Mumbai Chhatrapati Shivaji Terminus', area: 'Fort, Mumbai, Maharashtra', lat: 18.9398, lon: 72.8355 },
  { name: 'New Delhi Railway Station', area: 'Paharganj, New Delhi, Delhi', lat: 28.6429, lon: 77.2191 }
];

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const raw = (searchParams.get('q') || '').trim();
  if (raw.length < 2) return NextResponse.json({ results: [] });

  const clean = raw.replace(/ahe[mn]dabad|ahmdabad|amdavad/gi, 'Ahmedabad').replace(/chokdi/gi, 'Chowkdi').replace(/stop/gi, 'Station');
  const words = clean.toLowerCase().split(/\s+/).filter(Boolean);

  const instant = INDIA_HUBS.filter((h) => {
    const txt = `${h.name} ${h.area}`.toLowerCase();
    return words.every((w) => txt.includes(w)) || txt.includes(words[0]);
  });

  try {
    const r = await fetch('https://openstreetmap.org' + encodeURIComponent(clean), {
      headers: { 'User-Agent': 'GovindAppIndia/2.0 (chavdagaurang@gmail.com)' }
    });
    const d = await r.json();
    const online = Array.isArray(d) ? d.map((it) => ({ name: it.display_name.split(',')[0], area: it.display_name, lat: Number(it.lat), lon: Number(it.lon) })) : [];
    return NextResponse.json({ results: [...instant, ...online].slice(0, 7) });
  } catch {
    return NextResponse.json({ results: instant.slice(0, 7) });
  }
}
