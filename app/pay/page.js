'use client';
import { useState, useEffect } from 'react';
import { MyQrAndScratch, BbpsBillsBox } from '../../components/PayUtilities';

export default function GovindPayPage() {
  const [target, setTarget] = useState('');
  const [amt, setAmt] = useState('500');
  const [pin, setPin] = useState('');
  const [payVia, setPayVia] = useState('UPI');
  const [isMerchant, setIsMerchant] = useState(true);
  const [upiId, setUpiId] = useState('8401426326@govind');
  const [reward, setReward] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem('govind_money_acc') || 'null');
      if (a?.upi) setUpiId(a.upi);
      setHistory(JSON.parse(localStorage.getItem('govind_pay_txns') || '[]'));
    } catch {}
  }, []);

  async function executePay(mode, toTarget, rawAmt, merchFlag) {
    if (!/^\d{4,6}$/.test(pin)) return alert('🔐 Enter 4 or 6-Digit Govind UPI PIN first!');
    const res = await (await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, target: toTarget, amount: rawAmt, payVia, isMerchant: merchFlag })
    })).json();
    if (!res.ok) return alert('⚠️ ' + res.msg);
    setPin('');
    setReward(res.reward);
    const next = [{ id: Date.now(), title: res.msg, sub: `Base ₹${res.base} | Fee+GST ₹${res.convFee + res.cardFee + res.gst}`, time: new Date().toLocaleTimeString('en-IN') }, ...history];
    setHistory(next);
    localStorage.setItem('govind_pay_txns', JSON.stringify(next));
    alert(`✅ ${res.msg}\n(Convenience Fee + GST: ₹${res.convFee + res.cardFee + res.gst})`);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', padding: 11 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>← Home</a>
        <b style={{ fontSize: 14, color: '#0F172A' }}>GOVIND PAY • UPI</b>
        <span style={{ background: '#DCFCE7', color: '#14532D', padding: '4px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>🔐 PIN Safe</span>
      </header>

      <MyQrAndScratch upiId={upiId} reward={reward} onCloseReward={() => setReward('')} />

      <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 9 }}>
        <b style={{ color: '#1E3A8A', fontSize: 13 }}>📷 Scan Any QR or Pay Mobile / UPI ID</b>
        <input placeholder="Enter Mobile, UPI ID (GPay/PhonePe) or Shop Name *" value={target} onChange={(e) => setTarget(e.target.value)} style={{ ...inp, marginTop: 7 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
          <input type="password" maxLength={6} placeholder="🔐 4/6-Digit UPI PIN *" value={pin} onChange={(e) => setPin(e.target.value)} style={inp} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 7 }}>
          <select value={payVia} onChange={(e) => setPayVia(e.target.value)} style={{ ...inp, marginBottom: 0 }}>
            <option value="UPI">⚡ UPI (₹0 Fee)</option>
            <option value="CARD">💳 Credit Card (+2% Fee)</option>
          </select>
          <select value={isMerchant ? 'M' : 'P'} onChange={(e) => setIsMerchant(e.target.value === 'M')} style={{ ...inp, marginBottom: 0 }}>
            <option value="M">🏪 Shop / Merchant QR</option>
            <option value="P">👤 Friend / Personal</option>
          </select>
        </div>
        <button onClick={() => executePay('UPI', target || 'Shop QR', amt, isMerchant)} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🔐 Verify PIN &amp; Pay ₹{amt} →</button>
      </div>

      <BbpsBillsBox onBillPay={executePay} />

      <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
        <b style={{ fontSize: 12 }}>🧾 Recent Govind Pay Transactions ({history.length})</b>
        {history.slice(0, 5).map((h) => (
          <div key={h.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', fontSize: 11 }}>
            <b>{h.title}</b><br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{h.sub} • {h.time}</small>
          </div>
        ))}
      </div>
    </main>
  );
}
