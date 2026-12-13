import { NextResponse } from 'next/server';

const IATA = {
  mum: 'BOM', bom: 'BOM', ahm: 'AMD', amd: 'AMD', bha: 'BHU', bhu: 'BHU',
  sur: 'STV', stv: 'STV', raj: 'RAJ', vad: 'BDQ', bar: 'BDQ', del: 'DEL',
  kol: 'CCU', ccu: 'CCU', ben: 'BLR', blr: 'BLR', ban: 'BLR', hyd: 'HYD',
  che: 'MAA', maa: 'MAA', pun: 'PNQ', pnq: 'PNQ', goa: 'GOI', goi: 'GOI',
  jai: 'JAI', dub: 'DXB', dxb: 'DXB', lon: 'LHR', lhr: 'LHR', sin: 'SIN',
  ban_th: 'BKK', bkk: 'BKK', new: 'JFK', tor: 'YYZ'
};

function getCode(city) {
  const raw = String(city || '').trim();
  const paren = raw.match(/\(([A-Z]{3})\)/i);
  if (paren) return paren[1].toUpperCase();
  const k = raw.toLowerCase().slice(0, 3);
  return IATA[k] || 'BOM';
}

const SCHEME = 'https:' + '//';

export async function POST(req) {
  try {
    const { action, mode, from, to, date, pax } = await req.json();
    const token = process.env.TRAVELPAYOUTS_TOKEN || 'f8d8d59237eb199fde86798ceced40e3';
    const marker = process.env.TRAVELPAYOUTS_MARKER || '817703';
    const cid = process.env.CUELINKS_CID || '340629';
    const count = Math.max(1, Number(pax || 1));

    if (action !== 'search') {
      return NextResponse.json({ ok: false, msg: 'Invalid request' });
    }

    const m = mode || 'FLIGHT';
    const orig = getCode(from);
    const dest = getCode(to || 'Ahmedabad');
    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? date : new Date(Date.now() + 86400000).toISOString().slice(0, 10);

    if (m === 'BUS') {
      const fCity = (from || 'Bhavnagar').split('-')[0].split('(')[0].trim();
      const tCity = (to || 'Ahmedabad').split('-')[0].split('(')[0].trim();
      const slug = `${fCity.toLowerCase().replace(/\s+/g, '-')}-to-${tCity.toLowerCase().replace(/\s+/g, '-')}`;
      const redBusDest = encodeURIComponent(`${SCHEME}www.redbus.in/bus-tickets/${slug}`);
      const abhiBusDest = encodeURIComponent(`${SCHEME}https://abhibus.com{encodeURIComponent(fCity)}/${encodeURIComponent(tCity)}/${cleanDate}`);
      return NextResponse.json({
        ok: true,
        results: [
          {
            id: 'BUS-REDBUS',
            title: 'RedBus Live • AC Sleeper & Seater Buses',
            time: `${cleanDate} • Live Seat Map`,
            route: `${fCity} → ${tCity}`,
            date: cleanDate,
            cta: 'Check Live Seats →',
            bookUrl: `${SCHEME}https://linksredirect.com{cid}&source=linkkit&url=${redBusDest}`
          },
          {
            id: 'BUS-ABHIBUS',
            title: 'AbhiBus & GSRTC • Express & Volvo Buses',
            time: `${cleanDate} • Instant M-Ticket`,
            route: `${fCity} → ${tCity}`,
            date: cleanDate,
            cta: 'View Live Fares →',
            bookUrl: `${SCHEME}https://linksredirect.com{cid}&source=linkkit&url=${abhiBusDest}`
          }
        ]
      });
    }

    if (m === 'FLIGHT') {
      const ddmm = `${cleanDate.slice(8, 10)}${cleanDate.slice(5, 7)}`;
      const searchUrl = `${SCHEME}https://aviasales.com{orig}${ddmm}${dest}${count}?marker=${marker}`;
      try {
        const apiUrl = `${SCHEME}https://travelpayouts.com{orig}&destination=${dest}&departure_at=${cleanDate}&currency=inr&sorting=price&limit=6&token=${token}`;
        const res = await fetch(apiUrl, { signal: AbortSignal.timeout(7000), cache: 'no-store' });
        const api = await res.json();
        if (api?.success && Array.isArray(api.data) && api.data.length > 0) {
          const list = api.data.map((f, i) => ({
            id: 'TP-FL-' + i,
            title: `${f.airline || 'Airline'} • Flight ${f.flight_number || ''} (${f.transfers === 0 ? 'Non-stop' : `${f.transfers} Stop`})`,
            time: String(f.departure_at || cleanDate).slice(0, 16).replace('T', ' '),
            route: `${orig} → ${dest}`,
            date: cleanDate,
            total: Math.round(Number(f.price || 0) * count),
            bookUrl: f.link ? `${SCHEME}www.aviasales.com${f.link}${f.link.includes('?') ? '&' : '?'}marker=${marker}` : searchUrl
          }));
          return NextResponse.json({ ok: true, results: list });
        }
      } catch {}

      return NextResponse.json({
        ok: true,
        results: [
          {
            id: 'FL-LIVE-SEARCH',
            title: `All Live Airlines • ${orig} → ${dest}`,
            time: `${cleanDate} • ${count} Passenger(s)`,
            route: `${orig} → ${dest}`,
            date: cleanDate,
            cta: 'Check Live Fares →',
            bookUrl: searchUrl
          }
        ]
      });
    }

    if (m === 'HOTEL') {
      const cityName = (from || 'Ahmedabad').split('-')[0].split('(')[0].trim();
      const hotelSearchUrl = `${SCHEME}https://hotellook.com{encodeURIComponent(cityName)}&checkIn=${cleanDate}&adults=${count}&currency=INR&marker=${marker}`;
      try {
        const hUrl = `${SCHEME}https://hotellook.com{encodeURIComponent(cityName)}&checkIn=${cleanDate}&currency=inr&limit=6&token=${token}`;
        const res = await fetch(hUrl, { signal: AbortSignal.timeout(7000), cache: 'no-store' });
        const hotels = await res.json();
        if (Array.isArray(hotels) && hotels.length > 0) {
          const list = hotels.map((h, i) => ({
            id: 'TP-HT-' + i,
            title: `${h.hotelName} (${h.stars || 3}★)`,
            time: `Check-In: ${cleanDate} • ${count} Guest(s)`,
            route: cityName,
            date: cleanDate,
            total: Math.round(Number(h.priceFrom || 1200)),
            bookUrl: `${SCHEME}https://hotellook.com{h.hotelId}&checkIn=${cleanDate}&adults=${count}&currency=INR&marker=${marker}`
          }));
          return NextResponse.json({ ok: true, results: list });
        }
      } catch {}

      return NextResponse.json({
        ok: true,
        results: [
          {
            id: 'HTL-LIVE-SEARCH',
            title: `Live Verified Hotels in ${cityName}`,
            time: `Check-In: ${cleanDate} • ${count} Guest(s)`,
            route: cityName,
            date: cleanDate,
            cta: 'View Live Rooms →',
            bookUrl: hotelSearchUrl
          }
        ]
      });
    }

    return NextResponse.json({ ok: false, msg: 'Invalid mode' });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
