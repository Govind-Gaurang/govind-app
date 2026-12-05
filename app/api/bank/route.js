import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { action, mobile, name, pan, amount, mode, baseCommPct, isCreditCard } = await req.json();

    if (action === 'open_account') {
      const m = String(mobile || '').replace(/\D/g, '').slice(-10);
      if (m.length !== 10) return NextResponse.json({ ok: false, msg: 'Enter valid 10-digit mobile number' });
      const accNo = '8088' + m;
      return NextResponse.json({
        ok: true,
        account: {
          holder: (name || 'Govind User').toUpperCase(),
          mobile: m,
          accNo,
          ifsc: 'GOVN0000108',
          upi: `${m}@govind`,
          pan: (pan || 'VERIFIED').toUpperCase(),
          cardLast4: m.slice(-4),
          kycStatus: '0% Balance Digital A/C Active'
        }
      });
    }

    if (action === 'deposit') {
      const amt = Math.max(10, Number(amount || 0));
      const engine = mode === 'CARD' ? 'Card Gateway' : mode === 'CASH_DOORSTEP' ? 'Govind 15-Min Cash Agent' : 'Govind UPI (₹0 Fee)';
      return NextResponse.json({ ok: true, msg: `₹${amt.toLocaleString('en-IN')} Credited via ${engine}!` });
    }

    if (action === 'withdraw') {
      const amt = Math.max(100, Number(amount || 0));
      const engine = mode === 'CASH_DOORSTEP' ? 'Govind 15-Min Cash Delivery Boy (OTP Verified)' : 'Govind Instant UPI Payout';
      return NextResponse.json({ ok: true, msg: `₹${amt.toLocaleString('en-IN')} Dispatched via ${engine}!` });
    }

    if (action === 'vendor_settle') {
      const gross = Number(amount || 0);
      const totalPct = Number(baseCommPct || 5) + 2 + (isCreditCard ? 2 : 0);
      const fee = Math.round((gross * totalPct) / 100);
      return NextResponse.json({ ok: true, gross, totalPct, govindEarn: fee, vendorNet: gross - fee });
    }

    return NextResponse.json({ ok: false, msg: 'Invalid request' });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: e.message });
  }
}
