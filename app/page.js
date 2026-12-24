'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { extractPinAndArea } from '../lib/smartEngine';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SlideRouter from '../components/SlideRouter';
import { PinIcon, LocateIcon } from '../components/icons';
import { VoiceMic } from '../components/VoiceMic';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [slide, setSlide] = useState(0);
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [gpsBusy, setGpsBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ph, setPh] = useState('');
  const [inPh, setInPh] = useState('');
  const [q, setQ] = useState('');

  async function resolveCoords(lat, lon) {
    setMapUrl(`https://google.com{lat},${lon}`);
    try {
      const r = await fetch(`/api/geo/reverse?lat=${lat}&lon=${lon}`, { cache: 'no-store' });
      const d = await r.json();
      const label = d?.displayName || d?.address || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
      const pin = d?.pincode || d?.city || label.split(',')[0];
      setCity(pin);
      setArea(label);
      const savedPh = localStorage.getItem('govind_phone') || '';
      if (savedPh && d?.pincode) supabase.from('user_profiles').upsert([{ phone: savedPh, pincode: d.pincode, address: label }]);
    } catch {
      setCity('Live GPS');
      setArea(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    } finally {
      setGpsBusy(false);
    }
  }

  async function runGps() {
    setGpsBusy(true);
    // Step 1: Instant 1-second network/IP location so it never hangs
    fetch('/api/geo/ip', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.lat && d?.lon) resolveCoords(Number(d.lat), Number(d.lon));
        else if (d?.city) { setCity(d.city); setArea(`${d.city}, ${d.region || 'Gujarat'}`); setGpsBusy(false); }
      })
      .catch(() => {});

    // Step 2: Upgrade to exact device GPS in parallel
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolveCoords(pos.coords.latitude, pos.coords.longitude),
        () => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolveCoords(pos.coords.latitude, pos.coords.longitude),
            () => setGpsBusy(false),
            { enableHighAccuracy: false, timeout: 6000, maximumAge: 600000 }
          );
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
      );
    } else {
      setGpsBusy(false);
    }
  }

  useEffect(() => {
    setPh(localStorage.getItem('govind_phone') || '');
    runGps();
  }, []);

  function setOtherLoc() {
    const val = prompt('Enter Pincode, Village or City (e.g. 360530 Satapar Jamjodhpur):');
    if (!val?.trim()) return;
    const p = extractPinAndArea(val);
    setCity(p.pin || val.trim());
    setArea(p.pin ? `${p.area}${p.rest ? ' • ' + p.rest : ''}` : val.trim());
    setMapUrl('');
  }

  function onSearch(v) {
    setQ(v);
    const p = extractPinAndArea(v);
    if (p.pin) { setCity(p.pin); setArea(`${p.pin} • ${p.area}`); }
  }

  const LIVE_QUICK = [
    { t: '🛵 Rider Govind (Bike • Auto • Cab • Parcel • Truck)', href: '/rider' },
    { t: '🏛️ Morbi Tiles & Sanitaryware (3D Room Designer)', href: '/tiles' },
    { t: '🏭 Morbi Ceramic Partner (Factory Portal)', href: '/tiles/partner' },
    { t: '📊 i-Hub Srujan Pitch Deck (03:15 PM)', href: '/pitch' },
    { t: '✈️ Govind Travels (Flight • Bus • Hotel)', href: '/tickets' },
    { t: '🚘 Captain Govind (0% Commission Partner)', href: '/captain' },
    { t: '📜 Terms, Privacy & Refund Policy', href: '/terms' }
  ];
  const hits = q.trim() ? LIVE_QUICK.filter((a) => a.t.toLowerCase().includes(q.trim().toLowerCase())) : [];

  const nav = [
    { icon: '🏠', label: 'Home Hub', onClick: () => { setTab('home'); setSlide(0); } },
    { icon: '🛵', label: 'Rider Govind (Live)', href: '/rider' },
    { icon: '🏛️', label: 'Morbi Tiles & 3D Designer (Live)', href: '/tiles' },
    { icon: '🏭', label: 'Morbi Ceramic Partner (Live)', href: '/tiles/partner' },
    { icon: '📊', label: 'i-Hub Srujan Pitch Deck', href: '/pitch' },
    { icon: '✈️', label: 'Govind Travels (Live)', href: '/tickets' },
    { icon: '🚘', label: 'Captain Govind (Live)', href: '/captain' },
    { icon: '⚙️', label: 'Service Zones Admin', href: '/admin/zones' },
    { icon: '📜', label: 'Terms & Refund Policy', href: '/terms' },
    { icon: '🛒', label: 'Gujari & Mart (Coming Soon)', href: '/coming-soon' },
    { icon: '🏛️', label: 'Govind Banq & Pay (Coming Soon)', href: '/coming-soon' },
    { icon: '🏥', label: '108 & Doctor (Coming Soon)', href: '/coming-soon' },
    { icon: '🕉️', label: 'Astro & Market (Coming Soon)', href: '/coming-soon' }
  ];
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 125, fontFamily: 'sans-serif' }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}>
          <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {tab !== 'home' ? <span onClick={() => { setTab('home'); setSlide(0); }} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 8px', fontWeight: 'bold' }}>←</span> : null}
            <span onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px' }}>☰</span>
            <GovindLogo size={24} />
            <button type="button" onClick={runGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 8px', fontSize: 10.5, fontWeight: 700, border: 0, display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <LocateIcon size={13} color="#FACC15" /> {gpsBusy && !city ? 'GPS...' : city || 'Live GPS'}
            </button>
          </span>
          <span style={{ display: 'flex', gap: 5 }}>
            <a href="/pitch" style={{ background: '#DC2626', color: '#fff', padding: '5px 8px', borderRadius: 12, fontSize: 10, textDecoration: 'none', fontWeight: 800 }}>📊 Pitch Deck</a>
            <a href="/terms" style={{ background: '#fff', padding: '5px 8px', borderRadius: 12, fontSize: 10, textDecoration: 'none', color: '#111', fontWeight: 700 }}>📜 Terms</a>
            <a href="mailto:support@govind.shop" style={{ background: '#111', color: '#FACC15', padding: '5px 8px', borderRadius: 12, fontSize: 10, textDecoration: 'none', fontWeight: 700 }}>🎧 Help</a>
          </span>
        </p>

        <div style={{ display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 12, padding: '2px 6px 2px 10px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <input placeholder="🔍 Search Rider Govind, Morbi Tiles, Truck, Flight..." value={q} onChange={(e) => onSearch(e.target.value)} style={{ flex: 1, padding: '8px 4px', border: 'none', outline: 'none', fontSize: 13 }} />
          <VoiceMic lang="gu-IN" onText={(t) => onSearch(t)} />
        </div>

        {area ? (
          <div style={{ background: '#111', color: '#86EFAC', padding: '6px 9px', borderRadius: 9, marginTop: 6, fontSize: 10.5, fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><PinIcon size={15} color="#22C55E" /> {area}</span>
            {mapUrl ? <a href={mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#FACC15', textDecoration: 'none', whiteSpace: 'nowrap' }}>Live Map ↗</a> : null}
          </div>
        ) : null}
        {hits.length > 0 ? <div style={{ background: '#fff', borderRadius: 10, marginTop: 5, padding: 5, border: '1.5px solid #111' }}>{hits.map((h) => <a key={h.t} href={h.href} style={{ display: 'block', padding: '7px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 12, fontWeight: 'bold', color: '#0F172A', textDecoration: 'none' }}>{h.t} →</a>)}</div> : null}
      </header>

      {tab === 'home' ? (
        <>
          <div style={{ margin: '10px 12px 0', padding: 12, borderRadius: 16, background: '#0F172A', color: '#fff', display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 12.5, color: '#FACC15' }}>NEW LIVE MODULES (BY GOVIND)</b>
              <a href="/pitch" style={{ padding: '4px 10px', borderRadius: 99, background: '#DC2626', color: '#fff', fontSize: 10.5, fontWeight: 800, textDecoration: 'none' }}>i-Hub Pitch →</a>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <a href="/tiles" style={{ padding: '10px', borderRadius: 12, background: '#1E293B', color: '#fff', textDecoration: 'none', border: '1px solid #334155' }}>
                <b style={{ fontSize: 12.5, color: '#FACC15', display: 'block' }}>Morbi Tiles &amp; 3D</b>
                <small style={{ fontSize: 10.5, color: '#CBD5E1' }}>3D Room Designer</small>
              </a>
              <a href="/tiles/partner" style={{ padding: '10px', borderRadius: 12, background: '#1E293B', color: '#fff', textDecoration: 'none', border: '1px solid #334155' }}>
                <b style={{ fontSize: 12.5, color: '#86EFAC', display: 'block' }}>Ceramic Partner</b>
                <small style={{ fontSize: 10.5, color: '#CBD5E1' }}>Factory Upload Portal</small>
              </a>
            </div>
          </div>
          <SlideRouter slide={slide} setSlide={setSlide} onGps={runGps} onOtherLoc={setOtherLoc} gpsBusy={gpsBusy && !area} areaLabel={area} mapUrl={mapUrl} />
        </>
      ) : null}

      {tab === 'cats' ? <section style={{ padding: 16, textAlign: 'center' }}><div style={{ background: '#fff', borderRadius: 14, padding: 18, border: '1px solid #E2E8F0' }}><div style={{ fontSize: 36 }}>🚧</div><h3>Local Mart &amp; Services — Coming Soon</h3><p style={{ fontSize: 13, color: '#475569' }}>Launching soon! Use Rider Govind, Morbi Tiles, Travels, or Captain Govind today.</p><a href="/rider" style={{ display: 'inline-block', padding: '10px 16px', background: '#FACC15', color: '#0F172A', borderRadius: 10, fontWeight: 800, textDecoration: 'none' }}>Open Rider Govind →</a></div></section> : null}
      {tab === 'account' ? <section style={{ padding: 14 }}><h3>👤 Govind Account</h3>{ph ? <p>Logged in: <b>+91 {ph}</b> • Location: <b>{area || city || 'Detecting...'}</b></p> : <><input type="tel" maxLength={10} placeholder="10-Digit Mobile *" value={inPh} onChange={(e) => setInPh(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} /><button onClick={() => { if (inPh.trim().length >= 10) { localStorage.setItem('govind_phone', inPh.trim()); setPh(inPh.trim()); } }} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login Now →</button></>}</section> : null}
      {tab === 'cart' ? <section style={{ padding: 20, textAlign: 'center' }}><h3>🛒 Govind Cart — Coming Soon</h3><p style={{ fontSize: 13, color: '#475569' }}>Local Mart cart is launching soon.</p></section> : null}

      <footer style={{ margin: '14px 12px 0', padding: '12px', borderRadius: 12, background: '#fff', border: '1px solid #E2E8F0', textAlign: 'center', fontSize: 11, color: '#475569' }}>
        <b style={{ color: '#0F172A' }}>GOVIND SUPER APP (govind.shop)</b> • IT &amp; SaaS Platform
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
          <a href="/terms" style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'underline' }}>Terms &amp; Conditions</a>
          <a href="/terms#privacy" style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'underline' }}>Privacy Policy</a>
          <a href="/terms#refund" style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'underline' }}>Refund &amp; Cancellation</a>
          <a href="mailto:support@govind.shop" style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'underline' }}>Contact Support</a>
        </div>
      </footer>

      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
