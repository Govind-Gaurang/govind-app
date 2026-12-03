'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { INDIA_STATIONS } from './IndiaCitiesData';
import SeatPicker from './SeatPicker';
import HotelPanel from './HotelPanel';

const BUSES = [
  { id: 'BITLA-1', src: 'Bitla GDS', name: 'Govind Partner: Royal Volvo AC Sleeper', time: '10:30 PM → 05:45 AM', base: 610, booked:, ladies: [3, 4, 15, 16] },
  { id: 'MANTIS-2', src: 'Mantis GDS', name: 'Govind Partner: Express AC Seater', time: '07:15 AM → 02:30 PM', base: 410, booked:, ladies: [2, 7, 10] }
];

const CARS = [
  { id: 'SEDAN', name: '🚖 Sedan (Dzire / Aura • 4 Seats + AC)', rate: '₹11/km • Min ₹1,499' },
  { id: 'SUV', name: '🚙 SUV (Ertiga / Carens • 6 Seats + AC)', rate: '₹14/km • Min ₹1,999' },
  { id: 'FULLBUS', name: '🚌 Full Luxury Bus Charter (35–50 Seats)', rate: 'Group / Wedding / Tour Booking' }
];

export default function TravelSlide() {
  const [tab, setTab] = useState('book');
  const [mode, setMode] = useState('🚌 Bus');
  const [from, setFrom] = useState('Porbandar (Gujarat)');
  const [to, setTo] = useState('Bhavnagar (Gujarat)');
  const [dt, setDt] = useState('');
  const [searched, setSearched] = useState(false);
  const [selBus, setSelBus] = useState(null);
  const [pnr, setPnr] = useState('');
  const [markup, setMarkup] = useState(40);

  useEffect(() => {
    supabase.from('app_settings').select('travel_markup').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data && data.travel_markup != null) setMarkup(Number(data.travel_markup));
    });
  }, []);

  const fList = from.length >= 2 ? INDIA_STATIONS.filter((c) => c.toLowerCase().includes(from.toLowerCase()) && c !== from).slice(0, 6) : [];
  const tList = to.length >= 2 ? INDIA_STATIONS.filter((c) => c.toLowerCase().includes(to.toLowerCase()) && c !== to).slice(0, 6) : [];
  const inp = { width: '100%', padding: 8, marginBottom: 5, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 8, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 14, display: 'block' }}>✈️ GOVIND TRAVELS &amp; E-TICKET DESK</b>
        <span style={{ fontSize: 10, color: '#CBD5E1' }}>Universal GDS (Bitla • Mantis • TBO) • <a href="/admin" style={{ color: '#FACC15' }}>Admin API Setup →</a></span>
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
              <p style={{ margin: 0, fontSize: 11.5 }}>Authorized Railway Ticket Booking is launching soon on Govind.shop!</p>
            </div>
          ) : mode === '🏨 Hotel' ? (
            <HotelPanel markup={markup} />
          ) : (
            <>
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 10, marginBottom: 10, fontSize: 12 }}>
                <input placeholder="From City (Type 2 letters: Mu, Bh, Su) *" value={from} onChange={(e) => { setFrom(e.target.value); setSearched(false); }} style={inp} />
                {fList.map((c) => <div key={c} onClick={() => setFrom(c)} style={{ background: '#FEF9C3', padding: '5px 8px', fontSize: 11, borderBottom: '1px solid #EAB308', fontWeight: 'bold' }}>📍 {c}</div>)}
                <input placeholder="To City (Type 2 letters: Mu, Ah, De) *" value={to} onChange={(e) => { setTo(e.target.value); setSearched(false); }} style={{ ...inp, marginTop: 4 }} />
                {tList.map((c) => <div key={c} onClick={() => setTo(c)} style={{ background: '#FEF9C3', padding: '5px 8px', fontSize: 11, borderBottom: '1px solid #EAB308', fontWeight: 'bold' }}>📍 {c}</div>)}
                <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={{ ...inp, marginTop: 4 }} />
                <button onClick={() => { setSearched(true); setSelBus(null); }} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12.5 }}>🔍 Search {mode} Availability →</button>
              </div>
              {searched && mode === '🚖 Car' ? CARS.map((c) => (
                <div key={c.id} style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 12 }}>
                  <b>{c.name}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>{c.rate}</small>
                  <a href={'https://wa.me' + encodeURIComponent(`🚖 GOVIND CHARTER:\n${c.name}\n${from} → ${to}\nDate: ${dt || 'Today'}`)} target="_blank" style={{ display: 'block', marginTop: 6, padding: 8, background: '#111', color: '#FACC15', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Book Now →</a>
                </div>
              )) : null}
              {searched && mode !== '🚖 Car' && !selBus ? BUSES.map((tr) => {
                const finalFare = tr.base + markup;
                return (
                  <div key={tr.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 11.5 }}>
                    <b style={{ fontSize: 12.5, color: '#1E3A8A' }}>{mode === '🚌 Bus' ? tr.name : `${mode} Express (${from} → ${to})`}</b><br />
                    <small>🕒 {tr.time} • Fare: <b>₹{finalFare}/Seat</b></small>
                    <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '6px 0 0' }}>
                      <span style={{ background: '#DCFCE7', color: '#166534', padding: '3px 7px', borderRadius: 6, fontWeight: 'bold', fontSize: 10 }}>🟩 {20 - tr.booked.length} Empty | 🩷 {tr.ladies.length} Ladies</span>
                      <span onClick={() => setSelBus({ ...tr, fare: finalFare })} style={{ background: '#111', color: '#FACC15', padding: '6px 9px', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>Select Seat →</span>
                    </p>
                  </div>
                );
              }) : null}
              {selBus ? <SeatPicker bus={selBus} from={from} to={to} dt={dt} onBack={() => setSelBus(null)} /> : null}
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
