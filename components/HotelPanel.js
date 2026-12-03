'use client';
import { useState } from 'react';
import { INDIA_STATIONS } from './IndiaCitiesData';

const HOTELS = [
  { id: 'H1', name: '🏨 Govind Partner: Hotel City Palace', tag: '⭐ 4.6 • Free WiFi & AC', base: 899, empty: 5 },
  { id: 'H2', name: '🏨 Govind Stay: Prime Couple & Family Residency', tag: '⭐ 4.4 • Couple Friendly • 24×7 Check-in', base: 1199, empty: 3 },
  { id: 'H3', name: '🏨 Govind Grand: Luxury Suite + Breakfast', tag: '⭐ 4.8 • Pool, Parking & Breakfast', base: 1899, empty: 2 }
];

export default function HotelPanel({ markup }) {
  const [city, setCity] = useState('Bhavnagar (Gujarat)');
  const [cin, setCin] = useState('');
  const [cout, setCout] = useState('');
  const [guests, setGuests] = useState('1 Room • 2 Guests');
  const [show, setShow] = useState(false);

  const list = city.length >= 2 ? INDIA_STATIONS.filter((c) => c.toLowerCase().includes(city.toLowerCase()) && c !== city).slice(0, 6) : [];
  const inp = { width: '100%', padding: 8, marginBottom: 5, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 10, marginBottom: 10, fontSize: 12 }}>
        <b style={{ color: '#1E3A8A', display: 'block', marginBottom: 5 }}>🏨 Search Hotels by City / Area:</b>
        <input placeholder="Enter City (Type 2 letters: Bh, So, Go, Ja) *" value={city} onChange={(e) => { setCity(e.target.value); setShow(false); }} style={inp} />
        {list.map((c) => <div key={c} onClick={() => setCity(c)} style={{ background: '#FEF9C3', padding: '5px 8px', fontSize: 11, borderBottom: '1px solid #EAB308', fontWeight: 'bold' }}>📍 {c}</div>)}
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '4px 0 0' }}>
          <div><small style={{ fontSize: 10 }}>Check-in:</small><input type="date" value={cin} onChange={(e) => setCin(e.target.value)} style={inp} /></div>
          <div><small style={{ fontSize: 10 }}>Check-out:</small><input type="date" value={cout} onChange={(e) => setCout(e.target.value)} style={inp} /></div>
        </p>
        <select value={guests} onChange={(e) => setGuests(e.target.value)} style={inp}>
          <option>1 Room • 2 Guests (Couple/Solo)</option>
          <option>1 Room • 3 Guests (Family)</option>
          <option>2 Rooms • 4 Guests</option>
          <option>Group / Wedding Rooms</option>
        </select>
        <button onClick={() => setShow(true)} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12.5 }}>🔍 Search Empty Hotel Rooms →</button>
      </div>
      {show ? HOTELS.map((h) => {
        const price = h.base + Number(markup || 40);
        const msg = encodeURIComponent(`🏨 GOVIND HOTEL BOOKING:\nHotel: ${h.name}\nCity: ${city}\nCheck-in: ${cin || 'Today'} | Check-out: ${cout || 'Tomorrow'}\nGuests: ${guests}\nTariff: ₹${price}/Night\nUPI: paytm.s4p7cwf@pty`);
        return (
          <div key={h.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 12 }}>
            <b style={{ color: '#1E3A8A' }}>{h.name}</b><br /><small style={{ color: '#475569' }}>{h.tag}</small>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '6px 0 0' }}>
              <span style={{ background: '#DCFCE7', color: '#166534', padding: '3px 7px', borderRadius: 6, fontWeight: 'bold', fontSize: 10.5 }}>🟩 {h.empty} Rooms Empty • ₹{price}/Night</span>
              <a href={'https://wa.me' + msg} target="_blank" style={{ background: '#111', color: '#FACC15', padding: '6px 10px', borderRadius: 7, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>Book Room →</a>
            </p>
          </div>
        );
      }) : null}
    </div>
  );
}
