'use client';
import { useState } from 'react';

const CITIES = ['Mumbai (Maharashtra)', 'Bhavnagar (Gujarat)', 'Surat (Gujarat)', 'Ahmedabad (Gujarat)', 'Porbandar (Gujarat)', 'Rajkot (Gujarat)', 'Vadodara (Gujarat)', 'Pune (Maharashtra)', 'Delhi NCR', 'Jaipur (Rajasthan)'];

export default function Slide6Travel() {
  const [topTab, setTopTab] = useState('Booking');
  const [mode, setMode] = useState('Bus');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dt, setDt] = useState('');
  const [seats, setSeats] = useState([]);
  const [busOpen, setBusOpen] = useState(false);

  function toggleSeat(s) {
    if (seats.includes(s)) setSeats(seats.filter((x) => x !== s));
    else if (seats.length >= 6) alert('⚠️ Maximum 6 seats allowed per booking!');
    else setSeats([...seats, s]);
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 11, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 13, padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 7 }}>
          {['Booking', 'Track Ticket', 'Cancellation'].map((t) => <span key={t} onClick={() => setTopTab(t)} style={{ padding: 6, borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: topTab === t ? '#0F172A' : '#F1F5F9', color: topTab === t ? '#FACC15' : '#111' }}>{t}</span>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 3, marginBottom: 8 }}>
          {[['Bus', '🚌'], ['Car', '🚗'], ['Flight', '✈️'], ['Hotel', '🏨'], ['Train', '🚆']].map(([m, ic]) => (
            <span key={m} onClick={() => { setMode(m); setBusOpen(false); }} style={{ padding: '6px 2px', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === m ? '#0284C7' : '#F8FAFC', color: mode === m ? '#fff' : '#111', border: '1px solid #CBD5E1' }}>{ic} {m}</span>
          ))}
        </div>

        {mode === 'Train' ? (
          <div style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 12, borderRadius: 10, textAlign: 'center' }}>
            <b>🚆 Indian Railways IRCTC E-Ticketing</b>
            <p style={{ margin: '5px 0 0', fontSize: 11, color: '#713F12' }}>IRCTC Authorized B2B Partner License &amp; Govt API Permission in Progress — Launching Very Soon!</p>
          </div>
        ) : (
          <>
            <datalist id="gCities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            <input list="gCities" placeholder={mode === 'Hotel' ? 'Enter City / Area (Type Mu for Mumbai...) *' : 'From City (Type Mu for Mumbai...) *'} value={from} onChange={(e) => setFrom(e.target.value)} style={inp} />
            {mode !== 'Hotel' ? <input list="gCities" placeholder="To City *" value={to} onChange={(e) => setTo(e.target.value)} style={inp} /> : <input placeholder="Check-Out Date & Rooms / Guests *" value={to} onChange={(e) => setTo(e.target.value)} style={inp} />}
            <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />

            {mode === 'Bus' ? (
              <>
                <button type="button" onClick={() => setBusOpen(true)} style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 7 }}>🔍 Search Live Buses (Bitla / Mantis API) →</button>
                {busOpen ? (
                  <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', padding: 8, borderRadius: 9 }}>
                    <b>🚌 Govind Volvo AC Sleeper (2+1) • ₹650/Seat</b><br />
                    <small style={{ color: '#DB2777', fontWeight: 'bold' }}>💗 Pink Seats (L1, L2) Reserved for Ladies • Max 6 Seats</small>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, margin: '7px 0' }}>
                      {['L1💗', 'L2💗', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map((s) => (
                        <span key={s} onClick={() => toggleSeat(s)} style={{ padding: 6, borderRadius: 6, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: seats.includes(s) ? '#16A34A' : s.includes('💗') ? '#FCE7F3' : '#fff', color: seats.includes(s) ? '#fff' : '#111', border: '1px solid #94A3B8' }}>{s}</span>
                      ))}
                    </div>
                    <a href={'https://wa.me' + encodeURIComponent(`🚌 GOVIND BUS (${topTab}):\n${from} → ${to} (${dt})\nSeats: ${seats.join(',')} (₹${seats.length * 650})`)} target="_blank" style={{ display: 'block', padding: 9, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Confirm {seats.length} Seats (₹{seats.length * 650}) →</a>
                  </div>
                ) : null}
              </>
            ) : (
              <a href={'https://wa.me' + encodeURIComponent(`✈️ GOVIND ${mode.toUpperCase()} (${topTab}):\n${from} | ${to} | Date: ${dt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Book {mode} Now (TBO API Desk) →</a>
            )}
          </>
        )}
      </div>
    </section>
  );
}
