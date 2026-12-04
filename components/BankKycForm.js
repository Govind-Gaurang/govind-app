'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function BankKycForm({ simPh, devId, onCreated }) {
  const [name, setName] = useState('');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [permAddr, setPermAddr] = useState('');
  const [currAddr, setCurrAddr] = useState('');
  const [mpin, setMpin] = useState('');
  const [busy, setBusy] = useState(false);

  async function submitKyc(e) {
    e.preventDefault();
    if (mpin.length !== 4) return alert('🔐 Set a 4-Digit Secret MPIN!');
    setBusy(true);
    const { data: dup } = await supabase.from('govind_bank_accounts').select('id').or(`device_id.eq.${devId},phone.eq.${simPh},pan_no.eq.${pan.toUpperCase()}`).maybeSingle();
    if (dup) {
      setBusy(false);
      return alert('🚫 SECURITY BLOCK: 1 Device + 1 SIM + 1 PAN = Strictly 1 Govind Bank Account allowed!');
    }
    const account_no = 'GVND000' + Math.floor(100000 + Math.random() * 900000);
    const row = { account_no, ifsc_code: 'GVND0000101', holder_name: name, phone: simPh, pan_no: pan.toUpperCase(), aadhaar_last4: aadhaar.slice(-4), permanent_address: permAddr, courier_address: currAddr, mpin, device_id: devId, balance: 0, sunday_pending: 0 };
    await supabase.from('govind_bank_accounts').insert([row]);
    localStorage.setItem('govind_bank_locked', account_no);
    setBusy(false);
    onCreated(row);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <form onSubmit={submitKyc} style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 14, padding: 12, fontSize: 12 }}>
      <b style={{ fontSize: 14, color: '#1E3A8A', display: 'block', marginBottom: 4 }}>🛡️ Open 0% Govind Bank A/C (Verified SIM: +91 {simPh})</b>
      <small style={{ color: '#DC2626', display: 'block', marginBottom: 8, fontSize: 10.5 }}>🔒 Anti-Fraud Rule: Strictly 1 Account per Mobile Device, SIM &amp; PAN.</small>
      <input placeholder="Full Name (As per PAN Card) *" value={name} onChange={(e) => setName(e.target.value)} required style={inp} />
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
        <input placeholder="PAN Number (ABCDE1234F) *" value={pan} onChange={(e) => setPan(e.target.value)} required style={inp} />
        <input type="number" placeholder="Aadhaar Last 4 Digits *" value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} required style={inp} />
      </p>
      <input placeholder="Permanent Address (As per Aadhaar / Village) *" value={permAddr} onChange={(e) => setPermAddr(e.target.value)} required style={inp} />
      <input placeholder="Current Courier Address + Pincode (For ATM Card & QR) *" value={currAddr} onChange={(e) => setCurrAddr(e.target.value)} required style={inp} />
      <input type="password" maxLength={4} placeholder="Create 4-Digit Secret MPIN *" value={mpin} onChange={(e) => setMpin(e.target.value)} required style={inp} />
      <button disabled={busy} type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 13 }}>{busy ? 'Verifying KYC...' : '⚡ Open 0% Govind Bank A/C & Dispatch ATM Card →'}</button>
    </form>
  );
}
