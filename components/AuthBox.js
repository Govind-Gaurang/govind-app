'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export function OtpScreen({ onSuccess, onSkip }) {
  const [ph, setPh] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' };
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 20, minHeight: '100vh', background: '#FACC15' }}>
      <section style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 40 }}>
        <h3 style={{ margin: '0 0 10px' }}>🙏 Govind Login</h3>
        <input type="tel" placeholder="10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
        {sent ? <input placeholder="Enter OTP (1234)" value={otp} onChange={(e) => setOtp(e.target.value)} style={inp} /> : null}
        {!sent ? <button onClick={() => (ph.length === 10 ? setSent(true) : alert('Enter 10-digit mobile'))} style={{ width: '100%', padding: 11, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send OTP</button> : <button onClick={() => { localStorage.setItem('govind_phone', ph); onSuccess(ph); }} style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Verify &amp; Enter</button>}
        <button onClick={onSkip} style={{ width: '100%', marginTop: 8, padding: 8, background: 'none', border: 'none', color: '#64748B', fontSize: 12 }}>Skip for now →</button>
      </section>
    </main>
  );
}

export function ProfileBox({ phone, prof, setProf, onSaved }) {
  const [gpsLoad, setGpsLoad] = useState(false);
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  function detectGps() {
    if (!navigator.geolocation) return alert('GPS not supported');
    setGpsLoad(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const res = await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`);
      const d = await res.json();
      const a = d.address || {};
      setProf({ ...prof, pincode: a.postcode || prof.pincode || '', area_text: [a.suburb || a.neighbourhood || a.village, a.city || a.town || a.state_district].filter(Boolean).join(', ') });
      setGpsLoad(false);
    }, () => { setGpsLoad(false); alert('Please allow Location permission'); });
  }

  async function save(e) {
    e.preventDefault();
    await supabase.from('user_profiles').upsert({ phone, full_name: prof.full_name, pincode: prof.pincode, area_text: prof.area_text, address: prof.address });
    onSaved();
  }

  return (
    <form onSubmit={save} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 10 }}>
      <button type="button" onClick={detectGps} style={{ width: '100%', padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12, marginBottom: 8 }}>{gpsLoad ? '⏳ Detecting GPS...' : '📍 Use My Current Location (Auto Pincode)'}</button>
      <input placeholder="Full Name *" value={prof.full_name || ''} onChange={(e) => setProf({ ...prof, full_name: e.target.value })} required style={inp} />
      <input placeholder="6-Digit Pincode *" value={prof.pincode || ''} onChange={(e) => setProf({ ...prof, pincode: e.target.value })} required style={inp} />
      <input placeholder="Area, City *" value={prof.area_text || ''} onChange={(e) => setProf({ ...prof, area_text: e.target.value })} required style={inp} />
      <input placeholder="Full House / Street Address *" value={prof.address || ''} onChange={(e) => setProf({ ...prof, address: e.target.value })} required style={inp} />
      <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save Profile &amp; Location</button>
    </form>
  );
}
