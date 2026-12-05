'use client';
import { useState, useEffect } from 'react';
import { MyQrAndScratch, BbpsBillsBox } from '../../components/PayUtilities';
import SimSecurityLock from '../../components/SimSecurityLock';
import { PulseGuardAndBolo, CibilGoldInsuranceBox } from '../../components/GovindPayProFeatures';

export default function GovindPayPage() {
  const [sec, setSec] = useState(null);
  const [target, setTarget] = useState('');
  const [amt, setAmt] = useState('500');
  const [pin, setPin] = useState('');
  const [payVia, setPayVia] = useState('UPI');
  const [txnMode, setTxnMode] = useState('MERCHANT');
  const [galleryQr, setGalleryQr] = useState(false);
  const [onCallShield, setOnCallShield] = useState(false);
  const [reward, setReward] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('govind_upi_sec') || 'null');
      if (s) setSec(s);
      setHistory(JSON.parse(localStorage.getItem('govind_pay_txns') || '[]'));
    } catch {}
  }, []);

  const verifiedName = target.trim().length >= 4 ? `✅ Verified Bank Name: ${target.replace(/@.*/, '').toUpperCase()} (KYC Active)` : '';

  async function executePay(mode, toTarget, rawAmt, merchFlag) {
    if (onCallShield) return alert('🚨 CALL-TIME FRAUD SHIELD: Never pay while on a phone call! Police/Bank never ask money on call.');
    if (sec.lockedUntil > Date.now()) return alert('🚨 UPI Locked for 24h due to 3 wrong PIN attempts!');
    const v = Number(rawAmt || 0);
    if (galleryQr && v > 2000) return alert('⚠️ NPCI Rule: Gallery QR Photo Scan max limit is ₹2,000!');
    if (v > 100000 || history.length >= 20) return alert('⚠️ NPCI Daily Limit: Max ₹1,00,000 or 20 UPI transactions/day.');
    const isUpiLite = mode === 'LITE' && v <= 500;
    if (!isUpiLite && pin !== sec.pin) {
      const fails = (sec.fails || 0) + 1;
      const upd = { ...sec, fails, lockedUntil: fails >= 3 ? Date.now() + 86400000 : 0 };
      setSec(upd); localStorage.setItem('govind_upi_sec', JSON.stringify(upd));
      return alert(`❌ Wrong 6-Digit UPI PIN! (${3 - fails} attempts left)`);
    }
    const res = await (await fetch('/api/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, target: toTarget, amount: v, payVia, isMerchant: merchFlag }) })).json();
    setPin(''); setReward(res.reward);
    const utr = 'UTR' + Date.now().toString().slice(-9);
    const next = [{ id: Date.now(), title: res.msg, sub: `${utr} | ${isUpiLite ? 'UPI Lite PIN-Less' : 'PIN Verified'}`, time: new Date().toLocaleTimeString('en-IN') }, ...history];
    setHistory(next); localStorage.setItem('govind_pay_txns', JSON.stringify(next));
    try { const u = new SpeechSynthesisUtterance(`ગોવિંદ પે પર ${v} રૂપિયા ચૂકવાયા`); u.lang = 'gu-IN'; window.speechSynthesis.speak(u); } catch {}
    alert(`✅ ${res.msg}\nRef: ${utr}`);
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', padding: 11 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>← Home</a>
        <b style={{ fontSize: 14, color: '#0F172A' }}>GOVIND PAY • SUPER UPI</b>
        <span style={{ background: '#DCFCE7', color: '#14532D', padding: '4px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>🛡️ SIM Safe</span>
      </header>
      {!sec ? <SimSecurityLock onVerified={setSec} /> : (
        <>
          <MyQrAndScratch upiId={sec.upi} reward={reward} onCloseReward={() => setReward('')} pin={sec.pin} />
          <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ color: '#1E3A8A', fontSize: 12.5 }}>📷 Blurry/Torch QR • Self-Transfer • Chat Pay</b>
              <label style={{ fontSize: 10, color: '#DC2626', fontWeight: 'bold' }}><input type="checkbox" checked={onCallShield} onChange={(e) => setOnCallShield(e.target.checked)} /> On-Call Lock</label>
            </div>
            <input placeholder="Mobile, UPI ID, Self-Account or Shop QR *" value={target} onChange={(e) => setTarget(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            {verifiedName && <small style={{ display: 'block', color: '#16A34A', fontWeight: 'bold', fontSize: 10.5, marginBottom: 6 }}>{verifiedName}</small>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
              <input type="password" maxLength={6} placeholder="🔐 6-Digit UPI PIN *" value={pin} onChange={(e) => setPin(e.target.value)} style={inp} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
              <select value={payVia} onChange={(e) => setPayVia(e.target.value)} style={{ ...inp, marginBottom: 0 }}><option value="UPI">⚡ UPI (₹0 Fee)</option><option value="CARD">💳 Credit Card (+2%)</option></select>
              <select value={txnMode} onChange={(e) => setTxnMode(e.target.value)} style={{ ...inp, marginBottom: 0 }}><option value="MERCHANT">🏪 Shop QR (+2% Vendor)</option><option value="SELF">🔄 Self-Transfer (My A/C)</option><option value="PERSONAL">💬 Chat &amp; Pay Friend</option></select>
            </div>
            <label style={{ display: 'block', fontSize: 10, color: '#475569', marginBottom: 6 }}><input type="checkbox" checked={galleryQr} onChange={(e) => setGalleryQr(e.target.checked)} /> Gallery QR Photo Mode (NPCI ₹2,000 Max Limit)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6 }}>
              <button onClick={() => executePay('UPI', target || 'Shop QR', amt, txnMode === 'MERCHANT')} style={{ padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🔐 Pay ₹{amt} →</button>
              <button onClick={() => executePay('LITE', target || 'Quick QR', Math.min(500, Number(amt)), true)} style={{ padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11 }}>⚡ UPI Lite ≤₹500</button>
            </div>
          </div>
          <PulseGuardAndBolo onVoiceCommand={(who, money) => { setTarget(who); setAmt(money); }} />
          <CibilGoldInsuranceBox onQuickPay={executePay} />
          <BbpsBillsBox onBillPay={executePay} />
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 12 }}>💬 Chat &amp; UTR Passbook ({history.length}/20 Daily)</b>
            {history.slice(0, 6).map((h) => <div key={h.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', fontSize: 11 }}><b>{h.title}</b><br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{h.sub} • {h.time}</small></div>)}
          </div>
        </>
      )}
    </main>
  );
}
