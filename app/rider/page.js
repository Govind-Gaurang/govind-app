'use client';

import { useCallback, useEffect, useState } from 'react';
import LiveMap from './LiveMap';
import BottomNav from './BottomNav';
import HomeStep, { PlaceRow } from './HomeStep';
import SearchStep from './SearchStep';
import FarePanel from './FarePanel';
import RideStep from './RideStep';
import SupportSheet from './SupportSheet';
import { apiJson, VEHICLES } from './geo';
import { usePickup, usePlaceSearch, useNearby, useVoice, PICKUP_MSG } from './hooks';
import { loadPlaces, addRecent, toggleFav } from './storage';

const ACTIVE = new Array('SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED');
const EMPTY_QUOTE = { data: null, loading: false, error: '', tooFar: false, km: 0 };
const PARCEL_HREF = process.env.NEXT_PUBLIC_PARCEL_ENABLED === 'true' ? '/rider/parcel' : '';
const H = { 'Content-Type': 'application/json' };
const post = (url, body, ms = 12000) => apiJson(url, { method: 'POST', headers: H, body: JSON.stringify(body) }, ms);
const sheet = { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 20, background: '#fff', borderRadius: '20px 20px 0 0', padding: 14, boxShadow: '0 -6px 20px rgba(15,23,42,.18)', maxHeight: '62dvh', overflowY: 'auto' };
const roundBtn = { width: 40, height: 40, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)', fontSize: 18 };

