'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const OWNER_PHONE = '8401426326';
const OWNER_EMAIL = 'chavdagaurang@gmail.com';

export default function AdminPage() {
  const [trusted, setTrusted] = useState(false);
  const [pin, setPin] = useState('');
  const [ph, setPh] = useState('');
  const [otpIn, setOtpIn] = useState('');
  const [sentOtp, setSentOtp] = useState('');
  const [gmCode, setGmCode] = useState('');
  const [tries, setTries] = useState(0);
  const [ok, setOk] = useState(false);
  const [cfg, setCfg] = useState({ admin_pin: '1234', owner_gmail: OWNER_EMAIL, recovery_pass: '', ch_members: 100000, ad_rate: 0.5, ad_mult: 3, watch_reward: 0.2, govind_bank_api: '', govind_pay_api: '', govind_stock_api: '', govind_astro_api: '', govind_108_api: '', govind_fuel_api: '', bitla_api: '' });

  useEffect(() => {
    if (Date.now() < Number(localStorage.getItem('govind_admin_block') || 0)) setTries(3);
    setTrusted(localStorage.getItem('govind_primary_owner_phone') === 'YES');
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data })));
  }, []);

  function failAttempt() {
    const n = tries + 1;
    setTries(n);
    if (n >= 3) {
      localStorage.setItem('govind_admin_block', String(Date.now() + 86400000));
      alert('CYBER LOCK: 3 Wrong Attempts! Blocked for 24 Hours.');
    } else alert('Wrong Credentials! Attempts left: ' + (3 - n));
  }

  function unlockPrimary() {
    if (pin !== (cfg.admin_pin || '1234')) return failAttempt();
    localStorage.setItem('govind_primary_owner_phone', 'YES');
    localStorage.setItem('govind_admin_init', '1');
    setTrusted(true);
    setOk(true);
  }

  function send2fa() {
    if (ph.trim() !== OWNER_PHONE) return failAttempt();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSentOtp(code);
    window.open('https://wa.me' + OWNER_PHONE + '?text=' + encodeURIComponent('GOVIND ADMIN 2FA OTP: ' + code), '_blank');
  }

  function unlockNewDevice() {
    const valid2nd = (cfg.recovery_pass && gmCode === cfg.recovery_pass) || gmCode.trim().toLowerCase() === OWNER_EMAIL;
    if (ph.trim() === OWNER_PHONE && sentOtp && otpIn === sentOtp && valid2nd) setOk(true);
    else failAttempt();
  }

  async function saveAll(e) {
    e.preventDefault();
    await supabase.from('app_settings').upsert([{ id: 1, ...cfg }]);
    alert('All Channel Rates, Security & API Keys Saved!');
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (tries >= 3) return <main style={{ maxWidth: 420, margin: '50px auto', padding: 20, textAlign: 'center', fontFamily: 'sans-serif', color: '#DC2626' }}><h3>CYBER-ATTACK SHIELD ACTIVE</h3></main>;

  if (!ok) {
    const firstEver = typeof window !== 'undefined' && !localStorage.getItem('govind_admin_init');
    return (
      <main style={{ maxWidth: 420, margin: '30px auto', padding: 16, fontFamily: 'sans-serif' }}>
        <a href="/" style={{ fontSize: 12, textDecoration: 'none', color: '#1E3A8A', fontWeight: 'bold' }}>← Home</a>
        <h3 style={{ margin: '8px 0' }}>GOVIND MASTER ADMIN</h3>
        {(trusted || firstEver) ? (
          <div style={{ background: '#fff', border: '2px solid #16A34A', padding: 12, borderRadius: 12 }}>
            <b style={{ fontSize: 12, color: '#16A34A' }}>Primary Phone ({OWNER_EMAIL})</b>
            <input type="password" placeholder="Enter Primary PIN (1234) *" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button onClick={unlockPrimary} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Primary Phone →</button>
          </div>
        ) : (
          <div style={{ background: '#FEF2F2', border: '2px solid #DC2626', padding: 12, borderRadius: 12, fontSize: 12 }}>
            <b style={{ color: '#991B1B' }}>New Device — Daily 2FA Required</b>
            <input type="tel" placeholder="1. Owner Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button type="button" onClick={send2fa} style={{ width: '100%', padding: 8, marginBottom: 6, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send Mobile OTP</button>
            <input placeholder="2. 6-Digit Mobile OTP *" value={otpIn} onChange={(e) => setOtpIn(e.target.value)} style={inp} />
            <input type="password" placeholder="3. Gmail OR Recovery Password *" value={gmCode} onChange={(e) => setGmCode(e.target.value)} style={inp} />
            <button onClick={unlockNewDevice} style={{ width: '100%', padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Verify &amp; Unlock →</button>
          </div>
        )}
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 12, fontFamily: 'sans-serif', background: '#F8FAFC', minHeight: '100vh' }}>
      <header style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 14, marginBottom: 10 }}>
        <a href="/" style={{ color: '#fff', fontSize: 11, textDecoration: 'none' }}>← Home</a>
        <h3 style={{ margin: '4px 0 0', fontSize: 15 }}>GOVIND MASTER SECURITY, CHANNEL &amp; API VAULT</h3>
      </header>
      <form onSubmit={saveAll} style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
        <b style={{ color: '#065F46', display: 'block', marginBottom: 5 }}>Slide 3 Channel Ad Formula (Editable Anytime):</b>
        <input type="number" placeholder="Live Channel Members (e.g. 100000)" value={cfg.ch_members ?? 100000} onChange={(e) => setCfg({ ...cfg, ch_members: Number(e.target.value) })} style={inp} />
        <input type="number" step="0.01" placeholder="Ad Base Rate ₹ (e.g. 0.50 or 1.00)" value={cfg.ad_rate ?? 0.5} onChange={(e) => setCfg({ ...cfg, ad_rate: Number(e.target.value) })} style={inp} />
        <input type="number" placeholder="Ad Multiplier (e.g. 3 or 4 or 5)" value={cfg.ad_mult ?? 3} onChange={(e) => setCfg({ ...cfg, ad_mult: Number(e.target.value) })} style={inp} />
        <input type="number" step="0.01" placeholder="Customer Watch Reward ₹ (e.g. 0.20)" value={cfg.watch_reward ?? 0.2} onChange={(e) => setCfg({ ...cfg, watch_reward: Number(e.target.value) })} style={inp} />

        <b style={{ color: '#DC2626', display: 'block', margin: '6px 0 5px' }}>Security ({OWNER_EMAIL}):</b>
        <input placeholder="Primary Phone PIN (1234)" value={cfg.admin_pin || ''} onChange={(e) => setCfg({ ...cfg, admin_pin: e.target.value })} style={inp} />
        <input type="password" placeholder="Secret Recovery Password" value={cfg.recovery_pass || ''} onChange={(e) => setCfg({ ...cfg, recovery_pass: e.target.value })} style={inp} />

        <b style={{ color: '#1E3A8A', display: 'block', margin: '6px 0 5px' }}>All White-Label API Keys:</b>
        <input placeholder="Govind Bank API" value={cfg.govind_bank_api || ''} onChange={(e) => setCfg({ ...cfg, govind_bank_api: e.target.value })} style={inp} />
        <input placeholder="Govind Pay API" value={cfg.govind_pay_api || ''} onChange={(e) => setCfg({ ...cfg, govind_pay_api: e.target.value })} style={inp} />
        <input placeholder="Govind Share Market API" value={cfg.govind_stock_api || ''} onChange={(e) => setCfg({ ...cfg, govind_stock_api: e.target.value })} style={inp} />
        <input placeholder="Govind AI Jyotish API" value={cfg.govind_astro_api || ''} onChange={(e) => setCfg({ ...cfg, govind_astro_api: e.target.value })} style={inp} />
        <input placeholder="Govind 108 Healthcare API" value={cfg.govind_108_api || ''} onChange={(e) => setCfg({ ...cfg, govind_108_api: e.target.value })} style={inp} />
        <input placeholder="Govind Petroleum & Gas API" value={cfg.govind_fuel_api || ''} onChange={(e) => setCfg({ ...cfg, govind_fuel_api: e.target.value })} style={inp} />
        <input placeholder="Travels (Bitla/Mantis/TBO) API" value={cfg.bitla_api || ''} onChange={(e) => setCfg({ ...cfg, bitla_api: e.target.value })} style={inp} />
        <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 13 }}>Save All Settings &amp; APIs →</button>
      </form>
    </main>
  );
}
