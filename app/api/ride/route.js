import { NextResponse } from 'next/server';

const RATES = {
  BIKE: { name: '🏍️ Govind Bike', base: 19, perKm: 6, fee: 3 },
  AUTO: { name: '🛺 Govind Auto', base: 29, perKm: 9, fee: 4 },
  CAB: { name: '🚗 Govind Mini Cab', base: 69, perKm: 13, fee: 5 },
  PARCEL: { name: '📦 15-Min Parcel', base: 25, perKm: 7, fee: 3 }
};

export async function POST(req) {
  try {
    const { action, type, km, pickup, drop, driverName, vehicleNo, plan } = await req.json();

    if (action === 'book') {
      const r = RATES[type] || RATES.BIKE;
      const dist = Math.max(1, Number(km || 3));
      const extraKm = Math.max(0, dist - 2);
      const rideFare = Math.round(r.base + extraKm * r.perKm);
      const gst = Math.round((rideFare + r.fee) * 0.05);
      const total = rideFare + r.fee + gst;
      const otp = String(Math.floor(1000 + Math.random() * 9000));
      return NextResponse.json({
        ok: true,
        booking: {
          id: 'GOV' + Date.now().toString().slice(-6),
          vehicle: r.name,
          pickup: pickup || 'Current GPS Location',
          drop: drop || 'City Center',
          km: dist,
          rideFare,
          feeAndGst: r.fee + gst,
          total,
          otp,
          eta: `${Math.max(3, Math.round(dist * 2.5))} mins`,
          status: 'Captain Assigned • En Route'
        }
      });
    }

    if (action === 'captain_recharge') {
      if (!driverName || !vehicleNo) return NextResponse.json({ ok: false, msg: 'Enter Driver Name & Vehicle No (e.g. GJ-04-...)' });
      return NextResponse.json({
        ok: true,
        msg: `✅ ${driverName.toUpperCase()} (${vehicleNo.toUpperCase()}) Activated on ${plan}! 0% Ride Commission — 100% Profit Yours!`
      });
    }

    return NextResponse.json({ ok: false, msg: 'Invalid request' });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
