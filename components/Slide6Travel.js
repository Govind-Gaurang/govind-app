'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

const PLACES = [
  'Kolkata / Calcutta (CCU) - West Bengal', 'Kolhapur (Maharashtra)', 'Kochi (COK) - Kerala', 'Kota (Rajasthan)', 'Kullu Manali (Himachal)', 'Kanpur (UP)', 'Kathmandu (KTM) - Nepal', 'Kuwait (KWI)',
  'Mumbai (BOM) - Maharashtra', 'Mundra (Gujarat)', 'Muzaffarpur (Bihar)', 'Muzaffarnagar (UP)', 'Munich (MUC) - Germany', 'Muscat (MCT) - Oman',
  'Ahmedabad - Geeta Mandir', 'Ahmedabad - Iskcon Cross Road', 'Ahmedabad Airport (AMD)', 'Bhavnagar (Gujarat)', 'Surat (Gujarat)', 'Rajkot (Gujarat)', 'Vadodara (Gujarat)', 'Jamnagar (Gujarat)', 'Junagadh (Gujarat)',
  'Delhi (DEL) - India', 'Bangalore (BLR) - Karnataka', 'Hyderabad (HYD) - Telangana', 'Chennai (MAA) - Tamil Nadu', 'Pune (PNQ) - Maharashtra', 'Jaipur (JAI) - Rajasthan', 'Goa (GOI)',
  'London Heathrow (LHR) - UK', 'Dubai (DXB) - UAE', 'New York (JFK) - USA', 'Singapore (SIN)', 'Toronto (YYZ) - Canada'
];

