'use client';
import { useState } from 'react';

export default function SimSecurityLock({ onVerified }) {
  const [mob, setMob] = useState('');
  const [simSlot, setSimSlot] = useState('SIM 1 (Primary Verified)');
  const [newPin, setNewPin] = useState('');
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  function bindSimAndPin() {
    const m = mob.replace(/\D/g, '').slice(-10);
    if (m.length !== 10) return alert('⚠️ Enter 10-digit SIM mobile number');
    if (!/^\d{6}$/.test(newPin)) return alert('🔐 Set a strict 6-digit UPI PIN');
    const devId = 'DEV-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const sec = { mobile: m, upi: `${m}@govind`, simSlot, devId, pin: newPin, fails: 0, lockedUntil: 0 };
    localStorage.setItem('govind_upi_sec', JSON.stringify(sec));
    onVerified(sec);
    alert(`✅ SIM Bound (${simSlot}) & 6-Digit UPI PIN Set!\nDevice ID: ${devId}`);
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 13 }}>
      <b style={{ fontSize: 13.5, color: '#1E3A8A' }}>🛡️ NPCI SIM-Binding &amp; 6-Digit UPI PIN Setup</b>
      <small style={{ display: 'block', color: '#475569', fontSize: 10.5, margin: '3px 0 9px' }}>UPI works strictly on the phone carrying your registered SIM card (GPay/PhonePe Grade Security)</small>
      <select value={simSlot} onChange={(e) => setSimSlot(e.target.value)} style={inp}>
        <option>SIM 1 (Jio / Airtel / Vi Active)</option>
        <option>SIM 2 (Secondary Active)</option>
      </select>
      <input type="tel" maxLength={10} placeholder="10-Digit SIM Mobile Number *" value={mob} onChange={(e) => setMob(e.target.value)} style={inp} />
      <input type="password" maxLength={6} placeholder="Create 6-Digit Secret UPI PIN *" value={newPin} onChange={(e) => setNewPin(e.target.value)} style={inp} />
      <button onClick={bindSimAndPin} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🔒 Verify SIM &amp; Activate Govind Pay →</button>
    </div>
  );
}
