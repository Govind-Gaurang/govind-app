'use client';
import { useState } from 'react';

export default function TravelSlide() {
  const [mode, setMode] = useState('🚌 Bus');
  const [from, setFrom] = useState('Bhavnagar');
  const [to, setTo] = useState('Ahmedabad');
  const [dt, setDt] = useState('');
  const [pax, setPax] = useState('1 Seat');
  const [name, setName] = useState('');

  const modes = ['🚌 Bus', '🚆 Train', '✈️ Flight', '🚖 Cab', '🏨 Hotel'];
  const msg = encodeURIComponent(`🎫 GOVIND TRAVELS E-TICKET REQUEST:\nPassenger: ${name}\nMode: ${mode}\nFrom: ${from}\nTo: ${to}\nDate: ${dt || 'Today'}\nSeats/Room: ${pax}`);

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 13, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#0369A1)', color: '#FACC15', padding: 13, borderRadius: 16, marginBottom: 10, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>✈️ GOVIND TRAVELS &amp; E-TICKET DESK</b>
        <span style={{ fontSize: 10.5, color: '#E0F2FE' }}>100% Govind Verified Tickets • Instant PNR &amp; Lowest Fare</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 10 }}>
        {modes.map((m) => (
          <span key={m} onClick={() => setMode(m)} style={{ padding: '8px 2px', borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === m ? '#0369A1' : '#fff', color: mode === m ? '#FACC15' : '#111', border: '1.5px solid #0369A1' }}>{m}</span>
        ))}
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #0369A1', borderRadius: 14, padding: 12, fontSize: 12, marginBottom: 10 }}>
        <b style={{ fontSize: 13, color: '#0F172A', display: 'block', marginBottom: 7 }}>🎫 Book {mode} on Govind Travels:</b>
        <input placeholder="Passenger Full Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
          <input placeholder="From City *" value={from} onChange={(e) => setFrom(e.target.value)} style={inp} />
          <input placeholder={mode === '🏨 Hotel' ? 'Hotel City *' : 'To City *'} value={to} onChange={(e) => setTo(e.target.value)} style={inp} />
        </p>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
          <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />
          <select value={pax} onChange={(e) => setPax(e.target.value)} style={inp}><option>1 Seat / Pax</option><option>2 Seats / Pax</option><option>Sleeper / AC Coach</option><option>Full Cab / Tempo</option></select>
        </p>
        <a href={'https://wa.me' + msg} target="_blank" style={{ display: 'block', padding: 11, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>✅ Confirm Govind E-Ticket Now →</a>
      </div>

      <div style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', borderRadius: 12, padding: 10, fontSize: 11, textAlign: 'center' }}>
        <b>🚌 Own a Bus, Taxi, Eco or Hotel?</b><br />
        <span>Partner with <b>Govind Travels</b> and get daily direct bookings!</span>
        <a href="/vendor" style={{ display: 'block', marginTop: 6, padding: 7, background: '#111', color: '#FACC15', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>🤝 Join as Govind Travel Partner →</a>
      </div>
    </section>
  );
}
