'use client';
import { useState, useEffect } from 'react';
import CaptainModePanel from '../../components/CaptainModePanel';

const FLEET = [
  ['BIKE', '🏍️', 'Bike', 'FASTEST • 1 min away', 25, 6],
  ['AUTO', '🛺', 'Auto', '3 mins away • Doorstep', 50, 9],
  ['CAB', '🚗', 'Cab Economy', 'AC Mini • 4 mins away', 93, 13],
  ['PREM', '🚘', 'Cab Premium', 'Sedan / SUV • Top Rated', 137, 17]
];

export default function GovindGoRidePage() {
  const [tab, setTab] = useState('RIDER');
  const [sel, setSel] = useState(FLEET[0]);
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [km, setKm] = useState(3);
  const [payMode, setPayMode] = useState('CASH');
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('govind_active_ride') || 'null');
      if (s) setActiveRide(s);
    } catch {}
    detectExactStreet();
  }, []);

  function detectExactStreet() {
    setPickup('Detecting live satellite GPS...');
    if (!navigator.geolocation) return setPickup('Enter your exact Society / Circle / Pincode');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const lat = p.coords.latitude;
        const lon = p.coords.longitude;
        try {
          const url = 'https://bigdatacloud.net' + lat + '&longitude=' + lon + '&localityLanguage=en';
          const d = await (await fetch(url)).json();
          const parts = [d.locality, d.city, d.postcode].filter(Boolean);
          setPickup(parts.length ? parts.join(', ') + ' (' + lat.toFixed(4) + ',' + lon.toFixed(4) + ')' : lat.toFixed(5) + ', ' + lon.toFixed(5));
        } catch {
          setPickup('GPS Pin: ' + lat.toFixed(5) + ', ' + lon.toFixed(5));
        }
      },
      () => setPickup('Allow Chrome Location Permission or type Society/Circle'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  const fare = Math.round(sel[4] + Math.max(0, km - 2) * sel[5]);

  function bookNow() {
    if (!pickup.trim() || !drop.trim()) return alert('Please confirm Pickup & Drop Location first!');
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const b = { id: 'GOV' + Date.now().toString().slice(-5), vehicle: sel[1] + ' ' + sel[2], pickup, drop, km, total: fare, otp, status: 'Captain Assigned • Reaching Exact Pin' };
    setActiveRide(b);
    localStorage.setItem('govind_active_ride', JSON.stringify(b));
  }

  function verifyOtp(code) {
    if (!activeRide || code !== activeRide.otp) return alert('Wrong 4-Digit Ride PIN!');
    const upd = { ...activeRide, status: 'Ride In Progress • Live GPS Active' };
    setActiveRide(upd);
    localStorage.setItem('govind_active_ride', JSON.stringify(upd));
    alert('PIN Verified! Ride Started.');
  }

  const qrUrl = activeRide
    ? 'https://qrserver.com' + encodeURIComponent('upi://pay?pa=8401426326@govind&pn=GovindGo&am=' + activeRide.total + '&cu=INR')
    : '';

  const inp = { width: '100%', padding: 10, marginBottom: 7, borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 12.5, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 20 }}>
      <div style={{ background: '#FACC15', padding: '11px 12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#111', textDecoration: 'none' }}>← Back to Govind</a>
          <span style={{ background: '#111', color: '#FACC15', padding: '4px 10px', borderRadius: 12, fontSize: 10.5, fontWeight: 'bold' }}>{activeRide ? 'Ride PIN: ' + activeRide.otp : '0% Commission • Recharge Pass'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: '#111', color: '#FACC15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 20 }}>G</div>
          <div><b style={{ fontSize: 15 }}>⚡ GOVIND GO</b><br /><small style={{ fontSize: 10.5, color: '#1E293B' }}>Exact Doorstep Pickup • Bike • Auto • Cab • Captain Recharge Pass</small></div>
        </div>
      </div>

      <div style={{ padding: 11 }}>
        {tab === 'CAPTAIN' ? (
          <>
            <button onClick={() => setTab('RIDER')} style={{ marginBottom: 8, padding: '6px 11px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>← Back to Customer Booking</button>
            <CaptainModePanel activeRide={activeRide} onVerifyOtp={verifyOtp} />
          </>
        ) : (
          <>
            <div style={{ background: '#fff', borderRadius: 14, padding: 11, border: '1px solid #E2E8F0', marginBottom: 9 }}>
              <div style={{ display: 'flex', gap: 5, marginBottom: 7 }}>
                <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="Type Society / Circle / Pincode *" style={{ ...inp, marginBottom: 0, flex: 1, background: '#F0FDF4', borderColor: '#86EFAC' }} />
                <button onClick={detectExactStreet} style={{ padding: '0 10px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 10, fontSize: 11, fontWeight: 'bold' }}>📍 Exact GPS</button>
              </div>
              <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="🔴 Where are you going? (Area, Mall, Station...)" style={{ ...inp, border: '1.5px solid #111' }} />
              <div style={{ display: 'flex', gap: 5, overflowX: 'auto' }}>
                {[['Railway Station, Bhavnagar', 3], ['Himalaya Mall, Bhavnagar', 4], ['Airport / Highway, Bhavnagar', 6]].map(([pl, d]) => (
                  <span key={pl} onClick={() => { setDrop(pl); setKm(d); }} style={{ padding: '4px 9px', background: '#F1F5F9', borderRadius: 12, fontSize: 10.5, whiteSpace: 'nowrap', cursor: 'pointer' }}>📍 {pl.split(',')[0]}</span>
                ))}
              </div>
            </div>

            {FLEET.map((f) => (
              <div key={f[0]} onClick={() => setSel(f)} style={{ background: '#fff', borderRadius: 12, padding: '10px 12px', marginBottom: 7, border: sel[0] === f[0] ? '2px solid #111' : '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 24 }}>{f[1]}</span><div><b style={{ fontSize: 13.5 }}>{f[2]}</b><br /><small style={{ color: '#16A34A', fontSize: 10.5, fontWeight: 'bold' }}>{f[3]}</small></div></div>
                <b style={{ fontSize: 15 }}>₹{Math.round(f[4] + Math.max(0, km - 2) * f[5])}</b>
              </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, margin: '8px 0' }}>
              <button onClick={() => setPayMode(payMode === 'CASH' ? 'UPI_QR' : 'CASH')} style={{ padding: 10, background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, fontWeight: 'bold', fontSize: 11.5 }}>{payMode === 'CASH' ? '💵 Cash >' : '📲 Auto ₹' + fare + ' QR >'}</button>
              <button onClick={() => setTab('CAPTAIN')} style={{ padding: 10, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #93C5FD', borderRadius: 10, fontWeight: 'bold', fontSize: 11.5 }}>🛺 Join Captain (Pass)</button>
            </div>

            <button onClick={bookNow} style={{ width: '100%', padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 12, fontWeight: '900', fontSize: 14 }}>⚡ Book {sel[2]} (₹{fare}) →</button>

            <div onClick={() => setTab('CAPTAIN')} style={{ marginTop: 9, background: '#DCFCE7', border: '1.5px solid #16A34A', borderRadius: 10, padding: '8px 10px', textAlign: 'center', cursor: 'pointer' }}>
              <b style={{ fontSize: 11.5, color: '#14532D' }}>🛺 0% Commission! Recharge Pass &amp; Keep 100% Ride Profit — Join Our Govind Go Partner →</b>
            </div>

            {activeRide && (
              <div style={{ marginTop: 10, background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><b>{activeRide.vehicle} • ₹{activeRide.total}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>{activeRide.status}</small><br /><small style={{ fontSize: 10, color: '#475569' }}>Pickup: {activeRide.pickup}</small></div>
                  <img src={qrUrl} alt="Pay QR" style={{ width: 68, height: 68, borderRadius: 8, border: '1px solid #CBD5E1' }} />
                </div>
                <small style={{ display: 'block', marginTop: 5, color: '#1E3A8A', fontSize: 10, fontWeight: 'bold' }}>Scan above QR to pay exact ₹{activeRide.total} directly (No amount typing needed!)</small>
                <button onClick={() => { setActiveRide(null); localStorage.removeItem('govind_active_ride'); }} style={{ marginTop: 6, width: '100%', padding: 7, background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>Complete / Cancel Ride</button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
