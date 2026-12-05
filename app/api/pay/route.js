import { NextResponse } from 'next/server';

const REWARDS = ['🎁 ₹25 Off on Govind Grocery', '⛽ ₹15 Fuel Cashback Coupon', '📈 Free ₹50 Mutual Fund Bonus', '🚕 ₹30 Off on Govind Go Ride'];

export async function POST(req) {
  try {
    const { mode, target, amount, payVia, isMerchant } = await req.json();
    const base = Math.max(1, Number(amount || 0));
    const isCard = payVia === 'CARD';

    let convFee = 0;
    let cardFee = 0;
    let gst = 0;
    let vendorDeduct = 0;

    if (mode === 'BILL' || mode === 'BOOKING') {
      convFee = 5;
      cardFee = isCard ? Math.round(base * 0.02) : 0;
      gst = Math.round((convFee + cardFee) * 0.18);
    } else if (isMerchant) {
      vendorDeduct = Math.round(base * (0.02 + (isCard ? 0.02 : 0)));
    } else if (isCard) {
      cardFee = Math.round(base * 0.02);
      gst = Math.round(cardFee * 0.18);
    }

    const totalCustomerPay = base + convFee + cardFee + gst;
    const engine = isCard ? 'Cashfree SmartGateway' : 'Razorpay UPI Engine (₹0 MDR)';
    const reward = REWARDS[Math.floor(Math.random() * REWARDS.length)];

    return NextResponse.json({
      ok: true,
      base,
      convFee,
      cardFee,
      gst,
      totalCustomerPay,
      vendorNet: base - vendorDeduct,
      engine,
      reward,
      msg: `Paid ₹${totalCustomerPay.toLocaleString('en-IN')} to ${target || 'UPI'} via ${engine}`
    });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
