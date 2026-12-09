'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import LiveMap from './LiveMap';
import DestinationPanel from './DestinationPanel';
import FarePanel from './FarePanel';
import SupportSheet from './SupportSheet';
import { apiJson, VEHICLES, inr } from './geo';

const ACTIVE = new Array('SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED');
const STATUS_TEXT = {
  SEARCHING: 'Finding a nearby driver…', ACCEPTED: 'Driver accepted your ride', ARRIVING: 'Driver is on the way',
  ARRIVED: 'Driver has arrived', STARTED: 'Trip in progress', COMPLETED: 'Trip completed',
  CANCELLED: 'Ride cancelled', NO_DRIVER_FOUND: 'No driver found nearby'
};
const CANCEL_REASONS = new Array(
  'Driver is taking too long',
  'Driver asked me to cancel',
  'Changed my travel plan',
  'Booked by mistake'
);
const BASE_PREVIEW = new Array(
  { id: 'BIKE', label: 'Bike Taxi', tag: 'Fastest • 1 Seat', price: 18 },
  { id: 'AUTO', label: 'Auto Rickshaw', tag: 'Doorstep • 3 Seats', price: 39 },
  { id: 'CAB', label: 'Mini / Prime Cab', tag: 'AC • 4 Seats', price: 99 }
);
const DEFAULT_PICKUP = { lat: 21.7565, lon: 72.1445, text: 'Sardar Nagar, Bhavnagar (Tap GPS for live)', state: 'ok' };
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function RiderGovindPage() {
  const [pickup, setPickup] = useState(DEFAULT_PICKUP);
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [vehicle, setVehicle] = useState(VEHICLES[0].id);
  const [payMode, setPayMode] = useState('UPI');
  const [stopOn, setStopOn] = useState(false);
  const [stopText, setStopText] = useState('');
  const [quote, setQuote] = useState({ data: null, loading: false, error: '', tooFar: false, km: 0 });
  const [ride, setRide] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [rating, setRating] = useState(5);
  const [mapTarget, setMapTarget] = useState('drop');
  const [voiceOk, setVoiceOk] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const searchTimer = useRef(null);
  const searchCtrl = useRef(null);
  const hasStop = stopOn && stopText.trim().length > 0;

  const reverse = useCallback(async (lat, lon) => {
    try {
      const d = await apiJson('/api/geo/reverse?lat=' + lat + '&lon=' + lon, {}, 8000);
      return d.name || 'Pinned location (' + lat.toFixed(4) + ', ' + lon.toFixed(4) + ')';
    } catch {
      return 'Pinned location (' + lat.toFixed(4) + ', ' + lon.toFixed(4) + ')';
    }
  }, []);

  const locate = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setPickup({ lat, lon, text: 'Finding live address…', state: 'ok' });
        const text = await reverse(lat, lon);
        setPickup((p) => (p.lat === lat ? { ...p, text } : p));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }, [reverse]);

  useEffect(() => {
    locate();
    setVoiceOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    apiJson('/api/ride/active').then((d) => { if (d?.ride) setRide(d.ride); }).catch(() => {});
  }, [locate]);

  useEffect(() => {
    if (!ride || !ACTIVE.includes(ride.status)) return;
    const t = setInterval(async () => {
      try {
        const d = await apiJson('/api/ride/status?id=' + encodeURIComponent(ride.id), {}, 8000);
        if (d?.ride) setRide(d.ride);
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [ride?.id, ride?.status]);

  useEffect(() => {
    if (pickup.lat == null || !drop) return setQuote({ data: null, loading: false, error: '', tooFar: false, km: 0 });
    const c = new AbortController();
    const t = setTimeout(async () => {
      setQuote((q) => ({ ...q, loading: true, error: '', tooFar: false }));
      try {
        const d = await apiJson('/api/ride/quote', {
          method: 'POST', headers: JSON_HEADERS, signal: c.signal,
          body: JSON.stringify({ pickup: { lat: pickup.lat, lon: pickup.lon }, drop, stop: hasStop })
        }, 15000);
        setQuote({ data: d, loading: false, error: '', tooFar: false, km: d.km });
      } catch (e) {
        if (e.aborted) return;
        setQuote({ data: null, loading: false, error: e.message, tooFar: e.status === 422 && !!e.data?.tooFar, km: e.data?.km || 0 });
      }
    }, 400);
    return () => { clearTimeout(t); c.abort(); };
  }, [pickup.lat, pickup.lon, drop, hasStop]);
  function onDropText(val) {
    setDropText(val);
    setDrop(null);
    clearTimeout(searchTimer.current);
    searchCtrl.current?.abort();
    if (val.trim().length < 3) return setSuggestions([]);
    searchTimer.current = setTimeout(async () => {
      const c = new AbortController();
      searchCtrl.current = c;
      try {
        const d = await apiJson('/api/places?q=' + encodeURIComponent(val.trim()), { signal: c.signal }, 8000);
        setSuggestions(Array.isArray(d.results) ? d.results.slice(0, 6) : []);
      } catch (e) {
        if (!e.aborted) setSuggestions([]);
      }
    }, 400);
  }

  function chooseDrop(p) {
    setDrop({ lat: p.lat, lon: p.lon });
    setDropText(p.area ? p.name + ', ' + p.area : p.name);
    setSuggestions([]);
  }

  async function onMapTap(pt) {
    const { lat, lng: lon } = pt;
    if (mapTarget === 'pickup') {
      setPickup({ lat, lon, text: 'Finding address…', state: 'ok' });
      setMapTarget('drop');
      const text = await reverse(lat, lon);
      setPickup((p) => (p.lat === lat ? { ...p, text } : p));
    } else {
      setDrop({ lat, lon });
      setDropText('Finding address…');
      setSuggestions([]);
      const text = await reverse(lat, lon);
      setDropText((t) => (t === 'Finding address…' ? text : t));
    }
  }

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = navigator.language || 'en-IN';
    rec.onstart = () => setVoiceMsg('Listening…');
    rec.onresult = (e) => { const t = e.results?.[0]?.[0]?.transcript; if (t) onDropText(t); };
    rec.onerror = (e) => setVoiceMsg(e.error === 'not-allowed' ? 'Microphone permission denied.' : 'Voice search failed. Please type.');
    rec.onend = () => setVoiceMsg((m) => (m === 'Listening…' ? '' : m));
    try { rec.start(); } catch {}
  }

  async function bookNow() {
    const opt = quote.data?.options?.find((o) => o.vehicle === vehicle);
    if (booking || !opt) return;
    setBooking(true);
    setBookError('');
    try {
      const d = await apiJson('/api/ride/book', {
        method: 'POST', headers: JSON_HEADERS,
        body: JSON.stringify({ quoteId: opt.quoteId, payMode, pickupText: pickup.text, dropText, stopText: hasStop ? stopText.trim() : '' })
      }, 20000);
      if (!d?.ride) throw new Error('Booking failed. Please try again.');
      setRide(d.ride);
    } catch (e) {
      setBookError(e.message);
    } finally {
      setBooking(false);
    }
  }

  async function addTip(amount) {
    if (!ride) return;
    try {
      const d = await apiJson('/api/ride/tip', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ id: ride.id, amount }) }, 8000);
      if (d?.ride) setRide(d.ride);
    } catch (e) {
      setBookError(e.message);
    }
  }

  async function confirmCancel() {
    if (!ride) return;
    try {
      await apiJson('/api/ride/cancel', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ id: ride.id, reason: cancelReason }) }, 10000);
      setRide(null);
      setCancelOpen(false);
    } catch (e) {
      setBookError(e.message);
    }
  }

  const rideActive = ride && ACTIVE.includes(ride.status);
  const rideDone = ride && ride.status === 'COMPLETED';
  const driverUpi = ride?.driver?.upiId || '';
  const qrUrl = driverUpi
    ? 'https://qrserver.com' + encodeURIComponent('upi://pay?pa=' + driverUpi + '&pn=' + (ride.driver?.name || 'RiderGovind') + '&am=' + ride.fare + '&cu=INR')
    : '';
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', position: 'relative' }}>
      <header style={{ background: '#0F172A', color: '#F8FAFC', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <a href="/" style={{ color: '#FACC15', textDecoration: 'none', fontWeight: 900, fontSize: 16 }}>←</a>
          <div><b style={{ fontSize: 15, color: '#FACC15' }}>RIDER GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#94A3B8' }}>Bike ₹18 • Auto ₹39 • Cab ₹99</small></div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '7px 11px', borderRadius: 999, border: '1px solid #334155', background: '#1E293B', color: '#fff', fontSize: 11.5, fontWeight: 700 }}>Support</button>
          <a href="tel:112" style={{ padding: '7px 11px', borderRadius: 999, background: '#DC2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>SOS 112</a>
        </div>
      </header>

      <div style={{ height: '40dvh', minHeight: 230 }}>
        <LiveMap pickup={{ lat: pickup.lat, lng: pickup.lon }} drop={drop ? { lat: drop.lat, lng: drop.lon } : null} routeCoords={quote.data?.coords || []} onMapTap={onMapTap} />
      </div>

      <section style={{ position: 'relative', marginTop: -16, background: '#fff', borderRadius: '20px 20px 0 0', padding: 14, boxShadow: '0 -6px 20px rgba(15,23,42,.12)', minHeight: '52dvh' }}>
        <div style={{ width: 40, height: 4, borderRadius: 4, background: '#CBD5E1', margin: '0 auto 12px' }} />

        {rideDone ? (
          <div style={{ border: '2px solid #16A34A', borderRadius: 16, padding: 16, textAlign: 'center', background: '#F0FDF4' }}>
            <b style={{ fontSize: 18, color: '#15803D' }}>Trip Completed • {inr(ride.fare)}</b>
            <p style={{ fontSize: 13, color: '#475569', margin: '6px 0 12px' }}>Rate your Rider Partner</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setRating(s)} style={{ fontSize: 24, border: 0, background: 'none', color: s <= rating ? '#F59E0B' : '#CBD5E1' }}>★</button>
              ))}
            </div>
            <button type="button" onClick={() => { setRide(null); setDrop(null); setDropText(''); }} style={{ width: '100%', padding: 14, borderRadius: 12, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 15 }}>Done • Book Another Ride</button>
          </div>
        ) : rideActive ? (
          <div style={{ border: '1.5px solid #16A34A', borderRadius: 14, padding: 14 }}>
            <b style={{ fontSize: 16 }}>{STATUS_TEXT[ride.status] || ride.status}</b>
            <p style={{ margin: '6px 0', fontSize: 13, color: '#475569' }}>{ride.pickupText} → {ride.dropText}</p>
            <p style={{ margin: '6px 0', fontSize: 14 }}>{ride.vehicle} • <b>{inr(ride.fare)}</b> ({ride.payMode}){ride.tip ? ' • Tip +₹' + ride.tip : ''}</p>
            {ride.otp && <p style={{ margin: '6px 0', fontWeight: 800, fontSize: 18, color: '#1E3A8A' }}>Start PIN: {ride.otp}</p>}

            {ride.status === 'SEARCHING' && (
              <div style={{ background: '#FEFCE8', border: '1px solid #FDE047', borderRadius: 12, padding: 10, marginTop: 8 }}>
                <small style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>Need faster pickup? Add extra tip:</small>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[10, 20, 30].map((amt) => (
                    <button key={amt} type="button" onClick={() => addTip(amt)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1px solid #CA8A04', background: '#FACC15', fontWeight: 800, fontSize: 12.5 }}>+₹{amt}</button>
                  ))}
                </div>
              </div>
            )}

            {ride.driver && (
              <div style={{ marginTop: 10, padding: 10, background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0' }}>
                <b style={{ fontSize: 14 }}>{ride.driver.name} • {ride.driver.vehicleNo}</b>
                {ride.payMode === 'UPI' && (
                  driverUpi ? (
                    <div style={{ marginTop: 8, textAlign: 'center' }}>
                      <img src={qrUrl} alt="Driver UPI QR" style={{ width: 140, height: 140, borderRadius: 10, border: '1px solid #CBD5E1' }} />
                      <small style={{ display: 'block', color: '#15803D', fontWeight: 700, marginTop: 4 }}>Scan to pay {inr(ride.fare)} directly to Partner</small>
                    </div>
                  ) : (
                    <p style={{ fontSize: 12, color: '#B45309', marginTop: 6 }}>Partner has not added UPI ID yet — please pay {inr(ride.fare)} in Cash or ask partner to add UPI ID.</p>
                  )
                )}
              </div>
            )}

            {bookError && <p style={{ color: '#B91C1C', fontSize: 13 }}>{bookError}</p>}

            {ride.status !== 'STARTED' && !cancelOpen && (
              <button type="button" onClick={() => setCancelOpen(true)} style={{ width: '100%', marginTop: 10, padding: 12, border: 0, borderRadius: 12, background: '#FEE2E2', color: '#B91C1C', fontWeight: 700 }}>Cancel ride</button>
            )}

            {cancelOpen && (
              <div style={{ marginTop: 10, padding: 10, background: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
                <b style={{ fontSize: 13, color: '#991B1B' }}>Select cancellation reason:</b>
                <select value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} style={{ width: '100%', padding: 9, marginTop: 6, borderRadius: 8, border: '1px solid #FCA5A5', fontSize: 13 }}>
                  {CANCEL_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button type="button" onClick={() => setCancelOpen(false)} style={{ flex: 1, padding: 9, borderRadius: 8, border: '1px solid #CBD5E1', background: '#fff', fontWeight: 700, fontSize: 12 }}>Keep Ride</button>
                  <button type="button" onClick={confirmCancel} style={{ flex: 1, padding: 9, borderRadius: 8, border: 0, background: '#DC2626', color: '#fff', fontWeight: 700, fontSize: 12 }}>Confirm Cancel</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 12, padding: '10px 12px', marginBottom: 10 }}>
              <div style={{ flex: 1, fontSize: 13.5, fontWeight: 600, minWidth: 0 }}>
                <small style={{ color: '#15803D', display: 'block' }}>Pickup</small>
                {pickup.text}
              </div>
              <button type="button" onClick={locate} style={{ padding: '8px 10px', borderRadius: 10, border: 0, background: '#16A34A', color: '#fff', fontWeight: 700, fontSize: 12 }}>GPS</button>
              <button type="button" onClick={() => setMapTarget('pickup')} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #16A34A', background: mapTarget === 'pickup' ? '#DCFCE7' : '#fff', color: '#15803D', fontWeight: 700, fontSize: 12 }}>{mapTarget === 'pickup' ? 'Tap map…' : 'Pick on map'}</button>
            </div>

            <DestinationPanel
              pickup={pickup} dropText={dropText} onDropText={onDropText} suggestions={suggestions} onPickSuggestion={chooseDrop} onQuick={chooseDrop}
              showStop={stopOn} onToggleStop={() => setStopOn((v) => !v)} stopText={stopText} onStopText={setStopText}
              voiceOk={voiceOk} onVoice={startVoice} voiceMsg={voiceMsg}
            />

            {!drop && (
              <div style={{ marginTop: 12, display: 'grid', gap: 7 }}>
                <small style={{ fontWeight: 700, color: '#64748B' }}>Available Rides (First 2 km Base Fare)</small>
                {BASE_PREVIEW.map((v) => (
                  <div key={v.id} onClick={() => setVehicle(v.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 12, border: '1.5px solid ' + (vehicle === v.id ? '#0F172A' : '#E2E8F0'), background: vehicle === v.id ? '#F8FAFC' : '#fff' }}>
                    <div><b style={{ fontSize: 14 }}>{v.label}</b><br /><small style={{ color: '#64748B' }}>{v.tag}</small></div>
                    <b style={{ fontSize: 15 }}>₹{v.price}+</b>
                  </div>
                ))}
              </div>
            )}

            {drop && (
              <div style={{ marginTop: 14 }}>
                <FarePanel quote={quote} vehicle={vehicle} onVehicle={setVehicle} payMode={payMode} onPayMode={setPayMode} onBook={bookNow} booking={booking} bookError={bookError} />
              </div>
            )}
          </>
        )}
      </section>

      <SupportSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </main>
  );
}
