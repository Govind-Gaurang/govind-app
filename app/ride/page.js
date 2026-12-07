'use client';
import { useState, useEffect } from 'react';
import { FLEET, FleetAndPartnerBanner, GovindMainFooter } from '../../components/RideFleetAndFooter';
import { LaundryPanel, TiffinPanel } from '../../components/LaundryAndTiffinTabs';

const LOCAL_PLACES = [
  { name: 'Bhavnagar Bus Station', area: 'Panwadi, Bhavnagar, Gujarat', km: 3 },
  { name: 'Bhavnagar Terminus (Para Railway)', area: 'Station Road, Bhavnagar, Gujarat', km: 4 },
  { name: 'Himalaya Mall', area: 'Iscon Mega City, Bhavnagar, Gujarat', km: 2 },
  { name: 'Sanskar Mandal', area: 'Sardar Nagar, Bhavnagar, Gujarat', km: 2 },
  { name: 'Gangajaliya Talav', area: 'Motibagh Road, Darbargadh, Bhavnagar', km: 3 },
  { name: 'Top 3 Circle', area: 'Adhewada Road, Bhavnagar, Gujarat', km: 4 },
  { name: 'Vidhyanagar', area: 'Sardar Nagar Road, Bhavnagar, Gujarat', km: 2 },
  { name: 'Rangoli Park Hotel & Resort', area: 'National Highway, Vartej, Gujarat', km: 9 },
  { name: 'Bank of Baroda Main Branch', area: 'Panwadi, Bhavnagar, Gujarat', km: 3 },
  { name: 'Axis Bank - Lokhand Bazar', area: 'Darbargadh, Bhavnagar, Gujarat', km: 3 },
  { name: 'Bhavnagar Airport', area: 'Subhashnagar, Bhavnagar, Gujarat', km: 6 },
  { name: 'Nilambaug Palace', area: 'Nilambaug Circle, Bhavnagar, Gujarat', km: 2 }
];

