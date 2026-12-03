'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import GovindLogo from '../../components/GovindLogo';

export default function GovindPayApp() {
  const [simPh, setSimPh] = useState('');
  const [ac, setAc] = useState(null);
  const [mode, setMode] = useState('');
  const [toId, setToId] = useState('');
  const [amt, setAmt] = useState('');
  const [scanOn, setScanOn] = useState(false);
  const vidRef = useRef(null);

  useEffect(() => {
    const p = localStorage.getItem('govind_phone') || '8401426326';
    setSimPh(p);
    supabase.from('govind_bank_accounts').select('*').eq('phone', p).maybeSingle().then(({ data }) => data && setAc(data));
  }, []);

  async function startCam() {
    setScanOn(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (vidRef.current) vidRef.current.srcObject = s;
    } catch {
      setMode('Pay UPI ID or number');
    }
  }

  const grid = [
    ['Scan any QR code', 'M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10', startCam],
    ['Pay contacts', 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8z', () => setMode('Pay contacts')],
    ['Pay phone number', 'M12 18h.01M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z', () => setMode('Pay phone number')],
    ['Bank transfer', 'M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3', () => setMode('Bank transfer')],
    ['Pay UPI ID or number', 'M16 8a4 4 0 11-8 0 4 4 0 018 0zM12 14c-4.4 0-8 2-8 4.5V20h16v-1.5c0-2.5-3.6-4.5-8-4.5z', () => setMode('Pay UPI ID or number')],
    ['Self transfer', 'M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4', () => setMode('Self transfer')],
    ['Pay bills', 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 12h6M9 16h4', () => setMode('Pay bills')],
    ['Mobile recharge', 'M13 10V3L4 14h7v7l9-11h-7z', () => setMode('Mobile recharge')]
  ];

  const payUpi = toId.includes('@') ? toId : 'paytm.s4p7cwf@pty';
  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#fff', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: '#F8FAFC', padding: '12px 14px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><a href="/" style={{ textDecoration: 'none', fontSize: 16 }}>←</a><GovindLogo size={28} /><b style={{ fontSize: 16, color: '#0F172A' }}>Govind Pay</b></span>
        <span onClick={() => alert('📲 Tap Browser Menu (⋮) → "Add to Home Screen" to keep Govind Pay on your home screen!')} style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', padding: '4px 10px', borderRadius: 16, fontSize: 11, fontWeight: 'bold' }}>+ Home Screen</span>
      </header>

      <section style={{ padding: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', color: '#fff', padding: 12, borderRadius: 16, marginBottom: 14 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 10.5, color: '#BFDBFE' }}><span>📶 SIM Verified: +91 {simPh}</span><span>UPI ID: {simPh}@govind</span></p>
          <b style={{ fontSize: 14, display: 'block', margin: '4px 0' }}>{ac ? `🏦 ${ac.holder_name} (${ac.account_no})` : '🏦 Govind Bank Auto-Linked SIM Card'}</b>
          <small style={{ color: '#FACC15' }}>{ac ? `Available Balance: ₹${ac.balance} • Sunday Payout: ₹${ac.sunday_pending || 0}` : 'Tap "Check bank balance" below or activate 0% A/C'}</small>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 14, textAlign: 'center' }}>
          {grid.map(([lb, d, fn]) => (
            <div key={lb} onClick={fn} style={{ cursor: 'pointer' }}>
              <div style={{ width: 46, height: 46, margin: '0 auto 5px', borderRadius: 14, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
              </div>
              <span style={{ fontSize: 10.5, color: '#1E293B', fontWeight: '600', display: 'block', lineHeight: 1.2 }}>{lb}</span>
            </div>
          ))}
        </div>

        {scanOn ? (
          <div style={{ background: '#000', borderRadius: 14, padding: 10, marginBottom: 12, textAlign: 'center', color: '#fff' }}>
            <video ref={vidRef} autoPlay playsInline style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10 }} />
            <small>Align QR code inside frame to pay</small>
          </div>
        ) : null}

        {mode ? (
          <div style={{ background: '#F8FAFC', border: '1.5px solid #2563EB', borderRadius: 14, padding: 12, marginBottom: 12 }}>
            <b style={{ fontSize: 13, color: '#1E3A8A', display: 'block', marginBottom: 7 }}>{mode}</b>
            <input placeholder={mode.includes('recharge') || mode.includes('bills') ? 'Enter Mobile / Consumer Number *' : 'Enter Phone, UPI ID or Bank A/C *'} value={toId} onChange={(e) => setToId(e.target.value)} style={inp} />
            <input type="number" placeholder="Enter Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={`upi://pay?pa=${encodeURIComponent(payUpi)}&pn=GOVIND.PAY&am=${amt || 100}&cu=INR&tn=${encodeURIComponent(mode)}`} style={{ display: 'block', padding: 11, background: '#1D4ED8', color: '#fff', borderRadius: 22, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>Pay ₹{amt || ''} →</a>
          </div>
        ) : null}

        <a href="/bank?t=bank" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, border: '1px solid #E2E8F0', textDecoration: 'none', color: '#0F172A', fontWeight: 'bold', fontSize: 13 }}>
          <span>🏛️ Check bank balance &amp; Govind ATM Card</span><span style={{ color: '#1D4ED8' }}>›</span>
        </a>
      </section>
    </main>
  );
}
