'use client';
import { useState, useEffect } from 'react';
import GovindLogo from './GovindLogo';

export default function SimSelector({ title = 'GOVIND BANK', onVerified }) {
  const [simCount, setSimCount] = useState(2);
  const [s1, setS1] = useState('');
  const [s2, setS2] = useState('');
  const [active, setActive] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem('govind_phone') || '';
    if (saved) setS1(saved);
  }, []);

  function go() {
    const num = (active === 1 ? s1 : s2).trim();
    if (num.length < 10) return alert('❌ Enter valid 10-Digit Mobile Number linked with your Bank!');
    onVerified(num);
  }

  const inp = { width: '100%', padding: 9, marginTop: 5, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13, boxSizing: 'border-box', background: '#fff' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#fff', padding: 16, fontFamily: 'sans-serif' }}>
      <a href="/" style={{ color: '#1E3A8A', textDecoration: 'none', fontSize: 12.5, fontWeight: 'bold', display: 'inline-block', marginBottom: 10 }}>← Back to Govind Home</a>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}><GovindLogo size={32} /><b style={{ fontSize: 17, color: '#0F172A' }}>{title} — SIM VERIFY</b></div>
      <p style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>Select which SIM in your phone is linked with your Bank Account:</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        {[[1, '📱 Single SIM (1 SIM)'], [2, '📱 Dual SIM (2 SIMs)']].map(([c, lb]) => (
          <span key={c} onClick={() => { setSimCount(c); setActive(1); }} style={{ padding: 8, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: simCount === c ? '#1E3A8A' : '#F1F5F9', color: simCount === c ? '#FACC15' : '#111', border: '1px solid #1E3A8A' }}>{lb}</span>
        ))}
      </div>

      <div onClick={() => setActive(1)} style={{ border: active === 1 ? '2px solid #16A34A' : '1px solid #CBD5E1', borderRadius: 12, padding: 11, marginBottom: 8, background: active === 1 ? '#DCFCE7' : '#F8FAFC' }}>
        <b>📶 SIM 1 {active === 1 ? '✅ (Selected for Bank Link)' : ''}</b>
        <input type="tel" maxLength={10} placeholder="Enter SIM 1 Mobile Number *" value={s1} onChange={(e) => setS1(e.target.value)} style={inp} />
      </div>

      {simCount === 2 ? (
        <div onClick={() => setActive(2)} style={{ border: active === 2 ? '2px solid #16A34A' : '1px solid #CBD5E1', borderRadius: 12, padding: 11, marginBottom: 12, background: active === 2 ? '#DCFCE7' : '#F8FAFC' }}>
          <b>📶 SIM 2 {active === 2 ? '✅ (Selected for Bank Link)' : ''}</b>
          <input type="tel" maxLength={10} placeholder="Enter SIM 2 Mobile Number *" value={s2} onChange={(e) => setS2(e.target.value)} style={inp} />
        </div>
      ) : null}

      <button onClick={go} style={{ width: '100%', padding: 12, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 'bold', fontSize: 13 }}>Verify SIM {active} &amp; Connect Bank A/C →</button>
    </main>
  );
}
