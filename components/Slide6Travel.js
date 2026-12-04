'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';
import { FullBusApp, FullHotelApp } from './TravelModals';

const PLACES = ['Kolkata / Calcutta (CCU) - West Bengal', 'Mumbai (BOM) - Maharashtra', 'Mundra (Gujarat)', 'Muzaffarpur (Bihar)', 'Munich (MUC) - Germany', 'Muscat (MCT) - Oman', 'Ahmedabad (AMD) - Gujarat', 'Bhavnagar (Gujarat)', 'Surat (Gujarat)', 'Rajkot (Gujarat)', 'Delhi (DEL) - India', 'London Heathrow (LHR) - UK', 'Dubai (DXB) - UAE', 'New York (JFK) - USA', 'Singapore (SIN)'];

export default function Slide6Travel() {
  const [app, setApp] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dt, setDt] = useState('');
  const [focus, setFocus] = useState('');
  const [list, setList] = useState([]);
  const [paid, setPaid] = useState(false);

  async function searchPlace(val, field) {
    if (field === 'from') setFrom(val); else setTo(val);
    setFocus(field);
    const q = val.trim().toLowerCase().replace('kalkata', 'kolkata');
    if (q.length < 2) return setList([]);
    const local = PLACES.filter((p) => p.toLowerCase().includes(q));
    setList(local);
    try {
      const res = await (await fetch(`https://komoot.io{encodeURIComponent(q)}&limit=5`)).json();
      const apiNames = (res.features || []).map((f) => [f.properties.name, f.properties.state, f.properties.country].filter(Boolean).join(', '));
      setList([...new Set([...local, ...apiNames])].slice(0, 7));
    } catch {}
  }

  if (app === 'Bus') return <FullBusApp onBack={() => setApp('')} />;
  if (app === 'Hotel') return <FullHotelApp onBack={() => setApp('')} />;

  if (app === 'Flight' || app === 'Car') {
    const fare = app === 'Flight' ? 4999 : 1999;
    const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };
    return (
      <div style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#F8FAFC', zIndex: 130, overflowY: 'auto', fontFamily: 'sans-serif' }}>
        <header style={{ background: '#0284C7', color: '#fff', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span onClick={() => { setApp(''); setPaid(false); }} style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, fontWeight: 'bold' }}>← Back</span>
          <b>{app === 'Flight' ? '✈️ GOVIND FLIGHTS' : '🚗 GOVIND OUTSTATION CABS'}</b>
          <span style={{ fontSize: 10 }}>API Ready</span>
        </header>
        <div style={{ padding: 11, fontSize: 12 }}>
          <input placeholder="From City / Airport (Kolkata, Mumbai, London...) *" value={from} onChange={(e) => searchPlace(e.target.value, 'from')} style={inp} />
          {focus === 'from' && list.length > 0 ? <div style={{ background: '#fff', border: '1px solid #94A3B8', borderRadius: 8, marginBottom: 6 }}>{list.map((p) => <div key={p} onClick={() => { setFrom(p); setList([]); }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11 }}>📍 {p}</div>)}</div> : null}
          <input placeholder="To City / Airport (Kolkata, London, Dubai...) *" value={to} onChange={(e) => searchPlace(e.target.value, 'to')} style={inp} />
          {focus === 'to' && list.length > 0 ? <div style={{ background: '#fff', border: '1px solid #94A3B8', borderRadius: 8, marginBottom: 6 }}>{list.map((p) => <div key={p} onClick={() => { setTo(p); setList([]); }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11 }}>📍 {p}</div>)}</div> : null}
          <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />
          {!paid ? <InstantQrPay amount={fare} title={`Govind ${app} Booking`} onPaid={() => setPaid(true)} /> : <a href={'https://wa.me' + encodeURIComponent(`GOVIND ${app.toUpperCase()} PAID: ${from} → ${to} (${dt})`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🎫 Download {app} Ticket →</a>}
        </div>
      </div>
    );
  }

  return (
    <section style={{ padding: 11, fontSize: 12 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 11, borderRadius: 13, textAlign: 'center', marginBottom: 9, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 14.5 }}>✈️ GOVIND TRAVELS &amp; STAY DESK</b><br />
        <small style={{ color: '#CBD5E1', fontSize: 10 }}>Tap any service to open its full-screen booking app</small>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
        {[['Bus', '🚌', 'RedBus System', 'Pink Seats • Max 6 • Cancel', '#DC2626'], ['Hotel', '🏨', 'OYO Hotel System', 'Check-In/Out • Rooms • Cancel', '#111827'], ['Flight', '✈️', 'Domestic & Global', 'Kolkata • Mumbai • London', '#0284C7'], ['Car', '🚗', 'Outstation Cabs', 'One-Way • Round-Trip • SUV', '#16A34A']].map(([k, ic, title, sub, bg]) => (
          <div key={k} onClick={() => setApp(k)} style={{ background: bg, color: '#fff', padding: 13, borderRadius: 13, textAlign: 'center', border: '1.5px solid #FACC15' }}>
            <span style={{ fontSize: 26, display: 'block' }}>{ic}</span>
            <b style={{ fontSize: 13, color: '#FEF08A', display: 'block', marginTop: 3 }}>{title}</b>
            <small style={{ fontSize: 9.5, color: '#E2E8F0' }}>{sub}</small>
          </div>
        ))}
      </div>
      <div style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', padding: 10, borderRadius: 11, textAlign: 'center' }}>
        <b style={{ color: '#713F12' }}>🚆 Indian Railways IRCTC E-Ticketing</b><br />
        <small style={{ color: '#854D0E', fontSize: 10 }}>IRCTC Authorized B2B Partner Permission in Progress — Launching Very Soon!</small>
      </div>
    </section>
  );
}
