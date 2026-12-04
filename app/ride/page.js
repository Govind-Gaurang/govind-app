'use client';
import { useState, useEffect } from 'react';
import GovindLogo from '../../components/GovindLogo';

const VEHICLES = [
  { id: 'bike', icon: '🏍️', name: 'Bike', tag: 'FASTEST • 1 min away', base: 19, perKm: 6 },
  { id: 'auto', icon: '🛺', name: 'Auto', tag: '3 mins away • Doorstep', base: 39, perKm: 11 },
  { id: 'mini', icon: '🚗', name: 'Cab Economy', tag: 'AC Mini • 4 mins away', base: 79, perKm: 14 },
  { id: 'prem', icon: '🚘', name: 'Cab Premium', tag: 'Sedan / SUV • Top Rated', base: 119, perKm: 18 }
];

export default function GovindGoRidePage() {
  const [pickup, setPickup] = useState('Detecting current GPS location...');
  const [drop, setDrop] = useState('');
  const [km, setKm] = useState(3);
  const [sel, setSel] = useState('bike');
  const [pay, setPay] = useState('Cash');
  const [pin, setPin] = useState('4829');
  const [booked, setBooked] = useState(false);
  const [stars, setStars] = useState(5);

  useEffect(() => {
    let p = localStorage.getItem('govind_ride_pin');
    if (!p) { p = String(Math.floor(1000 + Math.random() * 9000)); localStorage.setItem('govind_ride_pin', p); }
    setPin(p);
    navigator.geolocation?.getCurrentPosition(async (pos) => {
      const d = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
      if (d.display_name) setPickup(d.display_name.split(',').slice(0, 3).join(','));
    }, () => setPickup('Bhavnagar, Gujarat (Tap to edit pickup)'));
  }, []);

  const activeVeh = VEHICLES.find((v) => v.id === sel);
  const fare = activeVeh.base + Math.max(0, km - 2) * activeVeh.perKm;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 35, fontFamily: 'sans-serif' }}>
      <header style={{ background: '#FACC15', padding: 13, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0, fontSize: 11.5 }}>
          <a href="/" style={{ color: '#111', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Govind</a>
          <span style={{ background: '#111', color: '#FACC15', padding: '3px 9px', borderRadius: 12, fontWeight: 'bold' }}>🔐 Permanent Ride PIN: {pin}</span>
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><b style={{ fontSize: 17, color: '#111' }}>⚡ GOVIND GO</b><br /><small style={{ color: '#334155', fontSize: 10, fontWeight: 'bold' }}>1-Second Fast Ride • Bike • Auto • Cab • Only 7% Captain Fee</small></div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 11, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: 10 }}>
          <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="🟢 Pickup from current location" style={{ width: '100%', padding: 9, borderRadius: 9, border: '1px solid #CBD5E1', marginBottom: 6, fontSize: 12, boxSizing: 'border-box', background: '#F0FDF4' }} />
          <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="🔴 Where are you going? (Bus Station, Mall, Railway...)" style={{ width: '100%', padding: 10, borderRadius: 9, border: '2px solid #111', fontSize: 12.5, fontWeight: 'bold', boxSizing: 'border-box' }} />
          <div style={{ display: 'flex', gap: 5, marginTop: 7, overflowX: 'auto', fontSize: 10.5 }}>
            {[['Bus Station', 3], ['Railway Station', 4], ['Himalaya Mall', 2], ['Airport / Highway', 8]].map(([pl, d]) => (
              <span key={pl} onClick={() => { setDrop(pl); setKm(d); }} style={{ padding: '5px 9px', borderRadius: 14, background: '#F1F5F9', border: '1px solid #CBD5E1', whiteSpace: 'nowrap', fontWeight: 'bold' }}>📍 {pl}</span>
            ))}
          </div>
        </div>

        {booked ? (
          <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', borderRadius: 16, padding: 13, fontSize: 12 }}>
            <b style={{ fontSize: 15, color: '#14532D' }}>✅ CAPTAIN ARRIVING IN 1 MIN!</b>
            <p style={{ margin: '6px 0' }}><b>Ride:</b> {activeVeh.icon} {activeVeh.name} • <b>Fare:</b> ₹{fare} ({pay})<br /><b>Permanent Start PIN:</b> <span style={{ background: '#111', color: '#FACC15', padding: '2px 8px', borderRadius: 6, fontWeight: 'bold' }}>{pin}</span></p>
            <p style={{ margin: '6px 0', fontSize: 11 }}>Rate Captain: {[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars(n)} style={{ fontSize: 16, cursor: 'pointer' }}>{n <= stars ? '⭐' : '☆'}</span>)} ({stars}.0)</p>
            <a href={'https://wa.me' + encodeURIComponent(`⚡ GOVIND GO RIDE:\n${activeVeh.name} (₹${fare} - ${pay})\nPIN: ${pin}\nPickup: ${pickup}\nDrop: ${drop}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Share Live Ride &amp; Call Captain →</a>
          </div>
        ) : (
          <>
            {VEHICLES.map((v) => {
              const price = v.base + Math.max(0, km - 2) * v.perKm;
              return (
                <div key={v.id} onClick={() => setSel(v.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: sel === v.id ? '2.5px solid #111' : '1px solid #E2E8F0', borderRadius: 14, padding: '10px 12px', marginBottom: 7 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 26 }}>{v.icon}</span>
                    <div><b style={{ fontSize: 13.5 }}>{v.name}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold', fontSize: 10 }}>{v.tag}</small></div>
                  </div>
                  <b style={{ fontSize: 16 }}>₹{price}</b>
                </div>
              );
            })}
            <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '8px 0' }}>
              <span onClick={() => setPay(pay === 'Cash' ? 'Govind Pay UPI' : 'Cash')} style={{ padding: 9, background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5 }}>💵 {pay} ›</span>
              <a href={'https://wa.me' + encodeURIComponent('🛵 GOVIND GO CAPTAIN JOIN (7% Commission Only):\nI want to attach my Bike / Auto / Cab.')} target="_blank" style={{ padding: 9, background: '#EFF6FF', border: '1px solid #3B82F6', borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#1D4ED8' }}>🛵 Join Captain (7% Fee)</a>
            </p>
            <button onClick={() => (drop.trim() ? setBooked(true) : alert('📍 Enter where you are going first!'))} style={{ width: '100%', padding: 13, background: '#FACC15', color: '#111', border: '2px solid #111', borderRadius: 14, fontWeight: 'bold', fontSize: 14.5 }}>⚡ Book {activeVeh.name} (₹{fare}) →</button>
          </>
        )}
      </section>
    </main>
  );
}
