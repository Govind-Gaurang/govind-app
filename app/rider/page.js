'use client';

import { useCallback, useEffect, useState } from 'react';
import LiveMap from './LiveMap';
import BottomNav from './BottomNav';
import HomeStep, { PlaceRow } from './HomeStep';
import SearchStep from './SearchStep';
import FarePanel from './FarePanel';
import RideStep from './RideStep';
import LogisticsStep from './LogisticsStep';
import SupportSheet from './SupportSheet';
import { apiJson, VEHICLES } from './geo';
import { usePickup, usePlaceSearch, useNearby, useVoice, PICKUP_MSG } from './hooks';
import { loadPlaces, addRecent, toggleFav } from './storage';

const ACTIVE = ['SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED'];
const EMPTY_QUOTE = { data: null, loading: false, error: '', tooFar: false, zoneBlocked: false, zone: null, km: 0 };
const H = { 'Content-Type': 'application/json' };
const post = (url, body, ms = 12000) => apiJson(url, { method: 'POST', headers: H, body: JSON.stringify(body) }, ms);
const roundBtn = { width: 36, height: 36, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.2)', fontSize: 16 };

export default function RiderGovindPage() {
  const { pickup, locate, setManual } = usePickup();
  const search = usePlaceSearch(pickup.lat, pickup.lon);
  const nearby = useNearby(pickup.lat, pickup.lon);
  const [tab, setTab] = useState('ride');
  const [step, setStep] = useState('home');
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [stopOn, setStopOn] = useState(false);
  const [stopText, setStopText] = useState('');
  const [vehicle, setVehicle] = useState(VEHICLES[0].id);
  const [quote, setQuote] = useState(EMPTY_QUOTE);
  const [ride, setRide] = useState(null);
  const [onlineFleet, setOnlineFleet] = useState([]);
  const [tipTotal, setTipTotal] = useState(0);
  const [booking, setBooking] = useState(false);
  const [err, setErr] = useState('');
  const [recents, setRecents] = useState([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [vh, setVh] = useState(700);
  const [isDesktop, setIsDesktop] = useState(false);
  const hasStop = stopOn && stopText.trim().length > 0;

  const voice = useVoice((t) => {
    setStep('search');
    search.setText(t);
  });

  useEffect(() => {
    setRecents(loadPlaces());
    const onResize = () => {
      setVh(window.innerHeight);
      setIsDesktop(window.innerWidth >= 768);
    };
    onResize();
    window.addEventListener('resize', onResize);

    // Auto-fill bridge: links from the Govind construction app open the truck tab directly.
    try {
      const sp = new URLSearchParams(window.location.search);
      const wanted = String(sp.get('tab') || '').toLowerCase();
      const hasTruckParams = ['ton', 'tons', 'vehicle', 'cargo', 'load', 'item'].some((k) => sp.get(k));
      if (wanted === 'truck' || hasTruckParams) setTab('truck');
      else if (wanted === 'parcel') setTab('parcel');
    } catch (e) {}

    apiJson('/api/ride/active').then((d) => {
      if (d?.ride && ACTIVE.includes(d.ride.status)) {
        setRide(d.ride);
        setTab('ride');
        setStep('ride');
      }
    }).catch(() => {});
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    if (step !== 'fare' || pickup.lat == null) return;
    let off = false;
    const poll = () => {
      apiJson('/api/ride/drivers?lat=' + pickup.lat + '&lon=' + pickup.lon, {}, 6000)
        .then((d) => { if (!off && Array.isArray(d?.drivers)) setOnlineFleet(d.drivers); })
        .catch(() => {});
    };
    poll();
    const t = setInterval(poll, 8000);
    return () => { off = true; clearInterval(t); };
  }, [step, pickup.lat, pickup.lon]);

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
      setQuote((q) => ({ ...q, loading: true, error: '', tooFar: false, zoneBlocked: false, zone: null }));
      try {
        const d = await post('/api/ride/quote', { pickup: { lat: pickup.lat, lon: pickup.lon, text: pickup.text }, drop, stop: hasStop }, 15000);
        setQuote({ data: d, loading: false, error: '', tooFar: false, zoneBlocked: false, zone: null, km: d.km });
      } catch (e) {
        if (e.aborted) return;
        setQuote({
          data: null,
          loading: false,
          error: e.data?.zoneBlocked ? '' : e.message,
          tooFar: e.status === 422 && !!e.data?.tooFar,
          zoneBlocked: e.status === 422 && !!e.data?.zoneBlocked,
          zone: e.data?.zone || null,
          km: e.data?.km || 0
        });
      }
    }, 300);
    return () => { clearTimeout(t); c.abort(); };
  }, [step, pickup.lat, pickup.lon, pickup.text, drop, hasStop]);

  useEffect(() => {
    const opts = quote.data?.options;
    if (!Array.isArray(opts) || opts.length === 0) return;
    if (opts.some((o) => o.vehicle === vehicle)) return;
    const first = VEHICLES.find((v) => opts.some((o) => o.vehicle === v.id));
    if (first) setVehicle(first.id);
  }, [quote.data, vehicle]);

  const chooseDrop = useCallback((p) => {
    const text = p.area ? p.name + ', ' + p.area : p.name;
    setRecents(addRecent({ name: p.name, area: p.area || '', lat: p.lat, lon: p.lon }));
    setDrop({ lat: p.lat, lon: p.lon });
    setDropText(text);
    search.reset('');
    setQuote(EMPTY_QUOTE);
    setStep('fare');
  }, [search]);

  async function bookNow() {
    const opt = quote.data?.options?.find((o) => o.vehicle === vehicle);
    if (booking || !opt) return;
    setBooking(true);
    setErr('');
    try {
      const d = await post('/api/ride/book', { quoteId: opt.quoteId, payMode: 'UPI', pickupText: pickup.text, dropText, stopText: hasStop ? stopText.trim() : '' }, 20000);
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
    setTab('ride');
    setStep('home');
  }
  const favToggle = (p) => setRecents(toggleFav(p));
  const rp = ride?.pickup && Number.isFinite(ride.pickup.lat) ? { lat: ride.pickup.lat, lng: ride.pickup.lon } : null;
  const rd = ride?.drop && Number.isFinite(ride.drop.lat) ? { lat: ride.drop.lat, lng: ride.drop.lon } : null;
  const mapPickup = step === 'ride' && rp ? rp : pickup.lat != null ? { lat: pickup.lat, lng: pickup.lon } : null;
  const mapDrop = step === 'ride' && rd ? rd : drop ? { lat: drop.lat, lng: drop.lon } : null;
  const mapDriver = step === 'ride' && ride?.driver && Number.isFinite(ride.driver.lat) ? { lat: ride.driver.lat, lng: ride.driver.lon ?? ride.driver.lng } : null;
  const inset = isDesktop ? 0 : (step === 'fare' ? Math.round(vh * 0.48) : step === 'ride' ? Math.round(vh * 0.42) : 0);

  const sheetStyle = isDesktop
    ? { position: 'absolute', left: 16, top: 16, bottom: 16, width: 410, zIndex: 20, background: '#fff', borderRadius: 20, padding: 16, boxShadow: '0 8px 30px rgba(15,23,42,.22)', overflowY: 'auto' }
    : { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 20, background: '#fff', borderRadius: '20px 20px 0 0', padding: 14, boxShadow: '0 -6px 20px rgba(15,23,42,.18)', maxHeight: '58dvh', overflowY: 'auto' };

  const topButtons = (
    <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 10, display: 'flex', gap: 5 }}>
      <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '6px 10px', borderRadius: 999, border: 0, background: '#fff', fontWeight: 800, fontSize: 10.5, boxShadow: '0 2px 6px rgba(0,0,0,.2)' }}>Support</button>
      <a href="tel:112" style={{ padding: '6px 10px', borderRadius: 999, background: '#DC2626', color: '#fff', fontWeight: 800, fontSize: 10.5, textDecoration: 'none' }}>SOS 112</a>
    </div>
  );
  const backBtn = (to) => <button type="button" aria-label="Back" onClick={() => setStep(to)} style={{ ...roundBtn, position: 'absolute', top: 10, left: isDesktop ? 442 : 10, zIndex: 10 }}>←</button>;

  const showHeader = step === 'home' || tab === 'parcel' || tab === 'truck' || tab === 'profile';
  return (
    <main style={{ width: '100%', maxWidth: isDesktop ? '100%' : 480, margin: '0 auto', height: '100dvh', position: 'relative', overflow: 'hidden', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      {showHeader && (
        <header style={{ background: '#0F172A', color: '#F8FAFC', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flex: '0 0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <a href="/" style={{ color: '#FACC15', textDecoration: 'none', fontWeight: 900, fontSize: 16 }}>←</a>
            <div><b style={{ fontSize: 15, color: '#FACC15' }}>RIDER GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#94A3B8' }}>Ride • Parcel • Truck • Travel</small></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '7px 11px', borderRadius: 999, border: '1px solid #334155', background: '#1E293B', color: '#fff', fontSize: 11.5, fontWeight: 700 }}>Support</button>
            <a href="tel:112" style={{ padding: '7px 11px', borderRadius: 999, background: '#DC2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>SOS 112</a>
          </div>
        </header>
      )}
      {isDesktop && showHeader ? (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'row' }}>
          <div style={{ width: 430, flexShrink: 0, background: '#fff', borderRight: '1px solid #E2E8F0', overflowY: 'auto', padding: 16 }}>
            {tab === 'profile' ? (
              <div>
                <h1 style={{ fontSize: 20 }}>Profile &amp; Saved Places</h1>
                <h3 style={{ fontSize: 13, color: '#475569' }}>Saved places</h3>
                {recents.filter((r) => r.fav).length === 0 && <p style={{ fontSize: 13, color: '#64748B' }}>No saved places yet.</p>}
                {recents.filter((r) => r.fav).map((r) => <PlaceRow key={r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav onFav={favToggle} />)}
                <h3 style={{ fontSize: 13, color: '#475569', marginTop: 16 }}>Recent places</h3>
                {recents.map((r) => <PlaceRow key={'r-' + r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav={r.fav} onFav={favToggle} />)}
              </div>
            ) : (tab === 'parcel' || tab === 'truck') ? (
              <LogisticsStep key={tab} mode={tab} pickup={pickup} onLocate={locate} onBooked={(newRide) => { setTipTotal(0); setRide(newRide); setTab('ride'); setStep('ride'); }} />
            ) : (
              <HomeStep pickup={pickup} onLocate={locate} onManualPickup={setManual} onOpenSearch={() => setStep('search')} onMic={() => voice.startVoice()} voiceOk={voice.voiceOk} recents={recents} nearby={nearby} onPick={chooseDrop} onFav={favToggle} />
            )}
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <LiveMap pickup={mapPickup} drop={mapDrop} driver={mapDriver} nearbyDrivers={onlineFleet} routeCoords={[]} bottomInset={0} />
          </div>
        </div>
      ) : tab === 'profile' && step !== 'ride' ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          <h1 style={{ fontSize: 20 }}>Profile &amp; Saved Places</h1>
          <h3 style={{ fontSize: 13, color: '#475569' }}>Saved places</h3>
          {recents.filter((r) => r.fav).length === 0 && <p style={{ fontSize: 13, color: '#64748B' }}>No saved places yet. Tap the heart on a place to save it.</p>}
          {recents.filter((r) => r.fav).map((r) => <PlaceRow key={r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav onFav={favToggle} />)}
          <h3 style={{ fontSize: 13, color: '#475569', marginTop: 16 }}>Recent places</h3>
          {recents.map((r) => <PlaceRow key={'r-' + r.name + '-' + r.lat} place={r} onPick={(p) => { setTab('ride'); chooseDrop(p); }} fav={r.fav} onFav={favToggle} />)}
          <button type="button" onClick={() => setHelpOpen(true)} style={{ marginTop: 18, width: '100%', padding: 13, borderRadius: 12, border: 0, background: '#0F172A', color: '#fff', fontWeight: 700 }}>Contact support</button>
        </div>
      ) : (tab === 'parcel' || tab === 'truck') && step !== 'ride' ? (
        <section style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: '#F8FAFC', padding: 14 }}>
          <LogisticsStep key={tab} mode={tab} pickup={pickup} onLocate={locate} onBooked={(newRide) => { setTipTotal(0); setRide(newRide); setTab('ride'); setStep('ride'); }} />
        </section>
      ) : step === 'home' ? (
        <section style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: '#fff', padding: 14 }}>
          <HomeStep pickup={pickup} onLocate={locate} onManualPickup={setManual} onOpenSearch={() => setStep('search')} onMic={() => voice.startVoice()} voiceOk={voice.voiceOk} recents={recents} nearby={nearby} onPick={chooseDrop} onFav={favToggle} />
        </section>
      ) : (
        <div style={{ position: 'absolute', inset: 0 }}>
          <LiveMap pickup={mapPickup} drop={mapDrop} driver={mapDriver} nearbyDrivers={step === 'fare' ? onlineFleet : []} routeCoords={step === 'fare' ? quote.data?.coords || [] : []} bottomInset={inset} />
          {topButtons}
          {step === 'fare' && backBtn('search')}

          {step === 'fare' && (
            <>
              <div style={{ position: 'absolute', top: 48, left: isDesktop ? 442 : 10, right: 10, maxWidth: 340, zIndex: 10, background: 'rgba(255,255,255,0.94)', borderRadius: 10, padding: '5px 8px', boxShadow: '0 2px 8px rgba(0,0,0,.14)', display: 'flex', flexDirection: 'column', gap: 3, pointerEvents: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 99, background: '#16A34A', flexShrink: 0 }} />
                  <span style={{ color: '#334155', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pickup.text || PICKUP_MSG[pickup.state]}</span>
                </div>
                <div style={{ height: 1, background: '#E2E8F0' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 99, background: '#DC2626', flexShrink: 0 }} />
                  <span style={{ color: '#0F172A', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dropText}</span>
                </div>
              </div>
              <div style={sheetStyle}>
                <FarePanel quote={quote} vehicle={vehicle} onVehicle={setVehicle} onBook={bookNow} booking={booking} bookError={err} />
              </div>
            </>
          )}

          {step === 'ride' && ride && (
            <div style={sheetStyle}>
              <RideStep ride={ride} tipTotal={tipTotal} error={err} onTip={tip} onCancel={cancelRide} onRate={rate} onDone={finish} />
            </div>
          )}
        </div>
      )}

      {step === 'search' && tab === 'ride' && (
        <SearchStep pickup={pickup} onLocate={locate} onSetManual={setManual} onClose={() => setStep('home')} search={search} onPick={chooseDrop}
          showStop={stopOn} onToggleStop={() => setStopOn((v) => !v)} stopText={stopText} onStopText={setStopText} voice={voice} recents={recents} nearby={nearby} onFav={favToggle} />
      )}

      {showHeader && <BottomNav tab={tab} onTab={(t) => { setTab(t); if (!ride) setStep('home'); }} />}
      <SupportSheet open={helpOpen} onClose={() => setHelpOpen(false)} ride={ride} onCancelRide={() => setStep('ride')} />
    </main>
  );
}
