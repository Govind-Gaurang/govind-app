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
  const [cfg, setCfg] = useState({ admin_pin: '1234', owner_gmail: OWNER_EMAIL, recovery_pass: '', ch_members: 100000, ad_rate: 0.5, ad_mult: 3, watch_reward: 0.2, bitla_api: '', flight_api: '', hotel_api: '', cab_api: '', govind_bank_api: '', govind_pay_api: '', govind_stock_api: '', govind_astro_api: '', govind_108_api: '', govind_fuel_api: '' });

  useEffect(() => {
    if (Date.now() < Number(localStorage.getItem('govind_admin_block') || 0)) setTries(3);
    setTrusted(localStorage.getItem('govind_primary_owner_phone') === 'YES');
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data })));
  }, []);

  function fail() {
    const n = tries + 1;
    setTries(n);
    if (n >= 3) { localStorage.setItem('govind_admin_block', String(Date.now() + 86400000)); alert('CYBER LOCK: Blocked 24h.'); }
    else alert('Wrong Credentials! Left: ' + (3 - n));
  }

  function unlockPrimary() {
    if (pin !== (cfg.admin_pin || '1234')) return fail();
    localStorage.setItem('govind_primary_owner_phone', 'YES');
    localStorage.setItem('govind_admin_init', '1');
    setTrusted(true);
    setOk(true);
  }

  function send2fa() {
    if (ph.trim() !== OWNER_PHONE) return fail();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSentOtp(code);
    window.open('https://wa.me' + OWNER_PHONE + '?text=' + encodeURIComponent('GOVIND ADMIN OTP: ' + code), '_blank');
  }

  function unlockNew() {
    const valid2 = (cfg.recovery_pass && gmCode === cfg.recovery_pass) || gmCode.trim().toLowerCase() === OWNER_EMAIL;
    if (ph.trim() === OWNER_PHONE && sentOtp && otpIn === sentOtp && valid2) setOk(true);
    else fail();
  }

  async function saveAll(e) {
    e.preventDefault();
    await supabase.from('app_settings').upsert([{ id: 1, ...cfg }]);
    alert('All Channel Rates, Security & Multi-Travel APIs Saved!');
  }

  const inp = { width: '100%', padding: 7, marginBottom: 5, borderRadius: 7, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' };

  if (tries >= 3) return <main style={{ maxWidth: 420, margin: '50px auto', padding: 20, textAlign: 'center', color: '#DC2626' }}><h3>CYBER-ATTACK SHIELD ACTIVE</h3></main>;

  if (!ok) {
    const first = typeof window !== 'undefined' && !localStorage.getItem('govind_admin_init');
    return (
      <main style={{ maxWidth: 420, margin: '30px auto', padding: 16, fontFamily: 'sans-serif' }}>
        <a href="/" style={{ fontSize: 12, textDecoration: 'none', color: '#1E3A8A', fontWeight: 'bold' }}>← Home</a>
        <h3 style={{ margin: '8px 0' }}>GOVIND MASTER ADMIN</h3>
        {(trusted || first) ? (
          <div style={{ background: '#fff', border: '2px solid #16A34A', padding: 12, borderRadius: 12 }}>
            <b style={{ fontSize: 12, color: '#16A34A' }}>Primary Phone ({OWNER_EMAIL})</b>
            <input type="password" placeholder="Primary PIN (1234) *" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button onClick={unlockPrimary} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Primary Phone →</button>
          </div>
        ) : (
          <div style={{ background: '#FEF2F2', border: '2px solid #DC2626', padding: 12, borderRadius: 12, fontSize: 12 }}>
            <b style={{ color: '#991B1B' }}>New Device — Daily 2FA Required</b>
            <input type="tel" placeholder="1. Owner Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button type="button" onClick={send2fa} style={{ width: '100%', padding: 8, marginBottom: 5, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send Mobile OTP</button>
            <input placeholder="2. 6-Digit Mobile OTP *" value={otpIn} onChange={(e) => setOtpIn(e.target.value)} style={inp} />
            <input type="password" placeholder="3. Gmail OR Recovery Password *" value={gmCode} onChange={(e) => setGmCode(e.target.value)} style={inp} />
            <button onClick={unlockNew} style={{ width: '100%', padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Verify &amp; Unlock →</button>
          </div>
        )}
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 11, fontFamily: 'sans-serif', background: '#F8FAFC', minHeight: '100vh' }}>
      <header style={{ background: '#0F172A', color: '#FACC15', padding: 11, borderRadius: 13, marginBottom: 8 }}>
        <a href="/" style={{ color: '#fff', fontSize: 11, textDecoration: 'none' }}>← Home</a>
        <h3 style={{ margin: '3px 0 0', fontSize: 14.5 }}>GOVIND MASTER SECURITY, CHANNEL &amp; MULTI-API VAULT</h3>
      </header>
      <form onSubmit={saveAll} style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 11.5 }}>
        <b style={{ color: '#065F46', display: 'block', marginBottom: 4 }}>Slide 3 Channel Formula:</b>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
          <input type="number" placeholder="Members (100000)" value={cfg.ch_members ?? 100000} onChange={(e) => setCfg({ ...cfg, ch_members: Number(e.target.value) })} style={inp} />
          <input type="number" step="0.01" placeholder="Ad Rate ₹ (0.50)" value={cfg.ad_rate ?? 0.5} onChange={(e) => setCfg({ ...cfg, ad_rate: Number(e.target.value) })} style={inp} />
          <input type="number" placeholder="Multiplier (3)" value={cfg.ad_mult ?? 3} onChange={(e) => setCfg({ ...cfg, ad_mult: Number(e.target.value) })} style={inp} />
          <input type="number" step="0.01" placeholder="Reward ₹ (0.20)" value={cfg.watch_reward ?? 0.2} onChange={(e) => setCfg({ ...cfg, watch_reward: Number(e.target.value) })} style={inp} />
        </p>
        <b style={{ color: '#0284C7', display: 'block', margin: '5px 0 4px' }}>Slide 6 Multi-Travel APIs (Bus • Flight • Hotel • Cab):</b>
        <input placeholder="1. Bus API Key (Bitla / Mantis RedBus API)" value={cfg.bitla_api || ''} onChange={(e) => setCfg({ ...cfg, bitla_api: e.target.value })} style={inp} />
        <input placeholder="2. Flight API Key (TBO / Amadeus Flight API)" value={cfg.flight_api || ''} onChange={(e) => setCfg({ ...cfg, flight_api: e.target.value })} style={inp} />
        <input placeholder="3. Hotel API Key (OYO / TBO Hotel API)" value={cfg.hotel_api || ''} onChange={(e) => setCfg({ ...cfg, hotel_api: e.target.value })} style={inp} />
        <input placeholder="4. Outstation Cab API Key (Gozo / Savaari API)" value={cfg.cab_api || ''} onChange={(e) => setCfg({ ...cfg, cab_api: e.target.value })} style={inp} />
        <b style={{ color: '#1E3A8A', display: 'block', margin: '5px 0 4px' }}>Other App APIs &amp; Owner Security:</b>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
          <input placeholder="Bank API" value={cfg.govind_bank_api || ''} onChange={(e) => setCfg({ ...cfg, govind_bank_api: e.target.value })} style={inp} />
          <input placeholder="Pay API" value={cfg.govind_pay_api || ''} onChange={(e) => setCfg({ ...cfg, govind_pay_api: e.target.value })} style={inp} />
          <input placeholder="Stock API" value={cfg.govind_stock_api || ''} onChange={(e) => setCfg({ ...cfg, govind_stock_api: e.target.value })} style={inp} />
          <input placeholder="Astro API" value={cfg.govind_astro_api || ''} onChange={(e) => setCfg({ ...cfg, govind_astro_api: e.target.value })} style={inp} />
          <input placeholder="108 Health API" value={cfg.govind_108_api || ''} onChange={(e) => setCfg({ ...cfg, govind_108_api: e.target.value })} style={inp} />
          <input placeholder="Fuel & Gas API" value={cfg.govind_fuel_api || ''} onChange={(e) => setCfg({ ...cfg, govind_fuel_api: e.target.value })} style={inp} />
          <input placeholder="Primary PIN (1234)" value={cfg.admin_pin || ''} onChange={(e) => setCfg({ ...cfg, admin_pin: e.target.value })} style={inp} />
          <input type="password" placeholder="Recovery Password" value={cfg.recovery_pass || ''} onChange={(e) => setCfg({ ...cfg, recovery_pass: e.target.value })} style={inp} />
        </p>
        <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 13 }}>Save All Settings &amp; Multi-APIs →</button>
      </form>
    </main>
  );
}
