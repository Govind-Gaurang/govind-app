'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function SeatPicker({ bus, from, to, dt, onBack }) {
  const [seats, setSeats] = useState([]);
  const [gender, setGender] = useState('Male');
  const [pax, setPax] = useState('');
  const [ticket, setTicket] = useState(null);

  function pick(n, isLady) {
    if (isLady && gender !== 'Female') return alert('🩷 Ladies Seat! Select Female to book.');
    if (!seats.includes(n) && seats.length >= 6) return alert('⚠️ Max 6 seats per booking!');
    setSeats((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  }

  async function issueTicket() {
    if (!pax.trim()) return alert('❌ Enter Passenger Name!');
    const pnr = 'GVND-' + Math.floor(100000 + Math.random() * 900000);
    const total = seats.length * bus.fare;
    const row = { pnr, mode: 'Bus/Travel', service_name: bus.name, route_info: `${from} → ${to}`, travel_date: dt || 'Today', pax_name: `${pax} (${gender})`, seats_info: seats.join(', '), amount: total, status: 'CONFIRMED' };
    await supabase.from('travel_bookings').insert([row]);
    setTicket(row);
  }

  if (ticket) {
    return (
      <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', borderRadius: 12, padding: 12, fontSize: 12 }}>
        <b style={{ fontSize: 15, color: '#14532D' }}>✅ GOVIND E-TICKET ISSUED!</b><br />
        <span style={{ background: '#111', color: '#FACC15', padding: '3px 8px', borderRadius: 6, fontWeight: 'bold', display: 'inline-block', margin: '6px 0' }}>PNR: {ticket.pnr}</span><br />
        <b>Service:</b> {ticket.service_name}<br />
        <b>Route:</b> {ticket.route_info} ({ticket.travel_date})<br />
        <b>Passenger:</b> {ticket.pax_name} | <b>Seats:</b> {ticket.seats_info}<br />
        <b>Total Fare:</b> ₹{ticket.amount} (Paytm: <code>paytm.s4p7cwf@pty</code>)<br />
        <a href={'https://wa.me' + encodeURIComponent(`🎫 GOVIND E-TICKET\nPNR: ${ticket.pnr}\n${ticket.service_name}\n${ticket.route_info}\nPax: ${ticket.pax_name}\nSeats: ${ticket.seats_info}\nAmount: ₹${ticket.amount}`)} target="_blank" style={{ display: 'block', marginTop: 8, padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Send E-Ticket on WhatsApp →</a>
      </div>
    );
  }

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
      {seats.length > 0 ? <button onClick={issueTicket} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✅ Generate E-Ticket &amp; PNR (₹{seats.length * bus.fare}) →</button> : null}
    </div>
  );
}
