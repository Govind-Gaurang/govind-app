'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import LiveMap from './LiveMap';
import { DEFAULT_CENTER, RIDE_STATES, VEHICLES, calculateFare, generateRideOtp, haversineKm } from './fareEngine';

const S = {
  page: { position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', background: '#0f172a', fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' },
  topBar: { position: 'absolute', top: 12, left: 12, right: 12, zIndex: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' },
  pill: { pointerEvents: 'auto', background: '#0f172a', color: '#f8fafc', padding: '8px 14px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, boxShadow: '0 6px 20px rgba(0,0,0,.3)', border: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 6 },
  sosBtn: { pointerEvents: 'auto', background: '#dc2626', color: '#fff', padding: '8px 13px', borderRadius: 999, fontSize: 12, fontWeight: 800, textDecoration: 'none', boxShadow: '0 6px 20px rgba(220,38,38,.45)', border: '1.5px solid #fecaca' },
  sheet: { position: 'relative', zIndex: 650, background: '#ffffff', borderRadius: '20px 20px 0 0', padding: '14px 14px calc(14px + env(safe-area-inset-bottom))', boxShadow: '0 -10px 30px rgba(15,23,42,.22)', maxHeight: '62vh', overflowY: 'auto' },
  input: { width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #cbd5e1', fontSize: 13.5, color: '#0f172a', background: '#f8fafc', outline: 'none' },
  card: (active) => ({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 12, border: `2px solid ${active ? '#2563eb' : '#e2e8f0'}`, background: active ? '#eff6ff' : '#fff', marginBottom: 7, cursor: 'pointer' }),
  primaryBtn: (bg = '#2563eb') => ({ width: '100%', padding: '13px', border: 0, borderRadius: 12, background: bg, color: '#fff', fontSize: 14.5, fontWeight: 800, cursor: 'pointer' })
};

export default function RiderGovindPage() {
  const [pickup, setPickup] = useState(DEFAULT_CENTER);
  const [pickupText, setPickupText] = useState('Detecting live GPS location…');
  const [drop, setDrop] = useState(null);
  const [dropQuery, setDropQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [routeInfo, setRouteInfo] = useState({ coords: [], km: 0, min: 0 });

  const [selectedVehicle, setSelectedVehicle] = useState('bike');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [parcelNote, setParcelNote] = useState('');
  const [showBreakdown, setShowBreakdown] = useState(false);

  const [rideState, setRideState] = useState(RIDE_STATES.IDLE);
  const [activeRide, setActiveRide] = useState(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [helpQ, setHelpQ] = useState('');
  const [helpAns, setHelpAns] = useState('');
  const [helpBusy, setHelpBusy] = useState(false);
  const searchTimer = useRef(null);

  const reverseGeocode = useCallback(async (lat, lng, setter) => {
    try {
      const res = await fetch(`https://openstreetmap.org{lat}&lon=${lng}`);
      const d = await res.json();
      const name = d?.display_name ? d.display_name.split(',').slice(0, 3).join(', ') : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      setter(name);
    } catch {
      setter(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setPickupText('GPS unavailable — Tap map or search');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPickup(pt);
        reverseGeocode(pt.lat, pt.lng, setPickupText);
      },
      () => setPickupText('Location off — Enable GPS or search'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [reverseGeocode]);

  useEffect(() => {
    if (!pickup || !drop) {
      setRouteInfo({ coords: [], km: 0, min: 0 });
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const url = `https://project-osrm.org{pickup.lng},${pickup.lat};${drop.lng},${drop.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const d = await res.json();
        const route = d?.routes?.[0];
        if (!cancelled && route) {
          const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          setRouteInfo({
            coords,
            km: Math.max(0.5, route.distance / 1000),
            min: Math.max(2, Math.round(route.duration / 60))
          });
          return;
        }
      } catch {}
      if (!cancelled) {
        const straight = haversineKm(pickup, drop) * 1.25;
        setRouteInfo({
          coords: [[pickup.lat, pickup.lng], [drop.lat, drop.lng]],
          km: Math.max(0.5, straight),
          min: Math.max(3, Math.round(straight * 2.5))
        });
      }
    })();
    return () => { cancelled = true; };
  }, [pickup, drop]);
  const onDropInput = (val) => {
    setDropQuery(val);
    clearTimeout(searchTimer.current);
    if (val.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://openstreetmap.org{encodeURIComponent(val)}`);
        const list = await res.json();
        setSuggestions(Array.isArray(list) ? list : []);
      } catch {}
    }, 350);
  };

  const selectDestination = (item) => {
    const pt = { lat: Number(item.lat), lng: Number(item.lon) };
    setDrop(pt);
    setDropQuery(item.display_name.split(',').slice(0, 3).join(', '));
    setSuggestions([]);
    setRideState(RIDE_STATES.SELECTING);
  };

  const handleMapTap = (pt) => {
    if (rideState !== RIDE_STATES.IDLE && rideState !== RIDE_STATES.SELECTING) return;
    setDrop(pt);
    setSuggestions([]);
    setRideState(RIDE_STATES.SELECTING);
    reverseGeocode(pt.lat, pt.lng, setDropQuery);
  };

  const vehObj = VEHICLES.find((v) => v.id === selectedVehicle) || VEHICLES[0];
  const fare = calculateFare(vehObj, routeInfo.km, routeInfo.min, 1.0);

  const bookRide = async () => {
    if (!drop) return;
    const ridePayload = {
      id: `RG-${Date.now().toString().slice(-6)}`,
      otp: generateRideOtp(),
      vehicle: vehObj.name,
      vehicleId: vehObj.id,
      pickup,
      pickupAddress: pickupText,
      drop,
      dropAddress: dropQuery,
      distanceKm: fare.distanceKm,
      etaMin: fare.etaMin,
      fare: fare.total,
      partnerEarning: fare.partnerEarning,
      paymentMode,
      parcelNote: selectedVehicle === 'parcel' ? parcelNote : '',
      status: RIDE_STATES.SEARCHING,
      createdAt: Date.now()
    };
    setActiveRide(ridePayload);
    setRideState(RIDE_STATES.SEARCHING);
    try {
      localStorage.setItem('govind_active_ride', JSON.stringify(ridePayload));
      await fetch('/api/ride', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'book', ride: ridePayload })
      });
    } catch {}
  };

  const cancelRide = () => {
    setRideState(RIDE_STATES.SELECTING);
    setActiveRide(null);
    try { localStorage.removeItem('govind_active_ride'); } catch {}
  };

  const askAiSupport = async () => {
    if (!helpQ.trim() || helpBusy) return;
    setHelpBusy(true);
    setHelpAns('');
    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'GENERAL',
          prompt: `You are Rider Govind 24x7 Customer Support in India. Answer concisely in Gujarati/Hindi/English: ${helpQ}`
        })
      });
      const reader = res.body?.getReader();
      if (!reader) throw new Error('Stream unavailable');
      const dec = new TextDecoder();
      let full = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of dec.decode(value, { stream: true }).split(/\r?\n/)) {
          if (!line.startsWith('data:')) continue;
          const p = line.slice(5).trim();
          if (!p || p === '[DONE]') continue;
          try {
            const ev = JSON.parse(p);
            if (ev.text) { full += ev.text; setHelpAns(full); }
          } catch {}
        }
      }
    } catch {
      setHelpAns('Support is temporarily busy. For urgent help, tap SOS 112.');
    } finally {
      setHelpBusy(false);
    }
  };
  return (
    <div style={S.page}>
      <div style={S.topBar}>
        <div style={S.pill}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: '#22c55e' }} />
          <span>Rider Govind</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" onClick={() => setHelpOpen((v) => !v)} style={{ ...S.pill, cursor: 'pointer' }}>Support</button>
          <a href="tel:112" style={S.sosBtn}>SOS 112</a>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <LiveMap pickup={pickup} drop={drop} routeCoords={routeInfo.coords} onMapTap={handleMapTap} />
      </div>

      {helpOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(15,23,42,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }} onClick={() => setHelpOpen(false)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 14, width: '100%', maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <b style={{ fontSize: 14, color: '#0f172a' }}>Rider Govind 24×7 Helpdesk</b>
              <button type="button" onClick={() => setHelpOpen(false)} style={{ border: 0, background: 'none', fontSize: 16, fontWeight: 700 }}>✕</button>
            </div>
            <input style={S.input} placeholder="Ask about fare, parcel, OTP or safety…" value={helpQ} onChange={(e) => setHelpQ(e.target.value)} />
            <button type="button" disabled={helpBusy} onClick={askAiSupport} style={{ ...S.primaryBtn('#0f172a'), marginTop: 8, padding: 10 }}>
              {helpBusy ? 'Connecting…' : 'Ask Support'}
            </button>
            {helpAns && <div style={{ marginTop: 10, fontSize: 12.5, lineHeight: 1.55, color: '#1e293b', background: '#f1f5f9', padding: 10, borderRadius: 10, maxHeight: 180, overflowY: 'auto' }}>{helpAns}</div>}
          </div>
        </div>
      )}

      <div style={S.sheet}>
        {(rideState === RIDE_STATES.IDLE || rideState === RIDE_STATES.SELECTING) && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', marginBottom: 4 }}>● PICKUP: {pickupText}</div>
            <input style={S.input} placeholder="Where to? Search destination anywhere in India…" value={dropQuery} onChange={(e) => onDropInput(e.target.value)} />

            {suggestions.length > 0 && (
              <div style={{ border: '1px solid #cbd5e1', borderRadius: 10, marginTop: 6, overflow: 'hidden' }}>
                {suggestions.map((item, idx) => (
                  <button key={idx} type="button" onClick={() => selectDestination(item)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 11px', border: 0, borderBottom: '1px solid #e2e8f0', background: '#fff', fontSize: 12, color: '#0f172a', cursor: 'pointer' }}>
                    {item.display_name}
                  </button>
                ))}
              </div>
            )}

            {drop && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#475569', marginBottom: 6 }}>
                  <span>Distance: <b>{fare.distanceKm} km</b> • Est. Time: <b>{fare.etaMin} min</b></span>
                  <button type="button" onClick={() => setShowBreakdown((v) => !v)} style={{ border: 0, background: 'none', color: '#2563eb', fontWeight: 700, fontSize: 11 }}>
                    {showBreakdown ? 'Hide Fare Info' : 'Fare Breakdown'}
                  </button>
                </div>

                {showBreakdown && (
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: 9, fontSize: 11, color: '#334155', marginBottom: 8 }}>
                    Base ₹{fare.base} + Distance ₹{fare.distanceCharge} + Time ₹{fare.timeCharge} + GST ₹{fare.gst} = <b>₹{fare.total}</b>
                  </div>
                )}

                {VEHICLES.map((v) => {
                  const vf = calculateFare(v, routeInfo.km, routeInfo.min, 1.0);
                  const active = selectedVehicle === v.id;
                  return (
                    <div key={v.id} style={S.card(active)} onClick={() => setSelectedVehicle(v.id)}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0f172a' }}>{v.name} {v.seats > 0 ? `• ${v.seats} Seat` : ''}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{v.tag} • {vf.etaMin} min</div>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>₹{vf.total}</div>
                    </div>
                  );
                })}

                {selectedVehicle === 'parcel' && (
                  <input style={{ ...S.input, marginBottom: 8 }} placeholder="Receiver name & phone (No prohibited items)" value={parcelNote} onChange={(e) => setParcelNote(e.target.value)} />
                )}

                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                  {['UPI', 'CASH'].map((pm) => (
                    <button key={pm} type="button" onClick={() => setPaymentMode(pm)} style={{ flex: 1, padding: 8, borderRadius: 9, border: `1.5px solid ${paymentMode === pm ? '#16a34a' : '#cbd5e1'}`, background: paymentMode === pm ? '#dcfce7' : '#fff', fontWeight: 700, fontSize: 12, color: '#0f172a' }}>
                      Pay via {pm}
                    </button>
                  ))}
                </div>

                <button type="button" onClick={bookRide} style={S.primaryBtn('#16a34a')}>
                  Book {vehObj.name} • ₹{fare.total} ({paymentMode})
                </button>
              </div>
            )}
          </>
        )}

        {rideState === RIDE_STATES.SEARCHING && activeRide && (
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>Searching nearby {activeRide.vehicle} partners…</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
              Booking ID: <b>{activeRide.id}</b> • Fare: <b>₹{activeRide.fare}</b> ({activeRide.paymentMode})
            </div>
            <div style={{ margin: '12px auto', padding: '10px 16px', background: '#eff6ff', border: '1.5px dashed #2563eb', borderRadius: 12, display: 'inline-block' }}>
              <span style={{ fontSize: 11, color: '#1e40af', display: 'block' }}>Share Start OTP with Partner</span>
              <b style={{ fontSize: 22, letterSpacing: 6, color: '#1e3a8a' }}>{activeRide.otp}</b>
            </div>
            <button type="button" onClick={cancelRide} style={{ ...S.primaryBtn('#ef4444'), marginTop: 6 }}>
              Cancel Request
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
