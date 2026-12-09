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
const JSON_HEADERS = { 'Content-Type': 'application/json' };
const PICKUP_MSG = {
  locating: 'Detecting your location…', denied: 'Location permission denied. Allow it in settings, retry, or pick on the map.',
  error: 'Could not get your location. Retry or pick on the map.', unsupported: 'Location is not supported on this device. Pick on the map.'
};

export default function RiderGovindPage() {
  const [pickup, setPickup] = useState({ lat: null, lon: null, text: '', state: 'locating' });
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
    setPickup((p) => ({ ...p, state: 'locating' }));
    if (!navigator.geolocation) return setPickup({ lat: null, lon: null, text: '', state: 'unsupported' });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setPickup({ lat, lon, text: 'Finding address…', state: 'ok' });
        const text = await reverse(lat, lon);
        setPickup((p) => (p.lat === lat ? { ...p, text } : p));
      },
      (err) => setPickup({ lat: null, lon: null, text: '', state: err.code === 1 ? 'denied' : 'error' }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }, [reverse]);

  useEffect(() => {
    locate();
    setVoiceOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    apiJson('/api/ride/active').then((d) => { if (d?.ride && ACTIVE.includes(d.ride.status)) setRide(d.ride); }).catch(() => {});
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

  async function cancelRide() {
    if (!ride) return;
    try {
      const d = await apiJson('/api/ride/cancel', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ id: ride.id }) }, 10000);
      setRide(d?.ride && ACTIVE.includes(d.ride.status) ? d.ride : null);
    } catch (e) {
      setBookError(e.message);
    }
  }

  const rideActive = ride && ACTIVE.includes(ride.status);

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', position: 'relative' }}>
      <header style={{ background: '#0F172A', color: '#F8FAFC', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><b style={{ fontSize: 16, color: '#FACC15' }}>RIDER GOVIND</b><br /><small style={{ fontSize: 11, color: '#94A3B8' }}>Bike • Auto • Cab (up to 250 km)</small></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '8px 12px', borderRadius: 999, border: '1px solid #334155', background: '#1E293B', color: '#fff', fontSize: 12, fontWeight: 700 }}>Support</button>
          <a href="tel:112" style={{ padding: '8px 12px', borderRadius: 999, background: '#DC2626', color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>SOS 112</a>
        </div>
      </header>

      <div style={{ height: '42dvh', minHeight: 240 }}>
        <LiveMap
          pickup={pickup.lat != null ? { lat: pickup.lat, lng: pickup.lon } : null}
          drop={drop ? { lat: drop.lat, lng: drop.lon } : null}
          routeCoords={quote.data?.coords || []}
          onMapTap={onMapTap}
        />
      </div>

      <section style={{ position: 'relative', marginTop: -18, background: '#fff', borderRadius: '20px 20px 0 0', padding: 14, boxShadow: '0 -6px 20px rgba(15,23,42,.12)', minHeight: '50dvh' }}>
        <div style={{ width: 40, height: 4, borderRadius: 4, background: '#CBD5E1', margin: '0 auto 12px' }} />

        {rideActive ? (
          <div style={{ border: '1.5px solid #16A34A', borderRadius: 14, padding: 14 }}>
            <b style={{ fontSize: 16 }}>{STATUS_TEXT[ride.status] || ride.status}</b>
            <p style={{ margin: '6px 0', fontSize: 13, color: '#475569' }}>{ride.pickupText} → {ride.dropText}</p>
            <p style={{ margin: '6px 0', fontSize: 14 }}>{ride.vehicle} • {inr(ride.fare)} • {ride.payMode}</p>
            {ride.otp && <p style={{ margin: '6px 0', fontWeight: 800, fontSize: 18 }}>Start PIN: {ride.otp}</p>}
            {ride.driver && <p style={{ margin: '6px 0', fontSize: 13 }}>{ride.driver.name} • {ride.driver.vehicleNo}</p>}
            {bookError && <p style={{ color: '#B91C1C', fontSize: 13 }}>{bookError}</p>}
            {ride.status !== 'STARTED' && (
              <button type="button" onClick={cancelRide} style={{ width: '100%', marginTop: 8, padding: 12, border: 0, borderRadius: 12, background: '#FEE2E2', color: '#B91C1C', fontWeight: 700 }}>Cancel ride</button>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 12, padding: '10px 12px', marginBottom: 10 }}>
              <div style={{ flex: 1, fontSize: 14, fontWeight: 600, minWidth: 0 }}>
                <small style={{ color: '#15803D', display: 'block' }}>Pickup</small>
                {pickup.state === 'ok' ? pickup.text : PICKUP_MSG[pickup.state]}
              </div>
              <button type="button" onClick={locate} style={{ padding: '8px 10px', borderRadius: 10, border: 0, background: '#16A34A', color: '#fff', fontWeight: 700, fontSize: 12 }}>GPS</button>
              <button type="button" onClick={() => setMapTarget('pickup')} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #16A34A', background: mapTarget === 'pickup' ? '#DCFCE7' : '#fff', color: '#15803D', fontWeight: 700, fontSize: 12 }}>{mapTarget === 'pickup' ? 'Tap map…' : 'Pick on map'}</button>
            </div>

            <DestinationPanel
              pickup={pickup} dropText={dropText} onDropText={onDropText} suggestions={suggestions} onPickSuggestion={chooseDrop} onQuick={chooseDrop}
              showStop={stopOn} onToggleStop={() => setStopOn((v) => !v)} stopText={stopText} onStopText={setStopText}
              voiceOk={voiceOk} onVoice={startVoice} voiceMsg={voiceMsg}
            />

            {drop && pickup.lat != null && (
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
