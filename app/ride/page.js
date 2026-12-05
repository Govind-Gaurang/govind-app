'use client';
import { useState, useEffect } from 'react';
import CaptainModePanel from '../../components/CaptainModePanel';

export default function GovindGoRidePage() {
  const [tab, setTab] = useState('RIDER');
  const [type, setType] = useState('BIKE');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [km, setKm] = useState('4');
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('govind_active_ride') || 'null');
      if (saved) setActiveRide(saved);
    } catch {}
  }, []);

  function detectGps() {
    if (!navigator.geolocation) return setPickup('Bhavnagar Station Road (GPS)');
    navigator.geolocation.getCurrentPosition(
      (p) => setPickup(`GPS (${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)})`),
      () => setPickup('Bhavnagar City Center (Auto-GPS)')
    );
  }

  async function bookRide() {
    const res = await (await fetch('/api/ride', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'book', type, km, pickup, drop })
    })).json();
    if (!res.ok) return alert('⚠️ ' + res.msg);
    setActiveRide(res.booking);
    localStorage.setItem('govind_active_ride', JSON.stringify(res.booking));
  }

  function verifyStartOtp(entered) {
    if (!activeRide || entered !== activeRide.otp) return alert('❌ Wrong 4-Digit Ride OTP!');
    const started = { ...activeRide, status: '🟢 Ride In Progress • Live Tracking Active' };
    setActiveRide(started);
    localStorage.setItem('govind_active_ride', JSON.stringify(started));
    alert('✅ OTP Verified! Ride Started Safely.');
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', padding: 11 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>← Home</a>
        <b style={{ fontSize: 14 }}>⚡ GOVIND GO RIDE</b>
        <span style={{ background: '#FEF9C3', color: '#854D0E', padding: '4px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>0% Comm.</span>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 9 }}>
        <button onClick={() => setTab('RIDER')} style={{ padding: 9, borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: tab === 'RIDER' ? '#2563EB' : '#E2E8F0', color: tab === 'RIDER' ? '#fff' : '#1E293B' }}>👤 Book a Ride</button>
        <button onClick={() => setTab('CAPTAIN')} style={{ padding: 9, borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: tab === 'CAPTAIN' ? '#16A34A' : '#E2E8F0', color: tab === 'CAPTAIN' ? '#fff' : '#1E293B' }}>🛺 Captain Mode</button>
      </div>

      {tab === 'CAPTAIN' ? <CaptainModePanel activeRide={activeRide} onVerifyOtp={verifyStartOtp} /> : (
        <>
          <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 9 }}>
            <div style={{ display: 'flex', gap: 5, marginBottom: 7 }}>
              <input placeholder="Pickup Location *" value={pickup} onChange={(e) => setPickup(e.target.value)} style={{ ...inp, marginBottom: 0, flex: 1 }} />
              <button onClick={detectGps} style={{ padding: '0 10px', background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>📍 GPS</button>
            </div>
            <input placeholder="Where to? (Drop Location) *" value={drop} onChange={(e) => setDrop(e.target.value)} style={inp} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, marginBottom: 7 }}>
              {[['BIKE', '🏍️ Bike ₹19'], ['AUTO', '🛺 Auto ₹29'], ['CAB', '🚗 Cab ₹69'], ['PARCEL', '📦 Parcel ₹25']].map(([k, lbl]) => (
                <button key={k} onClick={() => setType(k)} style={{ padding: '7px 3px', borderRadius: 8, border: type === k ? '2px solid #2563EB' : '1px solid #CBD5E1', background: type === k ? '#EFF6FF' : '#fff', fontSize: 10, fontWeight: 'bold' }}>{lbl}</button>
              ))}
            </div>
            <input type="number" placeholder="Distance in Km (e.g. 4) *" value={km} onChange={(e) => setKm(e.target.value)} style={inp} />
            <button onClick={bookRide} style={{ width: '100%', padding: 11, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Book {type} Ride Now →</button>
          </div>

          {activeRide && (
            <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
              <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}>
                <b>{activeRide.vehicle} ({activeRide.km} Km)</b>
                <span style={{ background: '#111', color: '#FACC15', padding: '3px 8px', borderRadius: 6, fontWeight: 'bold', fontSize: 12 }}>OTP: {activeRide.otp}</span>
              </p>
              <small style={{ display: 'block', color: '#16A34A', fontWeight: 'bold', marginBottom: 5 }}>{activeRide.status} • ETA {activeRide.eta}</small>
              <p style={{ margin: '0 0 6px', fontSize: 11.5 }}>Fare: ₹{activeRide.rideFare} + Fee/GST ₹{activeRide.feeAndGst} = <b>Total ₹{activeRide.total}</b></p>
              <iframe title="Live Route" src={`https://google.com{encodeURIComponent((drop || 'Bhavnagar') + ' Gujarat')}&output=embed`} style={{ width: '100%', height: 140, border: 0, borderRadius: 8, marginBottom: 6 }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <a href={`https://wa.me{encodeURIComponent(`🛵 My Govind Go Live Ride (${activeRide.vehicle}): ${activeRide.pickup} to ${activeRide.drop} | OTP: ${activeRide.otp}`)}`} target="_blank" style={{ padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontSize: 11, fontWeight: 'bold' }}>📲 Share Live Ride</a>
                <button onClick={() => { setActiveRide(null); localStorage.removeItem('govind_active_ride'); }} style={{ padding: 8, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>End / Cancel Ride</button>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
