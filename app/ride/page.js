'use client';
import { useState, useEffect } from 'react';
import CaptainModePanel from '../../components/CaptainModePanel';
import { FLEET, FleetAndPartnerBanner, GovindMainFooter } from '../../components/RideFleetAndFooter';
import { LaundryPanel, TiffinPanel } from '../../components/LaundryAndTiffinTabs';

export default function RideApnaGovindPage() {
  const [bottomTab, setBottomTab] = useState('RIDE');
  const [captainView, setCaptainView] = useState(false);
  const [sel, setSel] = useState(FLEET[0]);
  const [fuelType, setFuelType] = useState('Petrol (2L Safe Can - ₹225)');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [km, setKm] = useState(3);
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('govind_active_ride') || 'null'); if (s) setActiveRide(s); } catch {}
    detectExactStreet();
  }, []);

  function detectExactStreet() {
    setPickup('Detecting live location...');
    if (!navigator.geolocation) return setPickup('Rammantra Circle, Bhavnagar 364002');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const d = await (await fetch('https://bigdatacloud.net' + p.coords.latitude + '&longitude=' + p.coords.longitude + '&localityLanguage=en')).json();
          setPickup([d.locality, d.city, d.postcode].filter(Boolean).join(', ') || 'Bhavnagar 364002');
        } catch { setPickup('GPS: ' + p.coords.latitude.toFixed(4) + ', ' + p.coords.longitude.toFixed(4)); }
      },
      async () => {
        try { const ip = await (await fetch('https://ipapi.co')).json(); setPickup((ip.city || 'Bhavnagar') + ' ' + (ip.postal || '364002')); }
        catch { setPickup('Rammantra Circle, Bhavnagar 364002'); }
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }

  function addToPhoneHome() {
    const pinned = JSON.parse(localStorage.getItem('govind_pinned_apps') || '[]');
    if (!pinned.includes('ride_apna_govind')) {
      pinned.push('ride_apna_govind');
      localStorage.setItem('govind_pinned_apps', JSON.stringify(pinned));
    }
    alert('📲 "Ride Apna Govind" pinned for your Phone Home Screen!\nTap Chrome Menu (⋮) → "Add to Home screen" to launch it as an independent app.');
  }

  const isFuelLpg = sel[0] === 'FUEL_LPG';
  const fare = isFuelLpg ? (fuelType.includes('865') ? 865 : 225) : Math.round(sel[4] + Math.max(0, km - 2) * sel[5]);

  async function bookNow() {
    const finalDrop = isFuelLpg ? fuelType : drop.trim();
    if (!pickup.trim() || !finalDrop) return alert('Confirm Pickup & Drop Location!');
    const res = await (await fetch('/api/ride', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'book', type: sel[0], km, pickup, drop: finalDrop })
    })).json();
    const b = res.booking || { id: 'GOV' + Date.now().toString().slice(-5), vehicle: isFuelLpg ? fuelType : sel[1] + ' ' + sel[2], pickup, drop: finalDrop, km, total: fare, otp: String(Math.floor(1000 + Math.random() * 9000)), status: 'Captain Assigned' };
    b.total = fare;
    b.vehicle = isFuelLpg ? fuelType : sel[1] + ' ' + sel[2];
    setActiveRide(b);
    localStorage.setItem('govind_active_ride', JSON.stringify(b));
  }

  function verifyOtp(code) {
    if (!activeRide || code !== activeRide.otp) return alert('Wrong 4-Digit Ride PIN!');
    const upd = { ...activeRide, status: 'In Progress • Live GPS Active' };
    setActiveRide(upd); localStorage.setItem('govind_active_ride', JSON.stringify(upd));
  }

  const qrUrl = activeRide ? 'https://qrserver.com' + encodeURIComponent('upi://pay?pa=8401426326@govind&pn=RideApnaGovind&am=' + activeRide.total + '&cu=INR') : '';
  const inp = { width: '100%', padding: 10, marginBottom: 7, borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 12.5, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 72 }}>
      <div style={{ background: '#FACC15', padding: '11px 12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#111', textDecoration: 'none' }}>← Back to Govind</a>
          <button onClick={addToPhoneHome} style={{ background: '#111', color: '#FACC15', padding: '4px 10px', borderRadius: 12, fontSize: 10.5, fontWeight: 'bold', border: 'none' }}>➕ Add to Home Screen</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: '#111', color: '#FACC15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 20 }}>G</div>
          <div><b style={{ fontSize: 15 }}>⚡ RIDE APNA GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#1E293B' }}>Bike • Petrol/Diesel/LPG • Auto • Laundry • Ghar-Nu Tiffin</small></div>
        </div>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #E2E8F0', marginBottom: 9 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="Society / Circle / Pincode *" style={{ ...inp, marginBottom: 0, flex: 1, background: '#F0FDF4', borderColor: '#86EFAC' }} />
            <button onClick={detectExactStreet} style={{ padding: '0 10px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 10, fontSize: 11, fontWeight: 'bold' }}>📍 GPS</button>
          </div>
        </div>

        {bottomTab === 'LAUNDRY' && <LaundryPanel pickup={pickup} />}
        {bottomTab === 'TIFFIN' && <TiffinPanel pickup={pickup} />}

        {bottomTab === 'RIDE' && (captainView ? (
          <><button onClick={() => setCaptainView(false)} style={{ marginBottom: 8, padding: '6px 11px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>← Back to Booking</button><CaptainModePanel activeRide={activeRide} onVerifyOtp={verifyOtp} /></>
        ) : (
          <>
            {!isFuelLpg ? (
              <div style={{ background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #E2E8F0', marginBottom: 9 }}>
                <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="🔴 Where are you going? (Area, Mall, Station...)" style={{ ...inp, border: '1.5px solid #111' }} />
                <div style={{ display: 'flex', gap: 5, overflowX: 'auto' }}>
                  {[['Railway Station, Bhavnagar', 3], ['Himalaya Mall, Bhavnagar', 4], ['Airport / Highway, Bhavnagar', 6]].map(([pl, d]) => (
                    <span key={pl} onClick={() => { setDrop(pl); setKm(d); }} style={{ padding: '4px 9px', background: '#F1F5F9', borderRadius: 12, fontSize: 10.5, whiteSpace: 'nowrap', cursor: 'pointer' }}>📍 {pl.split(',')[0]}</span>
                  ))}
                </div>
              </div>
            ) : (
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} style={inp}>
                <option>Petrol (2L Emergency Safe Can - ₹225)</option>
                <option>Diesel (2L Emergency Safe Can - ₹225)</option>
                <option>LPG Gas Cylinder Doorstep (₹865)</option>
              </select>
            )}

            <FleetAndPartnerBanner sel={sel} setSel={setSel} km={km} onOpenCaptain={() => setCaptainView(true)} />
            <button onClick={bookNow} style={{ marginTop: 9, width: '100%', padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 12, fontWeight: '900', fontSize: 14 }}>⚡ Book {sel[2]} (₹{fare}) →</button>

            {activeRide && (
              <div style={{ marginTop: 10, background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><b>{activeRide.vehicle} • ₹{activeRide.total}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>PIN: {activeRide.otp} • {activeRide.status}</small></div>
                  <img src={qrUrl} alt="Pay QR" style={{ width: 64, height: 64, borderRadius: 8 }} />
                </div>
                <button onClick={() => { setActiveRide(null); localStorage.removeItem('govind_active_ride'); }} style={{ marginTop: 6, width: '100%', padding: 7, background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>Complete / Cancel Order</button>
              </div>
            )}
          </>
        ))}
        <GovindMainFooter onPinHome={addToPhoneHome} />
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: '#111', borderTop: '2px solid #FACC15', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '6px 4px', zIndex: 50 }}>
        {[['RIDE', '⚡ Ride Apna Govind'], ['LAUNDRY', '👕 Laundry'], ['TIFFIN', '🍱 Ghar-Nu Tiffin']].map(([k, lbl]) => (
          <button key={k} onClick={() => { setBottomTab(k); setCaptainView(false); }} style={{ padding: '7px 3px', borderRadius: 8, border: 'none', background: bottomTab === k ? '#FACC15' : 'transparent', color: bottomTab === k ? '#111' : '#fff', fontWeight: 'bold', fontSize: 10.5 }}>{lbl}</button>
        ))}
      </nav>
    </main>
  );
}
