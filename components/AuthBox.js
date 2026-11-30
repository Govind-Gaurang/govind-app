'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

export function OtpScreen({ onSuccess, onSkip }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [res, setRes] = useState(null);
  const inp = { width: '100%', padding: 11, borderRadius: 10, border: '1px solid #F59E0B', fontSize: 14, boxSizing: 'border-box', marginBottom: 8 };

  async function send(e) {
    e.preventDefault();
    try {
      if (!window.recaptchaVerifier) window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recap-box', { size: 'invisible' });
      const r = await signInWithPhoneNumber(auth, `+91${phone}`, window.recaptchaVerifier);
      setRes(r); alert('📩 6-Digit SMS OTP Sent!');
    } catch (err) { alert(err.message); }
  }

  async function verify(e) {
    e.preventDefault();
    try { await res.confirm(otp); localStorage.setItem('govind_phone', phone); onSuccess(phone); }
    catch { alert('❌ Wrong OTP'); }
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div id="recap-box"></div>
      <div style={{ background: '#fff', padding: 22, borderRadius: 18, border: '2px solid #F59E0B', textAlign: 'center' }}>
        <div style={{ fontSize: 40 }}>🎲</div>
        <h2 style={{ margin: '6px 0', color: '#92400E' }}>Welcome to Govind App</h2>
        <p style={{ fontSize: 12, color: '#666' }}>Verify Mobile Number with SMS OTP</p>
        {!res ? (
          <form onSubmit={send}><input type="tel" maxLength={10} placeholder="10-Digit Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 12, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 'bold' }}>Send SMS OTP →</button></form>
        ) : (
          <form onSubmit={verify}><input type="tel" maxLength={6} placeholder="6-Digit OTP *" value={otp} onChange={(e) => setOtp(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 12, background: '#D97706', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 'bold' }}>Verify & Continue ✅</button></form>
        )}
        <button onClick={onSkip} style={{ marginTop: 12, background: 'none', border: 'none', color: '#666', fontSize: 12 }}>Skip for now →</button>
      </div>
    </div>
  );
}

export function ProfileBox({ phone, prof, setProf, onSaved }) {
  const inp = { width: '100%', padding: 9, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box', marginBottom: 7 };
  async function save(e) {
    e.preventDefault();
    await supabase.from('user_profiles').upsert({ phone, ...prof });
    localStorage.setItem('govind_prof', JSON.stringify(prof));
    onSaved(); alert('✅ Profile & Address Saved!');
  }
  return (
    <form onSubmit={save} style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 12, border: '2px solid #2563EB' }}>
      <h4 style={{ margin: '0 0 8px' }}>👤 My Profile & Saved Address ({phone})</h4>
      <input placeholder="Full Name *" value={prof.full_name || ''} onChange={(e) => setProf({ ...prof, full_name: e.target.value })} required style={inp} />
      <input placeholder="6-Digit Pincode *" value={prof.pincode || ''} onChange={(e) => setProf({ ...prof, pincode: e.target.value })} required style={inp} />
      <input placeholder="Area, City *" value={prof.area_text || ''} onChange={(e) => setProf({ ...prof, area_text: e.target.value })} required style={inp} />
      <input placeholder="House / Society Address *" value={prof.address || ''} onChange={(e) => setProf({ ...prof, address: e.target.value })} required style={inp} />
      <input placeholder="Nearby Landmark" value={prof.landmark || ''} onChange={(e) => setProf({ ...prof, landmark: e.target.value })} style={inp} />
      <button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save My Profile</button>
    </form>
  );
}
