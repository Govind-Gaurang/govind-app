import { NextResponse } from 'next/server';

const INVENTORY = {
  FLIGHT: [
    { id: 'AI-604', title: 'Air India • Non-Stop (1h 15m)', time: '08:30 → 09:45', base: 3450, fee: 199 },
    { id: '6E-512', title: 'IndiGo • Saver Direct (1h 20m)', time: '14:15 → 15:35', base: 2980, fee: 199 }
  ],
  BUS: [
    { id: 'GSRTC-AC', title: 'Volvo AC Sleeper (2+1) • Live GPS', time: '22:00 → 04:30', base: 650, fee: 35 },
    { id: 'PATEL-SL', title: 'Express Non-AC Sleeper • Top Rated', time: '23:15 → 05:45', base: 420, fee: 25 }
  ],
  HOTEL: [
    { id: 'HTL-4S', title: 'Grand Palace 4★ Hotel • Free WiFi & Breakfast', time: 'Check-In 12 PM', base: 1899, fee: 99 },
    { id: 'HTL-3S', title: 'City Comfort AC Deluxe Room • Couple & Family Safe', time: 'Check-In 12 PM', base: 1150, fee: 65 }
  ]
};

export async function POST(req) {
  try {
    const { action, mode, from, to, date, pax, item, passengerName, mobile } = await req.json();

    if (action === 'search') {
      const list = (INVENTORY[mode] || INVENTORY.BUS).map((x) => {
        const count = Math.max(1, Number(pax || 1));
        const sub = x.base * count;
        const conv = x.fee * count;
        const gst = Math.round((sub + conv) * 0.05);
        return { ...x, route: (from || 'Bhavnagar') + ' → ' + (to || 'Ahmedabad'), date: date || 'Today', count, sub, conv, gst, total: sub + conv + gst };
      });
      return NextResponse.json({ ok: true, results: list });
    }

    if (action === 'confirm') {
      if (!passengerName || !mobile) return NextResponse.json({ ok: false, msg: 'Enter Passenger Name & 10-Digit Mobile!' });
      const pnr = 'APNA' + Math.random().toString(36).slice(2, 8).toUpperCase();
      return NextResponse.json({
        ok: true,
        ticket: { pnr, passengerName: passengerName.toUpperCase(), mobile, ...item, status: 'CONFIRMED • E-Ticket Issued' }
      });
    }

    return NextResponse.json({ ok: false, msg: 'Invalid request' });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
