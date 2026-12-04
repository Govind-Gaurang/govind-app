'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

export function FullBusApp({ onBack }) {
  const [sub, setSub] = useState('search');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dt, setDt] = useState('');
  const [bus, setBus] = useState(null);
  const [seats, setSeats] = useState([]);
  const [paid, setPaid] = useState(false);
  const [pnr, setPnr] = useState('');
  const buses = [{ id: 1, name: 'Govind Volvo AC Sleeper (2+1)', time: '10:30 PM → 06:15 AM', price: 650, left: 14 }, { id: 2, name: 'Govind Luxury AC Seater/Sleeper', time: '09:45 PM → 05:30 AM', price: 550, left: 18 }];
  const toggle = (s) => (seats.includes(s) ? setSeats(seats.filter((x) => x !== s)) : seats.length >= 6 ? alert('Max 6 seats!') : setSeats([...seats, s]));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#F8FAFC', zIndex: 130, overflowY: 'auto', fontFamily: 'sans-serif' }}>
      <header style={{ background: '#DC2626', color: '#fff', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span onClick={onBack} style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, fontWeight: 'bold' }}>← Back</span>
        <b>🚌 GOVIND BUS</b>
        <span onClick={() => setSub(sub === 'search' ? 'manage' : 'search')} style={{ background: '#fff', color: '#DC2626', padding: '4px 8px', borderRadius: 8, fontSize: 10, fontWeight: 'bold' }}>{sub === 'search' ? 'Ticket / Cancel' : 'Book Bus'}</span>
      </header>
      <div style={{ padding: 11, fontSize: 12 }}>
        {sub === 'manage' ? (
          <div><b>🎫 Track / Cancel Govind Bus PNR</b><input placeholder="Bus PNR *" value={pnr} onChange={(e) => setPnr(e.target.value)} style={{ ...inp, marginTop: 7 }} /><a href={'https://wa.me' + encodeURIComponent('GOVIND BUS CANCEL/TRACK: ' + pnr)} target="_blank" style={{ display: 'block', padding: 10, background: '#DC2626', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit Request →</a></div>
        ) : !bus ? (
          <>
            <input placeholder="From City / Boarding (Kolkata, Mumbai, Geeta Mandir...)" value={from} onChange={(e) => setFrom(e.target.value)} style={inp} />
            <input placeholder="To City / Drop (Surat, Rajkot, Pune...)" value={to} onChange={(e) => setTo(e.target.value)} style={inp} />
            <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />
            {buses.map((b) => <div key={b.id} onClick={() => { setBus(b); setSeats([]); setPaid(false); }} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, padding: 9, marginBottom: 6 }}><p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b>{b.name}</b><b style={{ color: '#DC2626' }}>₹{b.price}</b></p><small>🕒 {b.time} • {b.left} Left</small></div>)}
          </>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #DC2626', borderRadius: 11, padding: 10 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 5px' }}><b>{bus.name}</b><button onClick={() => setBus(null)}>Change</button></p>
            <small style={{ color: '#DB2777', fontWeight: 'bold' }}>💗 Pink Seats (L1, L2) for Ladies • Max 6 Seats</small>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, margin: '7px 0' }}>{['L1💗', 'L2💗', 'L3', 'L4', 'U1💗', 'U2', 'U3', 'U4'].map((s) => <span key={s} onClick={() => toggle(s)} style={{ padding: 7, borderRadius: 6, textAlign: 'center', fontWeight: 'bold', background: seats.includes(s) ? '#16A34A' : s.includes('💗') ? '#FCE7F3' : '#F1F5F9', color: seats.includes(s) ? '#fff' : '#111' }}>{s}</span>)}</div>
            {seats.length > 0 && !paid ? <InstantQrPay amount={seats.length * bus.price} title={bus.name} onPaid={() => setPaid(true)} /> : null}
            {paid ? <a href={'https://wa.me' + encodeURIComponent(`GOVIND BUS PAID: ${bus.name} | ${from}→${to} (${dt}) | Seats:${seats.join(',')}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🎫 Download Bus Ticket →</a> : null}
          </div>
        )}
      </div>
    </div>
  );
}

export function FullHotelApp({ onBack }) {
  const [sub, setSub] = useState('search');
  const [city, setCity] = useState('');
  const [inDt, setInDt] = useState('');
  const [outDt, setOutDt] = useState('');
  const [guests, setGuests] = useState('1 Room • 2 Adults');
  const [hotel, setHotel] = useState(null);
  const [paid, setPaid] = useState(false);
  const [bkId, setBkId] = useState('');
  const hotels = [{ id: 1, name: 'Govind Flagship Grand Stay', tag: '⭐ 4.6 • Free Wi-Fi • Breakfast', price: 1199 }, { id: 2, name: 'Govind Royal Suites & Resort', tag: '⭐ 4.8 • Couple Friendly • AC', price: 1899 }];
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#F8FAFC', zIndex: 130, overflowY: 'auto', fontFamily: 'sans-serif' }}>
      <header style={{ background: '#111827', color: '#FACC15', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span onClick={onBack} style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, fontWeight: 'bold' }}>← Back</span>
        <b>🏨 GOVIND HOTEL</b>
        <span onClick={() => setSub(sub === 'search' ? 'manage' : 'search')} style={{ background: '#EF4444', color: '#fff', padding: '4px 8px', borderRadius: 8, fontSize: 10, fontWeight: 'bold' }}>{sub === 'search' ? 'Stay / Cancel' : 'Find Hotel'}</span>
      </header>
      <div style={{ padding: 11, fontSize: 12 }}>
        {sub === 'manage' ? (
          <div><b>🏨 Cancel / Modify Govind Hotel Stay</b><input placeholder="Hotel Booking ID *" value={bkId} onChange={(e) => setBkId(e.target.value)} style={{ ...inp, marginTop: 7 }} /><a href={'https://wa.me' + encodeURIComponent('GOVIND HOTEL CANCEL: ' + bkId)} target="_blank" style={{ display: 'block', padding: 10, background: '#EF4444', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Cancel / Modify →</a></div>
        ) : !hotel ? (
          <>
            <input placeholder="City / Area (Kolkata, Goa, Mumbai...)" value={city} onChange={(e) => setCity(e.target.value)} style={inp} />
            <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}><input type="date" value={inDt} onChange={(e) => setInDt(e.target.value)} style={inp} /><input type="date" value={outDt} onChange={(e) => setOutDt(e.target.value)} style={inp} /></p>
            <select value={guests} onChange={(e) => setGuests(e.target.value)} style={inp}><option>1 Room • 2 Adults</option><option>1 Room • 2 Adults, 1 Child</option><option>2 Rooms • 4 Adults</option></select>
            {hotels.map((h) => <div key={h.id} onClick={() => { setHotel(h); setPaid(false); }} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, padding: 9, marginBottom: 6 }}><p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b>{h.name}</b><b style={{ color: '#16A34A' }}>₹{h.price}/night</b></p><small>{h.tag}</small></div>)}
          </>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 11, padding: 10 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 5px' }}><b>{hotel.name}</b><button onClick={() => setHotel(null)}>Change</button></p>
            <small>📍 {city} • {guests} ({inDt} to {outDt})</small>
            {!paid ? <InstantQrPay amount={hotel.price} title={hotel.name} onPaid={() => setPaid(true)} /> : <a href={'https://wa.me' + encodeURIComponent(`GOVIND HOTEL PAID: ${hotel.name} | ${city} | ${inDt} to ${outDt} | ${guests}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🎫 Download Hotel Voucher →</a>}
          </div>
        )}
      </div>
    </div>
  );
}
