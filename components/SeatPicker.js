'use client';
import { useState } from 'react';

export default function SeatPicker({ bus, from, to, dt, onBack }) {
  const [seats, setSeats] = useState([]);
  const [gender, setGender] = useState('Male');
  const [pax, setPax] = useState('');

  function pick(n, isLady) {
    if (isLady && gender !== 'Female') return alert('🩷 Ladies Seat! Select Female to book.');
    if (!seats.includes(n) && seats.length >= 6) return alert('⚠️ Max 6 seats per booking!');
    setSeats((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  }

  const msg = encodeURIComponent(`🎫 GOVIND E-TICKET (${bus.src}):\n${bus.name}\nRoute: ${from} → ${to}\nDate: ${dt || 'Today'}\nPassenger: ${pax} (${gender})\nSeats (${seats.length}/6): ${seats.join(', ')}\nTotal: ₹${seats.length * bus.fare}\nUPI: paytm.s4p7cwf@pty`);

  return (
    <div style={{ background: '#fff', border: '2px solid #16A34A', borderRadius: 12, padding: 10, fontSize: 12 }}>
      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>💺 Selected: {seats.length} / 6 Seats</b><span onClick={onBack} style={{ color: '#DC2626', fontWeight: 'bold' }}>← Back</span></p>
      <p style={{ display: 'flex', gap: 12, margin: '0 0 6px', fontSize: 11 }}>
        <label><input type="radio" checked={gender === 'Male'} onChange={() => setGender('Male')} /> <b>👨 Male</b></label>
        <label><input type="radio" checked={gender === 'Female'} onChange={() => setGender('Female')} /> <b style={{ color: '#DB2777' }}>👩 Female (🩷 Pink)</b></label>
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, background: '#F8FAFC', padding: 8, borderRadius: 8, marginBottom: 8 }}>
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
          const b = bus.booked.includes(n), l = bus.ladies.includes(n), s = seats.includes(n);
          return <div key={n} onClick={() => !b && pick(n, l)} style={{ padding: 6, borderRadius: 6, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: b ? '#FEE2E2' : s ? '#2563EB' : l ? '#FCE7F3' : '#DCFCE7', color: b ? '#991B1B' : s ? '#fff' : l ? '#BE185D' : '#166534', border: l ? '1px solid #EC4899' : '1px solid #CBD5E1' }}>{b ? `🟥 S${n}` : s ? `🟦 S${n}` : l ? `🩷 S${n}` : `🟩 S${n}`}</div>;
        })}
      </div>
      <input placeholder="Passenger Full Name (As per ID) *" value={pax} onChange={(e) => setPax(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
      {seats.length > 0 ? <a href={'https://wa.me' + msg} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Confirm &amp; Pay ₹{seats.length * bus.fare} (Get Ticket) →</a> : null}
    </div>
  );
}