export default function RiderGovindPage() {
  const { pickup, locate, setManual, reverse } = usePickup();
  const search = usePlaceSearch();
  const nearby = useNearby(pickup.lat, pickup.lon);
  const [tab, setTab] = useState('ride');
  const [step, setStep] = useState('home');
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [pending, setPending] = useState(null);
  const [mapTarget, setMapTarget] = useState('drop');
  const [stopOn, setStopOn] = useState(false);
  const [stopText, setStopText] = useState('');
  const [vehicle, setVehicle] = useState(VEHICLES[0].id);
  const [payMode, setPayMode] = useState('UPI');
  const [quote, setQuote] = useState(EMPTY_QUOTE);
  const [ride, setRide] = useState(null);
  const [tipTotal, setTipTotal] = useState(0);
  const [booking, setBooking] = useState(false);
  const [err, setErr] = useState('');
  const [recents, setRecents] = useState([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [vh, setVh] = useState(700);
  const hasStop = stopOn && stopText.trim().length > 0;

  const voice = useVoice((t) => {
    setStep('search');
    search.setText(t);
  });

  useEffect(() => {
    setRecents(loadPlaces());
    const onResize = () => setVh(window.innerHeight);
    onResize();
    window.addEventListener('resize', onResize);
    apiJson('/api/ride/active').then((d) => {
      if (d?.ride && ACTIVE.includes(d.ride.status)) {
        setRide(d.ride);
        setStep('ride');
      }
    }).catch(() => {});
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
    if (step !== 'fare' || pickup.lat == null || !drop) return;
    const c = new AbortController();
    const t = setTimeout(async () => {
      setQuote((q) => ({ ...q, loading: true, error: '', tooFar: false }));
      try {
        const d = await post('/api/ride/quote', { pickup: { lat: pickup.lat, lon: pickup.lon }, drop, stop: hasStop }, 15000);
        setQuote({ data: d, loading: false, error: '', tooFar: false, km: d.km });
      } catch (e) {
        if (e.aborted) return;
        setQuote({ data: null, loading: false, error: e.message, tooFar: e.status === 422 && !!e.data?.tooFar, km: e.data?.km || 0 });
      }
    }, 300);
    return () => { clearTimeout(t); c.abort(); };
  }, [step, pickup.lat, pickup.lon, drop, hasStop]);
  const chooseDrop = useCallback((p) => {
    const text = p.area ? p.name + ', ' + p.area : p.name;
    setRecents(addRecent({ name: p.name, area: p.area || '', lat: p.lat, lon: p.lon }));
    setDrop({ lat: p.lat, lon: p.lon });
    setDropText(text);
    setPending(null);
    search.reset('');
    setQuote(EMPTY_QUOTE);
    setStep('fare');
  }, [search]);

  const onMapTap = useCallback(async (pt) => {
    if (step !== 'pick') return;
    const { lat, lng: lon } = pt;
    if (mapTarget === 'pickup') {
      await setManual(lat, lon);
      return;
    }
    setPending({ lat, lon, text: 'Finding address…' });
    const text = await reverse(lat, lon);
    setPending((p) => (p && p.lat === lat ? { ...p, text } : p));
  }, [step, mapTarget, setManual, reverse]);

  async function bookNow() {
    const opt = quote.data?.options?.find((o) => o.vehicle === vehicle);
    if (booking || !opt) return;
    setBooking(true);
    setErr('');
    try {
      const d = await post('/api/ride/book', { quoteId: opt.quoteId, payMode, pickupText: pickup.text, dropText, stopText: hasStop ? stopText.trim() : '' }, 20000);
      if (!d?.ride) throw new Error('Booking failed. Please try again.');
      setTipTotal(0);
      setRide(d.ride);
      setStep('ride');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBooking(false);
    }
  }

  async function cancelRide(reason) {
    try {
      const d = await post('/api/ride/cancel', { id: ride.id, reason }, 10000);
      setRide(d?.ride || { ...ride, status: 'CANCELLED' });
      setErr('');
    } catch (e) {
      setErr(e.message);
    }
  }

  async function tip(amount) {
    try {
      const d = await post('/api/ride/tip', { id: ride.id, amount }, 10000);
      if (d?.ride) setRide(d.ride);
      setTipTotal((t) => t + amount);
      setErr('');
    } catch (e) {
      setErr(e.message);
    }
  }

  async function rate(stars) {
    try {
      await post('/api/ride/rate', { id: ride.id, stars }, 10000);
      return true;
    } catch (e) {
      setErr(e.message);
      return false;
    }
  }

  function finish() {
    setRide(null);
    setDrop(null);
    setDropText('');
    setQuote(EMPTY_QUOTE);
    setTipTotal(0);
    setErr('');
    setStep('home');
  }

  const favToggle = (p) => setRecents(toggleFav(p));
  const rp = ride?.pickup && Number.isFinite(ride.pickup.lat) ? { lat: ride.pickup.lat, lng: ride.pickup.lon } : null;
  const rd = ride?.drop && Number.isFinite(ride.drop.lat) ? { lat: ride.drop.lat, lng: ride.drop.lon } : null;
  const mapPickup = step === 'ride' && rp ? rp : pickup.lat != null ? { lat: pickup.lat, lng: pickup.lon } : null;
  const mapDrop = step === 'pick' ? (pending ? { lat: pending.lat, lng: pending.lon } : null) : step === 'ride' && rd ? rd : drop ? { lat: drop.lat, lng: drop.lon } : null;
  const mapDriver = step === 'ride' && ride?.driver && Number.isFinite(ride.driver.lat) ? { lat: ride.driver.lat, lng: ride.driver.lon ?? ride.driver.lng } : null;
  const inset = step === 'fare' ? Math.round(vh * 0.5) : step === 'ride' ? Math.round(vh * 0.42) : step === 'pick' ? 120 : 0;
  const topButtons = (
    <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 10, display: 'flex', gap: 8 }}>
      <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '9px 14px', borderRadius: 999, border: 0, background: '#fff', fontWeight: 800, fontSize: 12, boxShadow: '0 2px 8px rgba(0,0,0,.25)' }}>Support</button>
      <a href="tel:112" style={{ padding: '9px 14px', borderRadius: 999, background: '#DC2626', color: '#fff', fontWeight: 800, fontSize: 12, textDecoration: 'none' }}>SOS 112</a>
    </div>
  );
  const backBtn = (to) => <button type="button" aria-label="Back" onClick={() => setStep(to)} style={{ ...roundBtn, position: 'absolute', top: 10, left: 10, zIndex: 10 }}>←</button>;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', height: '100dvh', position: 'relative', overflow: 'hidden', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      {tab === 'profile' ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          <h1 style={{ fontSize: 20 }}>Profile</h1>
          <h3 style={{ fontSize: 13, color: '#475569' }}>Saved places</h3>
          {recents.filter((r) => r.fav).length === 0 && <p style={{ fontSize: 13, color: '#64748B' }}>No saved places yet. Tap the heart on a place to save it.</p>}
          {recents.filter((r) => r.fav).map((r) => <PlaceRow key={r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav onFav={favToggle} />)}
          <h3 style={{ fontSize: 13, color: '#475569', marginTop: 16 }}>Recent places</h3>
          {recents.map((r) => <PlaceRow key={'r-' + r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav={r.fav} onFav={favToggle} />)}
          <button type="button" onClick={() => setHelpOpen(true)} style={{ marginTop: 18, width: '100%', padding: 13, borderRadius: 12, border: 0, background: '#0F172A', color: '#fff', fontWeight: 700 }}>Contact support</button>
        </div>
      ) : step === 'home' ? (
        <>
          <header style={{ background: '#0F172A', color: '#F8FAFC', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <a href="/" style={{ color: '#FACC15', textDecoration: 'none', fontWeight: 900, fontSize: 16 }}>←</a>
              <div><b style={{ fontSize: 15, color: '#FACC15' }}>RIDER GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#94A3B8' }}>All-India Bike • Auto • Cab</small></div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '7px 11px', borderRadius: 999, border: '1px solid #334155', background: '#1E293B', color: '#fff', fontSize: 11.5, fontWeight: 700 }}>Support</button>
              <a href="tel:112" style={{ padding: '7px 11px', borderRadius: 999, background: '#DC2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>SOS 112</a>
            </div>
          </header>
          <section style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: '#fff', padding: 14 }}>
            <HomeStep pickup={pickup} onLocate={locate} onOpenSearch={() => setStep('search')} onMic={() => voice.startVoice()} voiceOk={voice.voiceOk} recents={recents} nearby={nearby} onPick={chooseDrop} onFav={favToggle} />
          </section>
        </>
      ) : (
        <div style={{ position: 'absolute', inset: 0 }}>
          <LiveMap pickup={mapPickup} drop={mapDrop} driver={mapDriver} routeCoords={step === 'fare' ? quote.data?.coords || [] : []} onMapTap={onMapTap} bottomInset={inset} hint={step === 'pick' ? 'Tap the map to choose your point' : ''} />
          {topButtons}
          {step === 'fare' && backBtn('search')}
          {step === 'pick' && backBtn('search')}

          {step === 'pick' && (
            <div style={sheet}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                {new Array('drop', 'pickup').map((t) => (
                  <button key={t} type="button" onClick={() => setMapTarget(t)} aria-pressed={mapTarget === t} style={{ flex: 1, padding: 9, borderRadius: 10, border: '1.5px solid ' + (mapTarget === t ? '#0F172A' : '#CBD5E1'), background: mapTarget === t ? '#F1F5F9' : '#fff', fontWeight: 700, fontSize: 13 }}>{t === 'drop' ? 'Set drop' : 'Set pickup'}</button>
                ))}
              </div>
              <p style={{ fontSize: 13, margin: '6px 0' }}>{mapTarget === 'pickup' ? (pickup.state === 'ok' ? 'Pickup: ' + pickup.text : PICKUP_MSG[pickup.state]) : pending ? 'Drop: ' + pending.text : 'Tap the map to choose your drop point.'}</p>
              <button type="button" disabled={!pending || pending.text === 'Finding address…'} onClick={() => chooseDrop({ name: pending.text, area: '', lat: pending.lat, lon: pending.lon })} style={{ width: '100%', padding: 14, border: 0, borderRadius: 12, background: '#FACC15', fontWeight: 900, fontSize: 15, opacity: !pending ? 0.5 : 1 }}>Confirm drop</button>
            </div>
          )}

          {step === 'fare' && (
            <div style={sheet}>
              <p style={{ margin: '0 0 10px', fontSize: 13, color: '#475569' }}>{pickup.text || PICKUP_MSG[pickup.state]} → <b style={{ color: '#0F172A' }}>{dropText}</b></p>
              <FarePanel quote={quote} vehicle={vehicle} onVehicle={setVehicle} payMode={payMode} onPayMode={setPayMode} onBook={bookNow} booking={booking} bookError={err} />
            </div>
          )}

          {step === 'ride' && ride && (
            <div style={sheet}>
              <RideStep ride={ride} tipTotal={tipTotal} error={err} onTip={tip} onCancel={cancelRide} onRate={rate} onDone={finish} />
            </div>
          )}
        </div>
      )}

      {step === 'search' && tab === 'ride' && (
        <SearchStep pickup={pickup} onClose={() => setStep('home')} search={search} onPick={chooseDrop} onSelectOnMap={() => { setPending(null); setMapTarget('drop'); setStep('pick'); }}
          showStop={stopOn} onToggleStop={() => setStopOn((v) => !v)} stopText={stopText} onStopText={setStopText} voice={voice} recents={recents} nearby={nearby} onFav={favToggle} />
      )}

      {(tab === 'profile' || step === 'home') && <BottomNav tab={tab} onTab={(t) => { setTab(t); if (t === 'ride' && step !== 'home' && !ride) setStep('home'); }} parcelHref={PARCEL_HREF} />}
      <SupportSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </main>
  );
}
