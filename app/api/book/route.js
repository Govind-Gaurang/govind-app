import { NextResponse } from 'next/server';

const INVENTORY = {
  FLIGHT: [
    { id: 'AI-604', title: 'Air India • Non-Stop (1h 15m)', time: '08:30 → 09:45', base: 3450, fee: 199, commPct: 5 },
    { id: '6E-512', title: 'IndiGo • Saver Direct (1h 20m)', time: '14:15 → 15:35', base: 2980, fee: 199, commPct: 5 }
  ],
  BUS: [
    { id: 'PATEL-AC', title: 'Patel Travels • Volvo AC Sleeper (2+1)', time: '22:00 → 04:30', base: 650, fee: 35, commPct: 10 },
    { id: 'GSRTC-SL', title: 'GSRTC / Express Sleeper • Live GPS', time: '23:15 → 05:45', base: 420, fee: 25, commPct: 10 }
  ],
  HOTEL: [
    { id: 'HTL-4S', title: 'Grand Palace 4★ Hotel • Breakfast Included', time: 'Check-In 12 PM', base: 1899, fee: 99, commPct: 12 },
    { id: 'HTL-3S', title: 'City Comfort AC Deluxe • Couple & Family Safe', time: 'Check-In 12 PM', base: 1150, fee: 65, commPct: 12 }
  ]
};

export async function POST(req) {
  try {
    const { action, mode, from, to, date, pax, item, passengerName, mobile } = await req.json();

    if (action === 'search') {
      const m = mode || 'FLIGHT';
      const list = (INVENTORY[m] || INVENTORY.BUS).map((x) => {
        const count = Math.max(1, Number(pax || 1));
        const sub = x.base * count;
        const conv = x.fee * count;
        const gst = Math.round((sub + conv) * 0.05);
        const agentEarn = Math.round((sub * x.commPct) / 100) + conv;
        return {
          ...x,
          mode: m,
          route: m === 'HOTEL' ? (from || 'Bhavnagar') : (from || 'Mumbai (BOM)') + ' → ' + (to || 'Ahmedabad Geeta Mandir'),
          date: date || 'Today',
          count,
          sub,
          conv,
          gst,
          agentEarn,
          total: sub + conv + gst
        };
      });
      return NextResponse.json({ ok: true, results: list, livePartner: Boolean(process.env.TRAVELPAYOUTS_TOKEN) });
    }

    if (action === 'confirm') {
      if (!passengerName || !mobile) return NextResponse.json({ ok: false, msg: 'Enter Passenger Name & 10-Digit Mobile!' });
      const pnr = 'APNA' + Math.random().toString(36).slice(2, 8).toUpperCase();
      const summary = 'BOOK APNA GOVIND E-TICKET\nPNR: ' + pnr + '\nPassenger: ' + passengerName.toUpperCase() + ' (' + mobile + ')\nService: ' + item.title + '\nRoute: ' + item.route + ' | Date: ' + item.date + '\nTotal Paid: ₹' + item.total;
      return NextResponse.json({
        ok: true,
        ticket: {
          pnr,
          passengerName: passengerName.toUpperCase(),
          mobile,
          ...item,
          waShare: 'https://wa.me' + encodeURIComponent(summary),
          status: 'CONFIRMED • Live B2B Travel Desk'
        }
      });
    }

    return NextResponse.json({ ok: false, msg: 'Invalid request' });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
