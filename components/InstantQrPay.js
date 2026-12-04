'use client';

export default function InstantQrPay({ amount = 99, title = 'Govind Instant Unlock', onPaid }) {
  const upiUrl = `upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${amount}&cu=INR&tn=${encodeURIComponent(title)}`;
  const qrImg = `https://quickchart.io{encodeURIComponent(upiUrl)}`;

  return (
    <div style={{ background: '#0F172A', color: '#fff', border: '2px solid #FACC15', borderRadius: 14, padding: 11, textAlign: 'center', margin: '8px 0' }}>
      <b style={{ color: '#FACC15', fontSize: 12.5, display: 'block' }}>⚡ {title} — ₹{amount}</b>
      <small style={{ color: '#CBD5E1', fontSize: 10 }}>Scan QR or Pay via UPI App → Tap &quot;Payment Done&quot; to Unlock!</small>
      <div style={{ background: '#fff', width: 145, height: 145, margin: '8px auto', padding: 6, borderRadius: 10 }}>
        <img src={qrImg} alt="Govind UPI QR" style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <a href={upiUrl} style={{ padding: 9, background: '#0284C7', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>💳 Pay ₹{amount} App →</a>
        <button type="button" onClick={onPaid} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11 }}>✅ Payment Done →</button>
      </div>
    </div>
  );
}