export default function RideApnaGovindPage() {
  const [bottomTab, setBottomTab] = useState('RIDE');
  const [sel, setSel] = useState(FLEET[0]);
  const [fuelType, setFuelType] = useState('Petrol (5L PESO Safe Can - ₹475)');
  const [pickup, setPickup] = useState('Bhagwati Shopping Centre, Sardar Nagar, Bhavnagar');
  const [drop, setDrop] = useState('');
  const [extraStop, setExtraStop] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [km, setKm] = useState(3);
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('govind_active_ride') || 'null'); if (s) setActiveRide(s); } catch {}
  }, []);

  useEffect(() => {
    const q = drop.trim();
    if (q.length < 2) { setSuggestions([]); return; }
    const localHits = LOCAL_PLACES.filter((p) => `${p.name} ${p.area}`.toLowerCase().includes(q.toLowerCase()));
    setSuggestions(localHits);
    const t = setTimeout(async () => {
      try {
        const res = await fetch('https://openstreetmap.org' + encodeURIComponent(q));
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const liveHits = data.map((d, idx) => ({ name: d.display_name.split(',')[0], area: d.display_name, km: 3 + idx * 2 }));
          setSuggestions([...localHits, ...liveHits].slice(0, 6));
        }
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [drop]);
  function detectExactStreet() {
    setPickup('Detecting live GPS...');
    if (!navigator.geolocation) return setPickup('Sardar Nagar, Bhavnagar 364001');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const d = await (await fetch('https://bigdatacloud.net' + p.coords.latitude + '&longitude=' + p.coords.longitude + '&localityLanguage=en')).json();
          setPickup([d.locality, d.city, d.postcode].filter(Boolean).join(', ') || 'Bhavnagar 364001');
        } catch { setPickup('GPS: ' + p.coords.latitude.toFixed(4) + ', ' + p.coords.longitude.toFixed(4)); }
      },
      () => setPickup('Sardar Nagar, Bhavnagar 364001'),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }

  function startVoiceSearch() {
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) return alert('Voice search not supported on this browser.');
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.onresult = (e) => { if (e.results[0]) setDrop(e.results[0][0].transcript); };
    rec.start();
  }

  function addToPhoneHome() {
    const pinned = JSON.parse(localStorage.getItem('govind_pinned_apps') || '[]');
    if (!pinned.includes('ride_apna_govind')) {
      pinned.push('ride_apna_govind');
      localStorage.setItem('govind_pinned_apps', JSON.stringify(pinned));
    }
    alert('📲 "Ride Apna Govind" pinned for your Phone Home Screen!');
  }

  const isFuelLpg = sel[0] === 'FUEL_LPG';
  const stopExtra = showStop && extraStop.trim() ? 15 : 0;
  const fare = isFuelLpg ? (fuelType.includes('865') ? 865 : 475) : Math.round(sel[4] + Math.max(0, km - 2) * sel[5] + stopExtra);

  function bookNow() {
    const finalDrop = isFuelLpg ? fuelType : drop.trim();
    if (!pickup.trim() || !finalDrop) return alert('Confirm Pickup & Drop Location!');
    const b = { id: 'GOV' + Date.now().toString().slice(-5), vehicle: isFuelLpg ? fuelType : sel[1] + ' ' + sel[2], pickup, drop: finalDrop + (extraStop ? ' (via ' + extraStop + ')' : ''), km, total: fare, otp: String(Math.floor(1000 + Math.random() * 9000)), status: 'Captain Assigned' };
    setActiveRide(b);
    localStorage.setItem('govind_active_ride', JSON.stringify(b));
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
          <div><b style={{ fontSize: 15 }}>⚡ RIDE APNA GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#1E293B' }}>Bike • Petrol/Diesel (Min 5L) • Auto • Laundry • Home Tiffin</small></div>
        </div>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #E2E8F0', marginBottom: 9 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="🟢 Pickup Location *" style={{ ...inp, marginBottom: 0, flex: 1, background: '#F0FDF4', borderColor: '#86EFAC', fontWeight: '600' }} />
            <button onClick={detectExactStreet} style={{ padding: '0 10px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 10, fontSize: 11, fontWeight: 'bold' }}>📍 GPS</button>
          </div>
        </div>

        {bottomTab === 'LAUNDRY' && <LaundryPanel pickup={pickup} />}
        {bottomTab === 'TIFFIN' && <TiffinPanel pickup={pickup} />}

        {bottomTab === 'RIDE' && (
          <>
            {!isFuelLpg ? (
              <div style={{ background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #E2E8F0', marginBottom: 9 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="🔍 Where are you going? (Type 2 letters...)" style={{ ...inp, marginBottom: 0, flex: 1, border: '1.5px solid #111' }} />
                  <button type="button" onClick={startVoiceSearch} style={{ padding: '0 11px', background: '#FACC15', color: '#111', border: '1.5px solid #111', borderRadius: 10, fontWeight: 'bold', fontSize: 11 }}>🎤 बोलें</button>
                </div>

                {suggestions.length > 0 && (
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: 10, marginBottom: 7, overflow: 'hidden', background: '#fff' }}>
                    {suggestions.map((sg, idx) => (
                      <div key={idx} onClick={() => { setDrop(sg.name + ', ' + sg.area); setKm(sg.km); setSuggestions([]); }} style={{ padding: '8px 10px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div><b style={{ fontSize: 12 }}>{sg.name}</b><br /><small style={{ color: '#64748B', fontSize: 10 }}>{sg.area}</small></div>
                        <span style={{ fontSize: 10, fontWeight: 'bold', color: '#16A34A' }}>{sg.km} km</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
                  <button type="button" onClick={() => setShowMap(!showMap)} style={{ flex: 1, padding: 6, background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 20, fontSize: 11, fontWeight: 'bold' }}>📍 {showMap ? 'Hide Map' : 'Select on map'}</button>
                  <button type="button" onClick={() => setShowStop(!showStop)} style={{ flex: 1, padding: 6, background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 20, fontSize: 11, fontWeight: 'bold' }}>➕ {showStop ? 'Remove stop' : 'Add stops'}</button>
                </div>

                {showStop && <input value={extraStop} onChange={(e) => setExtraStop(e.target.value)} placeholder="➕ Enter Extra Stop Location (+₹15)" style={inp} />}

                {showMap && (
                  <iframe title="Live Route Map" src={'https://google.com' + encodeURIComponent(drop || pickup || 'Bhavnagar') + '&output=embed'} style={{ width: '100%', height: 170, border: '1px solid #CBD5E1', borderRadius: 10, marginBottom: 7 }} />
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                  {LOCAL_PLACES.slice(0, 6).map((pl) => (
                    <div key={pl.name} onClick={() => { setDrop(pl.name + ', ' + pl.area); setKm(pl.km); }} style={{ padding: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 9, textAlign: 'center', cursor: 'pointer' }}>
                      <b style={{ fontSize: 10 }}>{pl.name}</b><br />
                      <small style={{ fontSize: 8.5, color: '#64748B' }}>{pl.km} km</small>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} style={inp}>
                <option>Petrol (5L PESO Returnable Can - ₹475)</option>
                <option>Diesel (5L PESO Returnable Can - ₹450)</option>
                <option>Petrol 5L + Buy Jerry Can (₹724)</option>
                <option>LPG Gas Cylinder Doorstep (₹865)</option>
              </select>
            )}

            <FleetAndPartnerBanner sel={sel} setSel={setSel} km={km} />
            <button onClick={bookNow} style={{ marginTop: 9, width: '100%', padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 12, fontWeight: '900', fontSize: 14 }}>⚡ Book {sel[2]} (₹{fare}) →</button>

            {activeRide && (
              <div style={{ marginTop: 10, background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><b>{activeRide.vehicle} • ₹{activeRide.total}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>PIN: {activeRide.otp} • {activeRide.status}</small></div>
                  <img src={qrUrl} alt="Pay QR" style={{ width: 64, height: 64, borderRadius: 8 }} />
                </div>
                <button onClick={() => { setActiveRide(null); localStorage.removeItem('govind_active_ride'); }} style={{ marginTop: 6, width: '100%', padding: 7, background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>Complete / Cancel Ride</button>
              </div>
            )}
          </>
        )}
        <GovindMainFooter onPinHome={addToPhoneHome} />
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: '#111', borderTop: '2px solid #FACC15', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '6px 4px', zIndex: 50 }}>
        {[['RIDE', '⚡ Ride Apna Govind'], ['LAUNDRY', '👕 Laundry'], ['TIFFIN', '🍱 Home Tiffin']].map(([k, lbl]) => (
          <button key={k} onClick={() => setBottomTab(k)} style={{ padding: '7px 3px', borderRadius: 8, border: 'none', background: bottomTab === k ? '#FACC15' : 'transparent', color: bottomTab === k ? '#111' : '#fff', fontWeight: 'bold', fontSize: 10.5 }}>{lbl}</button>
        ))}
      </nav>
    </main>
  );
}
