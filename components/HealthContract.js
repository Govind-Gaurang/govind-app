'use client';
import { useState } from 'react';

export default function HealthContract() {
  const [pType, setPType] = useState('Type 1: Individual Doctor / Nurse / Ambulance');
  const [name, setName] = useState('');
  const [loc, setLoc] = useState('');
  const [ph, setPh] = useState('');
  const [agree, setAgree] = useState(false);

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };
  const msg = encodeURIComponent(`🤝 GOVIND 108 CONTRACT (TERMS ACCEPTED):\n${pType}\nName: ${name}\nArea: ${loc}\nPhone: ${ph}`);

  return (
    <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 12 }}>
      <b>🤝 Contract Healthcare Partner (Strict Terms):</b>
      <select value={pType} onChange={(e) => setPType(e.target.value)} style={{ ...inp, marginTop: 6 }}>
        <option>Type 1: Individual Doctor / Nurse / Ambulance</option>
        <option>Type 2: Hospital / Nursing Bureau / Agency</option>
      </select>
      <input placeholder="Doctor / Agency Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
      <input placeholder="City / Pincode *" value={loc} onChange={(e) => setLoc(e.target.value)} style={inp} />
      <input type="tel" placeholder="10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
      <label style={{ display: 'block', background: '#FEF2F2', border: '1px solid #FCA5A5', padding: 8, borderRadius: 8, fontSize: 10.5, marginBottom: 7, color: '#7F1D1D' }}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> <b>Mandatory Rules:</b> (1) Vehicle/Kit must use <b>ONLY GOVIND 108 Logo</b> (no personal name/logo). (2) 100% Medical, Treatment &amp; Legal responsibility lies solely with Partner/Doctor/Agency; Govind is not liable.
      </label>
      <a href={agree ? 'https://wa.me' + msg : '#'} onClick={(e) => !agree && (e.preventDefault(), alert('⚠️ Please accept Mandatory Contract Terms first!'))} target={agree ? '_blank' : '_self'} style={{ display: 'block', padding: 10, background: agree ? '#16A34A' : '#94A3B8', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Accept Terms &amp; Submit Contract →</a>
    </div>
  );
}
