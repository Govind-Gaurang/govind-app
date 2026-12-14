'use client';

import { useEffect, useRef, useState } from 'react';
import TravelStopsSearch from '../../components/TravelStopsSearch';

const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const isIso = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const toIndian = (iso) => {
  if (!isIso(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const weekday = (iso) => {
  if (!isIso(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};
const durationText = (min) => (min ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : '');
const TABS = [['FLIGHT', '✈️ Flight'], ['BUS', '🚌 Bus'], ['HOTEL', '🏨 Hotel']];
const box = { border: '1.5px solid #CBD5E1', borderRadius: 12, padding: '14px 12px', fontSize: 16, background: '#fff', position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: '#0F172A' };
const label = { display: 'block', fontSize: 13, color: '#475569', marginBottom: 4 };
const primary = { display: 'block', width: '100%', boxSizing: 'border-box', textAlign: 'center', textDecoration: 'none', padding: '14px 16px', borderRadius: 12, border: 0, background: '#0F172A', color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer' };
const secondary = { ...primary, background: '#FFC400', color: '#0F172A' };

function DateField({ title, value, min, onChange }) {
  const ref = useRef(null);
  return (
    <div>
      <span style={label}>{title}</span>
      <div style={box} onClick={() => { try { ref.current?.showPicker?.(); } catch {} }}>
        <b>{value ? toIndian(value) : 'DD/MM/YYYY'}</b>
        <span style={{ fontSize: 12, color: '#64748B' }}>{weekday(value)}</span>
        <input ref={ref} type="date" value={value} min={min} onChange={(e) => onChange(e.target.value)} aria-label={`${title} (DD/MM/YYYY)`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
      </div>
    </div>
  );
}

function Stepper({ title, value, onChange, max = 9 }) {
  return (
    <div>
      <span style={label}>{title}</span>
      <div style={{ ...box, cursor: 'default' }}>
        <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="Less" style={{ border: 0, background: '#F1F5F9', borderRadius: 8, width: 36, height: 36, fontSize: 20 }}>−</button>
        <b>{value}</b>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="More" style={{ border: 0, background: '#F1F5F9', borderRadius: 8, width: 36, height: 36, fontSize: 20 }}>+</button>
      </div>
    </div>
  );
}

export default function TicketsPage() {
  const [mode, setMode] = useState('FLIGHT');
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [date, setDate] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [pax, setPax] = useState(1);
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [min, setMin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const t = todayIST();
    setMin(t);
    setDate(addDays(t, 1));
    setCheckIn(addDays(t, 1));
    setCheckOut(addDays(t, 2));
  }, []);

  function switchMode(m) {
    setMode(m);
    setFrom(null);
    setTo(null);
    setResult(null);
    setError('');
  }

  function swap() {
    setFrom(to);
    setTo(from);
  }

  async function search() {
    setError('');
    setResult(null);
    let payload;
    if (mode === 'FLIGHT') {
      if (!from?.code || !to?.code) return setError('Choose both airports from the list.');
      payload = { mode, origin: from.code, destination: to.code, date, pax };
    } else if (mode === 'BUS') {
      if (!from?.abhiId || !to?.abhiId) return setError('Choose both places from the list.');
      payload = { mode, from: { city: from.city, id: from.abhiId, state: from.state }, to: { city: to.city, id: to.abhiId, state: to.state }, date };
    } else {
      if (!from) return setError('Choose a city from the list.');
      payload = { mode, city: from.title, checkIn, checkOut, guests, rooms: Math.min(rooms, guests) };
    }
    setBusy(true);
    try {
      const res = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setError(d.error || 'Search failed. Please try again.');
      else setResult(d);
    } catch {
      setError('Network problem. Please try again.');
    }
    setBusy(false);
  }
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 16, fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0F172A' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <a href="/rider" style={{ fontSize: 13, fontWeight: 700, color: '#2563EB', textDecoration: 'none' }}>← Back to Govind</a>
        <span style={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Partner ID 817703</span>
      </div>
      <h1 style={{ fontSize: 24, margin: '6px 0 12px' }}>Travel tickets</h1>

      <div role="tablist" style={{ display: 'flex', gap: 6, background: '#F1F5F9', borderRadius: 14, padding: 4, marginBottom: 14 }}>
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => switchMode(k)} style={{ flex: 1, padding: '10px 4px', border: 0, borderRadius: 10, fontWeight: 800, fontSize: 14, background: mode === k ? '#fff' : 'transparent', boxShadow: mode === k ? '0 1px 4px rgba(15,23,42,.15)' : 'none', color: '#0F172A' }}>{l}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {mode === 'FLIGHT' && (
          <>
            <TravelStopsSearch key="f-from" mode="FLIGHT" label="From (airport)" placeholder="City or airport, e.g. Ahmedabad or AMD" value={from} onChange={setFrom} />
            <div style={{ textAlign: 'center', margin: '-4px 0' }}><button type="button" onClick={swap} aria-label="Swap airports" style={{ border: '1px solid #CBD5E1', background: '#fff', borderRadius: 99, width: 36, height: 36, fontSize: 16 }}>⇅</button></div>
            <TravelStopsSearch key="f-to" mode="FLIGHT" label="To (airport)" placeholder="City or airport, e.g. Mumbai or BOM" value={to} onChange={setTo} />
            <DateField title="Departure date" value={date} min={min} onChange={setDate} />
            <Stepper title="Passengers" value={pax} onChange={setPax} />
          </>
        )}
        {mode === 'BUS' && (
          <>
            <TravelStopsSearch key="b-from" mode="BUS" label="From (city or bus stand)" placeholder="e.g. Bhavnagar" value={from} onChange={setFrom} />
            <div style={{ textAlign: 'center', margin: '-4px 0' }}><button type="button" onClick={swap} aria-label="Swap places" style={{ border: '1px solid #CBD5E1', background: '#fff', borderRadius: 99, width: 36, height: 36, fontSize: 16 }}>⇅</button></div>
            <TravelStopsSearch key="b-to" mode="BUS" label="To (city or bus stand)" placeholder="e.g. Ahmedabad Geeta Mandir" value={to} onChange={setTo} />
            <DateField title="Travel date" value={date} min={min} onChange={setDate} />
          </>
        )}
        {mode === 'HOTEL' && (
          <>
            <TravelStopsSearch key="h-city" mode="HOTEL" label="City" placeholder="e.g. Goa" value={from} onChange={setFrom} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <DateField title="Check-in" value={checkIn} min={min} onChange={(v) => { setCheckIn(v); if (isIso(v) && isIso(checkOut) && checkOut <= v) setCheckOut(addDays(v, 1)); }} />
              <DateField title="Check-out" value={checkOut} min={isIso(checkIn) ? addDays(checkIn, 1) : min} onChange={setCheckOut} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Stepper title="Guests" value={guests} max={12} onChange={(v) => { setGuests(v); if (rooms > v) setRooms(v); }} />
              <Stepper title="Rooms" value={rooms} max={Math.min(5, guests)} onChange={setRooms} />
            </div>
          </>
        )}
        {error && <p role="alert" style={{ color: '#B91C1C', fontSize: 14, margin: 0 }}>{error}</p>}
        <button type="button" onClick={search} disabled={busy} style={{ ...secondary, opacity: busy ? 0.6 : 1 }}>{busy ? 'Searching…' : mode === 'FLIGHT' ? 'Search flights' : mode === 'BUS' ? 'Search buses' : 'Search hotels'}</button>
      </div>

      {result && result.mode === 'FLIGHT' && (
        <section style={{ marginTop: 18 }} aria-live="polite">
          <h2 style={{ fontSize: 17, margin: '0 0 8px' }}>{result.origin} → {result.destination} · {toIndian(result.date)}</h2>
          {result.status === 'ok' && result.offers.map((o, i) => (
            <a key={i} href={o.link} target="_blank" rel="sponsored noopener noreferrer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, marginBottom: 8, textDecoration: 'none', color: '#0F172A' }}>
              <span>
                <b>{o.airline || 'Airline'}</b> {o.flightNumber && <span style={{ color: '#64748B', fontSize: 12 }}>{o.flightNumber}</span>}
                <span style={{ display: 'block', fontSize: 13, color: '#475569' }}>{o.departTime} · {o.transfers === 0 ? 'Non-stop' : `${o.transfers} stop${o.transfers > 1 ? 's' : ''}`}{o.durationMin ? ` · ${durationText(o.durationMin)}` : ''}</span>
              </span>
              <b style={{ fontSize: 18 }}>{o.currency === 'INR' ? '₹' : `${o.currency} `}{o.price.toLocaleString('en-IN')}</b>
            </a>
          ))}
          {result.status === 'none' && (
            <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 12, padding: 14, marginBottom: 10 }}>
              <b>{result.message}</b>
              <p style={{ margin: '6px 0 0', fontSize: 13 }}>{result.detail}</p>
            </div>
          )}
          {result.status === 'unavailable' && <p style={{ fontSize: 14, color: '#92400E' }}>{result.message}</p>}
          {result.status === 'ok' && <p style={{ fontSize: 12, color: '#64748B' }}>{result.message}</p>}
          <a href={result.searchUrl} target="_blank" rel="sponsored noopener noreferrer" style={primary}>Check live airlines on Aviasales</a>
        </section>
      )}

      {result && result.mode === 'BUS' && (
        <section style={{ marginTop: 18, display: 'grid', gap: 10 }} aria-live="polite">
          <h2 style={{ fontSize: 17, margin: 0 }}>{result.from} → {result.to} · {toIndian(result.date)}</h2>
          {result.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="sponsored noopener noreferrer" style={primary}>{l.label}</a>
          ))}
          <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>{result.note}</p>
          <div>
            <span style={label}>Popular bus operators</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {result.operators.map((o) => (
                <a key={o.key} href={o.url} target="_blank" rel="sponsored noopener noreferrer" style={{ padding: '8px 12px', borderRadius: 99, border: '1px solid #CBD5E1', fontSize: 13, fontWeight: 700, textDecoration: 'none', color: '#0F172A', background: '#fff' }}>{o.name}</a>
              ))}
            </div>
          </div>
        </section>
      )}

      {result && result.mode === 'HOTEL' && (
        <section style={{ marginTop: 18, display: 'grid', gap: 10 }} aria-live="polite">
          <h2 style={{ fontSize: 17, margin: 0 }}>{result.city} · {toIndian(result.checkIn)} to {toIndian(result.checkOut)}</h2>
          <p style={{ fontSize: 13, color: '#475569', margin: 0 }}>{result.nights} night{result.nights > 1 ? 's' : ''} · {result.guests} guest{result.guests > 1 ? 's' : ''} · {result.rooms} room{result.rooms > 1 ? 's' : ''} · prices in ₹</p>
          {result.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="sponsored noopener noreferrer" style={primary}>{l.label}</a>
          ))}
          <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>{result.note}</p>
        </section>
      )}

      <div style={{ marginTop: 22, padding: 12, borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 11.5, color: '#475569', lineHeight: 1.55 }}>
        <b style={{ color: '#0F172A', display: 'block', marginBottom: 4 }}>🤝 Govind Co-Partners (Official Travel Network)</b>
        <div><b>✈️ Flights:</b> Aviasales • Air India • Akasa Air • IndiGo • Cleartrip</div>
        <div><b>🚌 Buses:</b> AbhiBus • GSRTC • IntrCity SmartBus • NueGo</div>
        <div><b>🏨 Hotels:</b> MakeMyTrip • Cleartrip Hotels</div>
      </div>

      <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 12 }}>Some links are affiliate links. We may earn a commission at no extra cost to you. Fares are indicative and are confirmed on the partner site.</p>
    </main>
  );
}
