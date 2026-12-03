'use client';
import { useState } from 'react';

export default function GovindPartnerPage() {
  const [role, setRole] = useState('🏦 Govind Bank — Cashier / Office / Doorstep Cash Agent');
  const [name, setName] = useState('');
  const [ph, setPh] = useState('');
  const [city, setCity] = useState('');
  const [exp, setExp] = useState('');

  const roles = [
    '🏦 Govind Bank — Cashier / Office / Doorstep Cash Agent',
    '📈 Govind Share Market — Sub-Broker / Dealer / Advisor',
    '🛵 Govind Delivery Rider — Weekly Saturday/Sunday Payout',
    '🎬 Govind Studio — Actor / Director / Editor / Cameraman',
    '🎓 Govind Education — Online School Teacher / Skill Mentor',
    '🚌 Govind Travels & Fuel — Bus / Cab / Bowser Partner'
  ];

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };
  const msg = encodeURIComponent(`🤝 GOVIND PARTNER APPLICATION:\nRole: ${role}\nName: ${name}\nMobile: ${ph}\nCity/Area: ${city}\nExperience/Details: ${exp}`);

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#111827,#1E3A8A)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🤝 GOVIND PARTNER &amp; CAREER HUB</h3>
        <small style={{ color: '#BAE6FD' }}>Join India&apos;s Fastest Growing Ecosystem • Weekly Bank Payouts</small>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 14, padding: 12, fontSize: 12 }}>
          <b style={{ fontSize: 13.5, color: '#1E3A8A', display: 'block', marginBottom: 7 }}>Select How You Want to Serve with Govind:</b>
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ ...inp, fontWeight: 'bold' }}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input placeholder="Your Full Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
          <input type="tel" placeholder="10-Digit Mobile / WhatsApp *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
          <input placeholder="Your City, District & State *" value={city} onChange={(e) => setCity(e.target.value)} style={inp} />
          <textarea rows={3} placeholder="Your Qualification, Bike/Office Availability or Experience *" value={exp} onChange={(e) => setExp(e.target.value)} style={inp} />
          <a href={'https://wa.me' + msg} target="_blank" style={{ display: 'block', padding: 11, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>🚀 Submit Govind Partner Application →</a>
        </div>
      </section>
    </main>
  );
}
