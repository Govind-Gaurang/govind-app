'use client';
import { useState } from 'react';
import { INDIA_STATIONS } from './IndiaCitiesData';

const BUSES = [
  { id: 'VOLVO', name: 'Govind Volvo AC Sleeper (2+1)', time: '10:30 PM → 05:45 AM', fare: 650, booked: [2, 5, 8, 11, 14, 19] },
  { id: 'LUX', name: 'Govind Luxury AC Seater', time: '07:15 AM → 02:30 PM', fare: 450, booked: [1, 4, 6, 9, 12, 15, 17, 20] }
];

const CARS = [
  { id: 'SEDAN', name: '🚖 Sedan (Dzire / Aura • 4 Seats + AC)', rate: '₹11/km • Min ₹1,499' },
  { id: 'SUV', name: '🚙 SUV (Ertiga / Carens • 6 Seats + AC)', rate: '₹14/km • Min ₹1,999' },
  { id: 'CRYSTA', name: '🚐 Innova Crysta VIP (7 Seats + AC)', rate: '₹18/km • Min ₹2,699' },
  { id: 'TEMPO', name: '🚌 Tempo Traveller (14–17 Seats)', rate: '₹24/km • Family/Group' }
];

export default function TravelSlide() {
  const [tab, setTab] = useState('book');
  const [mode, setMode] = useState('🚌 Bus');
  const [from, setFrom] = useState('Surat (Gujarat)');
  const [to, setTo] = useState('Bhavnagar (Gujarat)');
  const [dt, setDt] = useState('');
  const [searched, setSearched] = useState(false);
  const [selBus, setSelBus] = useState(null);
  const [seats, setSeats] = useState([]);
  const [pax, setPax] = useState('');
  const [pnr, setPnr] = useState('');

  const fList = from.length >= 2 ? INDIA_STATIONS.filter((c) => c.toLowerCase().includes(from.toLowerCase()) && c !== from).slice(0, 6) : [];
  const tList = to.length >= 2 ? INDIA_STATIONS.filter((c) => c.toLowerCase().includes(to.toLowerCase()) && c !== to).slice(0, 6) : [];
  const inp = { width: '100%', padding: 8, marginBottom: 5, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 8, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 14, display: 'block' }}>✈️ GOVIND TRAVELS &amp; E-TICKET DESK</b>
        <span style={{ fontSize: 10, color: '#CBD5E1' }}>100% Govind Verified • Live Seat Map • Bus, Car, Flight &amp; Hotel</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 8 }}>
        {[['book', '🎫 Booking'], ['pnr', '📍 Track Ticket'], ['cancel', '❌ Cancellation']].map(([k, l]) => (
          <span key={k} onClick={() => { setTab(k); setSelBus(null); }} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#1E3A8A' : '#fff', color: tab === k ? '#FACC15' : '#111', border: '1.5px solid #1E3A8A' }}>{l}</span>
        ))}
      </div>

      {tab === 'book' ? (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 8 }}>
            {['🚌 Bus', '🚖 Car', '✈️ Flight', '🏨 Hotel', '🚆 Train'].map((m) => (
              <span key={m} onClick={() => { setMode(m); setSearched(false); setSelBus(null); }} style={{ padding: '7px 2px', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === m ? '#0284C7' : '#fff', color: mode === m ? '#fff' : '#111', border: '1px solid #0284C7' }}>{m}</span>
            ))}
          </div>

          {mode === '🚆 Train' ? (
            <div style={{ background: '#FEF9C3', border: '2px solid #EAB308', borderRadius: 14, padding: 18, textAlign: 'center' }}>
              <span style={{ background: '#111', color: '#FACC15', padding: '4px 12px', borderRadius: 20, fontSize: 10, fontWeight: 'bold' }}>🚀 COMING SOON</span>
              <h3 style={{ margin: '10px 0 4px', color: '#1E3A8A', fontSize: 16 }}>🚆 GOVIND RAILWAYS E-TICKET</h3>
              <p style={{ margin: 0, fontSize: 11.5, color: '#334155' }}>Authorized Railway Ticket Booking is launching soon on Govind.shop!</p>
            </div>
          ) : (
            <>
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 10, marginBottom: 10, fontSize: 12 }}>
                <input placeholder="From City (Type 2 letters: Mu, Bh, Su) *" value={from} onChange={(e) => { setFrom(e.target.value); setSearched(false); }} style={inp} />
                {fList.map((c) => <div key={c} onClick={() => setFrom(c)} style={{ background: '#FEF9C3', padding: '5px 8px', fontSize: 11, borderBottom: '1px solid #EAB308', fontWeight: 'bold' }}>📍 {c}</div>)}
                <input placeholder="To / Hotel City (Type 2 letters: Mu, Ah, De) *" value={to} onChange={(e) => { setTo(e.target.value); setSearched(false); }} style={{ ...inp, marginTop: 4 }} />
                {tList.map((c) => <div key={c} onClick={() => setTo(c)} style={{ background: '#FEF9C3', padding: '5px 8px', fontSize: 11, borderBottom: '1px solid #EAB308', fontWeight: 'bold' }}>📍 {c}</div>)}
                <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={{ ...inp, marginTop: 4 }} />
                <button onClick={() => { setSearched(true); setSelBus(null); setSeats([]); }} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12.5 }}>🔍 Search {mode} Availability →</button>
              </div>

              {searched && mode === '🚖 Car' ? CARS.map((c) => (
                <div key={c.id} style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 12 }}>
                  <b>{c.name}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>{c.rate} • Verified AC Driver</small>
                  <a href={'https://wa.me' + encodeURIComponent(`🚖 GOVIND CAR BOOKING:\nCar: ${c.name}\nRoute: ${from} → ${to}\nDate: ${dt || 'Today'}`)} target="_blank" style={{ display: 'block', marginTop: 6, padding: 8, background: '#111', color: '#FACC15', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Book This Car Now →</a>
                </div>
              )) : null}

              {searched && mode !== '🚖 Car' && !selBus ? BUSES.map((tr) => (
                <div key={tr.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 11.5 }}>
                  <b style={{ fontSize: 12.5, color: '#1E3A8A' }}>{mode === '🚌 Bus' ? tr.name : `${mode} Express (${from} → ${to})`}</b><br />
                  <small>🕒 {tr.time} • Fare: <b>₹{tr.fare}</b></small>
                  <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '6px 0 0' }}>
                    <span style={{ background: '#DCFCE7', color: '#166534', padding: '3px 7px', borderRadius: 6, fontWeight: 'bold', fontSize: 10.5 }}>🟩 {20 - tr.booked.length} Empty | 🟥 {tr.booked.length} Booked</span>
                    <span onClick={() => { setSelBus(tr); setSeats([]); }} style={{ background: '#111', color: '#FACC15', padding: '6px 9px', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>Select Seat →</span>
                  </p>
                </div>
              )) : null}

              {selBus ? (
                <div style={{ background: '#fff', border: '2px solid #16A34A', borderRadius: 12, padding: 10, fontSize: 12 }}>
                  <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>💺 Select Seats ({selBus.name})</b><span onClick={() => setSelBus(null)} style={{ color: '#DC2626', fontWeight: 'bold' }}>← Back</span></p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, background: '#F8FAFC', padding: 8, borderRadius: 8, marginBottom: 8 }}>
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                      const b = selBus.booked.includes(n), s = seats.includes(n);
                      return <div key={n} onClick={() => !b && setSeats((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]))} style={{ padding: 6, borderRadius: 6, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: b ? '#FEE2E2' : s ? '#2563EB' : '#DCFCE7', color: b ? '#991B1B' : s ? '#fff' : '#166534' }}>{b ? `🟥 S${n}` : s ? `🟦 S${n}` : `🟩 S${n}`}</div>;
                    })}
                  </div>
                  <input placeholder="Passenger Full Name *" value={pax} onChange={(e) => setPax(e.target.value)} style={inp} />
                  {seats.length > 0 ? <a href={'https://wa.me' + encodeURIComponent(`🎫 GOVIND E-TICKET:\n${selBus.name} (${mode})\nRoute: ${from} → ${to}\nDate: ${dt || 'Today'}\nPassenger: ${pax}\nSeats: ${seats.join(', ')}\nTotal: ₹${seats.length * selBus.fare}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Confirm Govind E-Ticket ({seats.length} Seat) →</a> : null}
                </div>
              ) : null}
            </>
          )}
        </div>
      ) : (
        <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 12 }}>
          <b>{tab === 'pnr' ? '📍 Track Govind Ticket Status' : '❌ Ticket Cancellation & Refund'}</b>
          <input placeholder="Enter Govind Ticket ID *" value={pnr} onChange={(e) => setPnr(e.target.value)} style={{ ...inp, marginTop: 8 }} />
          <a href={'https://wa.me' + encodeURIComponent(`Govind ${tab.toUpperCase()} — Ticket ID: ${pnr}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#1E3A8A', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit Request →</a>
        </div>
      )}
    </section>
  );
}
