'use client';
import { useState, useEffect } from 'react';
import { FLEET, FleetAndPartnerBanner, GovindMainFooter } from '../../components/RideFleetAndFooter';
import { LaundryPanel, TiffinPanel } from '../../components/LaundryAndTiffinTabs';

const QUICK_INDIA = [
  { name: 'Bhavnagar Bus Station', area: 'Panwadi, Bhavnagar, Gujarat', lat: 21.7719, lon: 72.1519 },
  { name: 'Himalaya Mall', area: 'Iscon Mega City, Bhavnagar, Gujarat', lat: 21.7512, lon: 72.1416 },
  { name: 'Gita Mandir Bus Stand', area: 'Ahmedabad, Gujarat, India', lat: 23.0125, lon: 72.5912 },
  { name: 'Kalupur Railway Station', area: 'Ahmedabad, Gujarat, India', lat: 23.0268, lon: 72.6011 },
  { name: 'Surat Railway Station', area: 'Surat, Gujarat, India', lat: 21.2049, lon: 72.8411 },
  { name: 'Rajkot Trikon Baug', area: 'Rajkot, Gujarat, India', lat: 22.2973, lon: 70.7995 }
];

function calcRoadKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.max(2, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.18));
}

export default function RideApnaGovindPage() {
  const [bottomTab, setBottomTab] = useState('RIDE');
  const [sel, setSel] = useState(FLEET[0]);
  const [fuelType, setFuelType] = useState('Petrol (5L PESO Returnable Can - ₹475)');
  const [pickup, setPickup] = useState('Bhagwati Shopping Centre, Sardar Nagar, Bhavnagar');
  const [pickCoord, setPickCoord] = useState({ lat: 21.7565, lon: 72.1445 });
  const [drop, setDrop] = useState('');
  const [extraStop, setExtraStop] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [km, setKm] = useState(3);
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('govind_active_ride') || 'null'); if (s) setActiveRide(s); } catch {}
  }, []);

  useEffect(() => {
    const raw = drop.trim();
    if (raw.length < 2) { setSuggestions([]); return; }
    const cleaned = raw.replace(/ahe[mn]dabad|ahmdabad|amdavad/gi, 'Ahmedabad').replace(/bhavanagar/gi, 'Bhavnagar');
    const firstWord = cleaned.split(/\s+/)[0];
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        let res = await fetch('https://komoot.io' + encodeURIComponent(cleaned) + '&limit=6&lat=' + pickCoord.lat + '&lon=' + pickCoord.lon);
        let data = await res.json();
        let list = (data && Array.isArray(data.features)) ? data.features : [];
        if (list.length === 0 && firstWord.length >= 2) {
          res = await fetch('https://komoot.io' + encodeURIComponent(firstWord) + '&limit=6&lat=' + pickCoord.lat + '&lon=' + pickCoord.lon);
          data = await res.json();
          list = (data && Array.isArray(data.features)) ? data.features : [];
        }
        const liveHits = list.map((f) => {
          const pr = f.properties || {};
          const [lon, lat] = f.geometry.coordinates;
          const title = pr.name || pr.street || pr.locality || pr.city || cleaned;
          const sub = [pr.street, pr.locality, pr.district, pr.city, pr.state, pr.postcode].filter(Boolean).join(', ');
          return { name: title, area: sub || 'India', lat, lon, km: calcRoadKm(pickCoord.lat, pickCoord.lon, lat, lon) };
        });
        setSuggestions(liveHits.slice(0, 7));
      } catch {}
      setSearching(false);
    }, 220);
    return () => clearTimeout(t);
  }, [drop, pickCoord]);
  function detectExactStreet() {
    setPickup('Detecting All-India Live GPS...');
    if (!navigator.geolocation) return setPickup('Sardar Nagar, Bhavnagar 364001');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const { latitude, longitude } = p.coords;
        setPickCoord({ lat: latitude, lon: longitude });
        try {
          const d = await (await fetch('https://bigdatacloud.net' + latitude + '&longitude=' + longitude + '&localityLanguage=en')).json();
          setPickup([d.locality, d.city, d.principalSubdivision, d.postcode].filter(Boolean).join(', ') || 'Live GPS Active');
        } catch { setPickup('GPS: ' + latitude.toFixed(4) + ', ' + longitude.toFixed(4)); }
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
  const tooFar = !isFuelLpg && km > 250;
  const isIntercity = km >= 50 && km <= 250;
  const stopExtra = showStop && extraStop.trim() ? 15 : 0;
  const fare = isFuelLpg ? (fuelType.includes('865') ? 865 : 475) : (isIntercity ? Math.round(km * (sel[0] === 'BIKE' ? 4.1 : 9.5) + stopExtra) : Math.round(sel[4] + Math.max(0, km - 2) * sel[5] + stopExtra));

  function bookNow() {
    if (tooFar) return;
    const finalDrop = isFuelLpg ? fuelType : drop.trim();
    if (!pickup.trim() || !finalDrop) return alert('Confirm Pickup & Drop Location!');
    const vTitle = isFuelLpg ? fuelType : (sel[1] + ' ' + sel[2] + (isIntercity ? ' - Intercity' : ''));
    const b = { id: 'GOV' + Date.now().toString().slice(-5), vehicle: vTitle, pickup, drop: finalDrop + (extraStop ? ' (via ' + extraStop + ')' : ''), km, total: fare, otp: String(Math.floor(1000 + Math.random() * 9000)), status: 'Captain Assigned' };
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
          <div><b style={{ fontSize: 15 }}>⚡ RIDE APNA GOVIND (ALL-INDIA)</b><br /><small style={{ fontSize: 10.5, color: '#1E293B' }}>Local &amp; Intercity (Up to 250 km) • Petrol/Diesel (5L) • Auto</small></div>
        </div>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #E2E8F0', marginBottom: 9 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="🟢 Pickup Location (Any City in India) *" style={{ ...inp, marginBottom: 0, flex: 1, background: '#F0FDF4', borderColor: '#86EFAC', fontWeight: '600' }} />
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
                  <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="🔍 Where are you going? (Any Society, Area, City...)" style={{ ...inp, marginBottom: 0, flex: 1, border: '1.5px solid #111' }} />
                  <button type="button" onClick={startVoiceSearch} style={{ padding: '0 11px', background: '#FACC15', color: '#111', border: '1.5px solid #111', borderRadius: 10, fontWeight: 'bold', fontSize: 11 }}>🎤 बोलें</button>
                </div>

                {searching && <div style={{ fontSize: 10.5, color: '#2563EB', marginBottom: 5 }}>🔍 Searching All-India locations...</div>}

                {suggestions.length > 0 && (
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: 10, marginBottom: 7, overflow: 'hidden', background: '#fff' }}>
                    {suggestions.map((sg, idx) => (
                      <div key={idx} onClick={() => { setDrop(sg.name + ', ' + sg.area); setKm(sg.km); setSuggestions([]); setShowMap(true); }} style={{ padding: '8px 10px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ flex: 1, paddingRight: 6 }}><b style={{ fontSize: 12 }}>{sg.name}</b><br /><small style={{ color: '#64748B', fontSize: 10 }}>{sg.area}</small></div>
                        <span style={{ fontSize: 10.5, fontWeight: 'bold', color: sg.km > 250 ? '#DC2626' : '#16A34A', whiteSpace: 'nowrap' }}>{sg.km} km</span>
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
                  <iframe title="Live Route Map" src={'https://google.com' + encodeURIComponent(pickup) + '&daddr=' + encodeURIComponent(drop || pickup) + '&output=embed'} style={{ width: '100%', height: 185, border: '1px solid #CBD5E1', borderRadius: 10, marginBottom: 7 }} />
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                  {QUICK_INDIA.map((pl) => {
                    const dKm = calcRoadKm(pickCoord.lat, pickCoord.lon, pl.lat, pl.lon);
                    return (
                      <div key={pl.name} onClick={() => { setDrop(pl.name + ', ' + pl.area); setKm(dKm); setShowMap(true); }} style={{ padding: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 9, textAlign: 'center', cursor: 'pointer' }}>
                        <b style={{ fontSize: 10 }}>{pl.name}</b><br />
                        <small style={{ fontSize: 8.5, color: '#16A34A', fontWeight: 'bold' }}>{dKm} km</small>
                      </div>
                    );
                  })}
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

            {tooFar ? (
              <div style={{ background: '#FEF2F2', border: '2px solid #DC2626', borderRadius: 12, padding: 12, textAlign: 'center', marginTop: 8 }}>
                <b style={{ color: '#991B1B', fontSize: 13 }}>⚠️ Distance is {km} km (Max Bike/Auto Limit: 250 km)</b>
                <p style={{ fontSize: 11.5, color: '#475569', margin: '5px 0 9px' }}>For long-distance intercity / outstation travel, book Flight or Bus directly:</p>
                <a href="/tickets" style={{ display: 'block', padding: 11, background: '#0F172A', color: '#FACC15', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12.5 }}>✈️ Book Flight / 🚌 Book Bus (BOOK APNA GOVIND) →</a>
              </div>
            ) : (
              <>
                <FleetAndPartnerBanner sel={sel} setSel={setSel} km={km} />
                <button onClick={bookNow} style={{ marginTop: 9, width: '100%', padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 12, fontWeight: '900', fontSize: 14 }}>⚡ Book {sel[2]}{isIntercity ? ' - Intercity' : ''} ({km} km • ₹{fare}) →</button>
              </>
            )}

            {activeRide && (
              <div style={{ marginTop: 10, background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><b>{activeRide.vehicle} • ₹{activeRide.total}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>{activeRide.km} km • PIN: {activeRide.otp} • {activeRide.status}</small></div>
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
