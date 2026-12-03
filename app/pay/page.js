'use client';
import { useState, useRef } from 'react';
import { supabase } from '../../lib/supabase';

export default function GovindPayApp() {
  const [mode, setMode] = useState('send');
  const [toId, setToId] = useState('');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [scanOn, setScanOn] = useState(false);
  const [bal, setBal] = useState(null);
  const vidRef = useRef(null);

  async function startCam() {
    setScanOn(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (vidRef.current) vidRef.current.srcObject = s;
    } catch {
      alert('📷 Allow Camera permission to scan QR, or enter UPI ID / Mobile below.');
    }
  }

  async function checkBal() {
    if (!toId.trim()) return alert('Enter your 10-Digit Mobile or Govind A/C No first!');
    const { data } = await supabase.from('govind_bank_accounts').select('*').or(`phone.eq.${toId.trim()},account_no.eq.${toId.trim().toUpperCase()}`).maybeSingle();
    if (!data) return alert('❌ Account not found! Open 0% Govind Bank A/C first.');
    setBal(data);
  }

  const payUpi = toId.includes('@') ? toId : 'paytm.s4p7cwf@pty';
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12.5, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0284C7,#1E3A8A)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}>
          <a href="/" style={{ color: '#FEF08A', textDecoration: 'none' }}>← Govind Super-App</a>
          <span onClick={() => alert('📲 Tap Browser Menu (⋮) → "Add to Home Screen" to install Govind Pay App on your phone!')} style={{ background: '#FACC15', color: '#111', padding: '2px 8px', borderRadius: 10, fontWeight: 'bold' }}>📲 Install App</span>
        </p>
        <h2 style={{ margin: '8px 0 2px', fontSize: 18, color: '#FACC15' }}>💳 GOVIND PAY</h2>
        <small style={{ color: '#E0F2FE' }}>Fast UPI • QR Scanner • Mobile &amp; Electricity Bills • Instant Cashback</small>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10, textAlign: 'center' }}>
          {[['📷', 'Scan QR', startCam], ['📱', 'To Mobile', () => setMode('send')], ['🆔', 'To UPI ID', () => setMode('send')], ['🏦', 'Bank Pay', () => setMode('send')], ['🔋', 'Recharge', () => setMode('bill')], ['💡', 'Light Bill', () => setMode('bill')], ['🔥', 'Gas / DTH', () => setMode('bill')], ['💰', 'Balance', () => setMode('bal')]].map(([ic, lb, fn]) => (
            <div key={lb} onClick={fn} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 11, padding: '8px 2px' }}>
              <span style={{ fontSize: 20, display: 'block' }}>{ic}</span>
              <b style={{ fontSize: 10, color: '#0F172A' }}>{lb}</b>
            </div>
          ))}
        </div>

        {scanOn ? (
          <div style={{ background: '#000', borderRadius: 14, padding: 10, marginBottom: 10, textAlign: 'center', color: '#FACC15' }}>
            <video ref={vidRef} autoPlay playsInline style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10 }} />
            <small style={{ display: 'block', marginTop: 4 }}>Point camera at any Govind / UPI QR Code</small>
          </div>
        ) : null}

        {mode === 'bal' ? (
          <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>💰 Check Govind Bank Balance &amp; Sunday Payout</b>
            <input placeholder="Enter 10-Digit Mobile or GVND000... A/C *" value={toId} onChange={(e) => setToId(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button onClick={checkBal} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Check Live Balance →</button>
            {bal ? <p style={{ background: '#DCFCE7', padding: 9, borderRadius: 8, marginTop: 8 }}><b>{bal.holder_name}</b> ({bal.account_no})<br />Available: <b>₹{bal.balance}</b> • Sunday Payout: <b>₹{bal.sunday_pending || 0}</b></p> : null}
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>{mode === 'bill' ? '⚡ Pay Mobile Recharge / Electricity / Gas Bill' : '💸 Send Money via UPI / Mobile / QR'}</b>
            <input placeholder={mode === 'bill' ? 'Enter Mobile No / Electricity Consumer ID *' : 'Enter Mobile No, UPI ID (name@upi) or A/C *'} value={toId} onChange={(e) => setToId(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input type="number" placeholder="Enter Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <input placeholder="Note / Operator (Optional)" value={note} onChange={(e) => setNote(e.target.value)} style={inp} />
            <a href={`upi://pay?pa=${encodeURIComponent(payUpi)}&pn=GOVIND.PAY&am=${amt || 100}&cu=INR&tn=${encodeURIComponent(note || 'Govind Pay')}`} style={{ display: 'block', padding: 11, background: '#0284C7', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>⚡ Pay ₹{amt || 'Now'} Securely →</a>
          </div>
        )}
      </section>
    </main>
  );
}
