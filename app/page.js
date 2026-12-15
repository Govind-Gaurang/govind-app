'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { extractPinAndArea, detectRealLocation } from '../lib/smartEngine';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SlideRouter from '../components/SlideRouter';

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
  const [prof, setProf] = useState({ wallet_balance: 0, pincode: '' });
  const [q, setQ] = useState('');

  useEffect(() => {
    const s = localStorage.getItem('govind_phone') || '';
    setPh(s);
    if (s) supabase.from('user_profiles').select('*').eq('phone', s).maybeSingle().then(({ data }) => { if (data) { setProf(data); if (data.pincode) { const p = extractPinAndArea(data.pincode); setCity(p.pin || data.pincode); setArea(data.address || p.area); } } });
  }, []);

  async function runGps() {
    setGpsBusy(true);
    const loc = await detectRealLocation();
    setCity(loc.pin); setArea(`Live GPS: ${loc.label}`); setMapUrl(loc.mapUrl); setGpsBusy(false);
    if (ph) supabase.from('user_profiles').upsert([{ phone: ph, pincode: loc.pin, address: loc.label }]);
  }

  function setOtherLoc() {
    const val = prompt('Enter Other Pincode or Area (e.g. 364002 Waghawadi Road):');
    if (!val?.trim()) return;
    const p = extractPinAndArea(val);
    setCity(p.pin || val.trim()); setArea(p.pin ? `${p.area}${p.rest ? ' • ' + p.rest : ''}` : val.trim()); setMapUrl('');
  }

  function onSearch(v) {
    setQ(v);
    const p = extractPinAndArea(v);
    if (p.pin) { setCity(p.pin); setArea(`${p.pin} • ${p.area}`); }
  }

  const LIVE_QUICK = [
    { t: '🛵 Rider Govind (Bike • Auto • Cab • Parcel • Truck)', href: '/rider' },
    { t: '✈️ Govind Travels (Flight • Bus • Hotel)', href: '/tickets' },
    { t: '🚘 Captain Govind (0% Commission Partner)', href: '/captain' },
    { t: '📜 Terms, Privacy & Refund Policy', href: '/terms' }
  ];
  const hits = q.trim() ? LIVE_QUICK.filter((a) => a.t.toLowerCase().includes(q.trim().toLowerCase())) : [];

  const nav = [
    { icon: '🏠', label: 'Home Hub', onClick: () => { setTab('home'); setSlide(0); } },
    { icon: '🛵', label: 'Rider Govind (Live)', href: '/rider' },
    { icon: '✈️', label: 'Govind Travels (Live)', href: '/tickets' },
    { icon: '🚘', label: 'Captain Govind (Live)', href: '/captain' },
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
            <span onClick={runGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 7px', fontSize: 10.5, fontWeight: 700 }}>📍 {gpsBusy ? 'GPS...' : city || 'GPS'}</span>
          </span>
          <span style={{ display: 'flex', gap: 5 }}>
            <a href="/terms" style={{ background: '#fff', padding: '5px 8px', borderRadius: 12, fontSize: 10, textDecoration: 'none', color: '#111', fontWeight: 700 }}>📜 Terms</a>
            <a href="mailto:support@govind.shop" style={{ background: '#111', color: '#FACC15', padding: '5px 8px', borderRadius: 12, fontSize: 10, textDecoration: 'none', fontWeight: 700 }}>🎧 Help</a>
          </span>
        </p>
        <input placeholder="🔍 Search Rider Govind, Truck, Flight, Bus, Hotel, Captain..." value={q} onChange={(e) => onSearch(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} />
        {area ? <div style={{ background: '#111', color: '#86EFAC', padding: '5px 9px', borderRadius: 8, marginTop: 5, fontSize: 10.5, fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}><span>📍 {area}</span>{mapUrl ? <a href={mapUrl} target="_blank" style={{ color: '#FACC15', textDecoration: 'none' }}>Live Map ↗</a> : null}</div> : null}
        {hits.length > 0 ? <div style={{ background: '#fff', borderRadius: 10, marginTop: 5, padding: 5, border: '1.5px solid #111' }}>{hits.map((h) => <a key={h.t} href={h.href} style={{ display: 'block', padding: '7px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 12, fontWeight: 'bold', color: '#0F172A', textDecoration: 'none' }}>{h.t} →</a>)}</div> : null}
      </header>

      {tab === 'home' ? <SlideRouter slide={slide} setSlide={setSlide} onGps={runGps} onOtherLoc={setOtherLoc} gpsBusy={gpsBusy} areaLabel={area} mapUrl={mapUrl} /> : null}
      {tab === 'cats' ? <section style={{ padding: 16, textAlign: 'center' }}><div style={{ background: '#fff', borderRadius: 14, padding: 18, border: '1px solid #E2E8F0' }}><div style={{ fontSize: 36 }}>🚧</div><h3>Local Mart &amp; Services — Coming Soon</h3><p style={{ fontSize: 13, color: '#475569' }}>Launching soon! Use Rider Govind, Travels, or Captain Govind today.</p><a href="/rider" style={{ display: 'inline-block', padding: '10px 16px', background: '#FACC15', color: '#0F172A', borderRadius: 10, fontWeight: 800, textDecoration: 'none' }}>Open Rider Govind →</a></div></section> : null}
      {tab === 'account' ? <section style={{ padding: 14 }}><h3>👤 Govind Account</h3>{ph ? <p>Logged in: <b>+91 {ph}</b> • Location: <b>{area || city || 'Not Set'}</b></p> : <><input type="tel" maxLength={10} placeholder="10-Digit Mobile *" value={inPh} onChange={(e) => setInPh(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} /><button onClick={() => { if (inPh.trim().length >= 10) { localStorage.setItem('govind_phone', inPh.trim()); setPh(inPh.trim()); } }} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login Now →</button></>}</section> : null}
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