export default function Slide6Travel() {
  const [topTab, setTopTab] = useState('Booking');
  const [mode, setMode] = useState('Bus');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dt, setDt] = useState('');
  const [dt2, setDt2] = useState('');
  const [rooms, setRooms] = useState('1 Room • 2 Adults');
  const [focus, setFocus] = useState('');
  const [liveList, setLiveList] = useState([]);
  const [seats, setSeats] = useState([]);
  const [step, setStep] = useState('form');
  const [pnr, setPnr] = useState('');

  async function searchPlace(val, field) {
    if (field === 'from') setFrom(val); else setTo(val);
    setFocus(field);
    const q = val.trim().toLowerCase().replace('kalkata', 'kolkata');
    if (q.length < 2) return setLiveList([]);
    const local = PLACES.filter((p) => p.toLowerCase().includes(q));
    setLiveList(local);
    try {
      const res = await (await fetch(`https://komoot.io{encodeURIComponent(q)}&limit=6`)).json();
      const apiNames = (res.features || []).map((f) => [f.properties.name, f.properties.state, f.properties.country].filter(Boolean).join(', '));
      setLiveList([...new Set([...local, ...apiNames])].slice(0, 8));
    } catch {}
  }

  function toggleSeat(s) {
    if (seats.includes(s)) setSeats(seats.filter((x) => x !== s));
    else if (seats.length >= 6) alert('Maximum 6 seats allowed per booking!');
    else setSeats([...seats, s]);
  }

  const fare = mode === 'Bus' ? Math.max(1, seats.length) * 650 : mode === 'Flight' ? 4999 : mode === 'Hotel' ? 1499 : 1999;
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 11, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 7 }}>
          {['Booking', 'Track Ticket', 'Cancellation'].map((t) => <span key={t} onClick={() => { setTopTab(t); setStep('form'); }} style={{ padding: 6, borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: topTab === t ? '#0F172A' : '#F1F5F9', color: topTab === t ? '#FACC15' : '#111' }}>{t}</span>)}
        </div>

        {topTab !== 'Booking' ? (
          <div>
            <b style={{ color: '#0369A1' }}>{topTab === 'Track Ticket' ? '🔍 Track Live PNR / E-Ticket Status' : '❌ Instant Ticket Cancellation & Refund'}</b>
            <input placeholder="Enter Govind PNR / Booking ID *" value={pnr} onChange={(e) => setPnr(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <a href={'https://wa.me' + encodeURIComponent(`✈️ GOVIND ${topTab.toUpperCase()}:\nPNR: ${pnr}`)} target="_blank" style={{ display: 'block', padding: 10, background: topTab === 'Track Ticket' ? '#0284C7' : '#DC2626', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>{topTab} Now →</a>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 3, marginBottom: 8 }}>
              {[['Bus', '🚌'], ['Car', '🚗'], ['Flight', '✈️'], ['Hotel', '🏨'], ['Train', '🚆']].map(([m, ic]) => <span key={m} onClick={() => { setMode(m); setStep('form'); setLiveList([]); }} style={{ padding: '6px 2px', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === m ? '#0284C7' : '#F8FAFC', color: mode === m ? '#fff' : '#111', border: '1px solid #CBD5E1' }}>{ic} {m}</span>)}
            </div>

            {mode === 'Train' ? (
              <div style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                <b>🚆 Indian Railways IRCTC E-Ticketing</b>
                <p style={{ margin: '5px 0 0', fontSize: 11, color: '#713F12' }}>IRCTC Authorized B2B Partner Permission in Progress — Launching Very Soon!</p>
              </div>
            ) : (
              <>
                <input placeholder={mode === 'Hotel' ? 'Enter City / Area (Kolkata, Mumbai, Goa...) *' : 'From City / Boarding / Airport (Kolkata, Mumbai...) *'} value={from} onChange={(e) => searchPlace(e.target.value, 'from')} style={inp} />
                {focus === 'from' && liveList.length > 0 ? <div style={{ background: '#F8FAFC', border: '1px solid #94A3B8', borderRadius: 8, marginBottom: 6, maxHeight: 120, overflowY: 'auto' }}>{liveList.map((p) => <div key={p} onClick={() => { setFrom(p); setLiveList([]); }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11 }}>📍 {p}</div>)}</div> : null}

                {mode !== 'Hotel' ? (
                  <>
                    <input placeholder="To City / Airport (Kolkata, London, Dubai...) *" value={to} onChange={(e) => searchPlace(e.target.value, 'to')} style={inp} />
                    {focus === 'to' && liveList.length > 0 ? <div style={{ background: '#F8FAFC', border: '1px solid #94A3B8', borderRadius: 8, marginBottom: 6, maxHeight: 120, overflowY: 'auto' }}>{liveList.map((p) => <div key={p} onClick={() => { setTo(p); setLiveList([]); }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11 }}>📍 {p}</div>)}</div> : null}
                    <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />
                  </>
                ) : (
                  <>
                    <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}><input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} /><input type="date" value={dt2} onChange={(e) => setDt2(e.target.value)} style={inp} /></p>
                    <select value={rooms} onChange={(e) => setRooms(e.target.value)} style={inp}><option>1 Room • 2 Adults</option><option>1 Room • 2 Adults, 1 Child</option><option>2 Rooms • 4 Adults</option><option>Family Suite • 4+ Guests</option></select>
                  </>
                )}

                {mode === 'Bus' && step === 'seats' ? (
                  <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', padding: 8, borderRadius: 9, marginBottom: 6 }}>
                    <b>🚌 Govind Volvo AC Sleeper (2+1) • ₹650/Seat</b><br />
                    <small style={{ color: '#DB2777', fontWeight: 'bold' }}>💗 Pink Ladies Seats (L1, L2) • Max 6 Seats</small>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, margin: '6px 0' }}>
                      {['L1💗', 'L2💗', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map((s) => <span key={s} onClick={() => toggleSeat(s)} style={{ padding: 6, borderRadius: 6, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: seats.includes(s) ? '#16A34A' : s.includes('💗') ? '#FCE7F3' : '#fff', color: seats.includes(s) ? '#fff' : '#111', border: '1px solid #94A3B8' }}>{s}</span>)}
                    </div>
                  </div>
                ) : null}

                {step === 'pay' ? (
                  <InstantQrPay amount={fare} title={`Govind ${mode} Booking`} onPaid={() => setStep('done')} />
                ) : step === 'done' ? (
                  <a href={'https://wa.me' + encodeURIComponent(`✈️ GOVIND ${mode.toUpperCase()} PAID (₹${fare}):\n${from} → ${to || rooms}\nDate: ${dt} ${dt2}\nSeats: ${seats.join(',')}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🎫 Download E-Ticket on WhatsApp →</a>
                ) : (
                  <button type="button" onClick={() => (mode === 'Bus' && step === 'form' ? setStep('seats') : setStep('pay'))} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>{mode === 'Bus' && step === 'form' ? '🔍 Select Bus & Pink Ladies Seats →' : `⚡ Confirm & Pay ₹${fare} →`}</button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
