'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { QUICK_APPS, extractPinAndArea, detectRealLocation } from '../lib/smartEngine';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SlideRouter from '../components/SlideRouter';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [slide, setSlide] = useState(0);
  const [tx, setTx] = useState(0);
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [gpsBusy, setGpsBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ph, setPh] = useState('');
  const [inPh, setInPh] = useState('');
  const [prof, setProf] = useState({ wallet_balance: 0, pincode: '' });
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [cat, setCat] = useState('');

  useEffect(() => {
    const s = localStorage.getItem('govind_phone') || '';
    setPh(s);
    if (s) supabase.from('user_profiles').select('*').eq('phone', s).maybeSingle().then(({ data }) => { if (data) { setProf(data); if (data.pincode) { const p = extractPinAndArea(data.pincode); setCity(p.pin || data.pincode); setArea(data.address || p.area); } } });
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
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

  const parsed = extractPinAndArea(q);
  const wds = parsed.rest.toLowerCase().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !wds.length || wds.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => { const h = `${s.shop_name_en} ${s.category_name} ${s.area_text} ${s.pincode}`.toLowerCase(); return (!cat || h.includes(cat.toLowerCase())) && (!city || h.includes(city.toLowerCase())) && (!wds.length || wds.every((w) => h.includes(w))); });
  const hits = wds.length ? QUICK_APPS.filter((a) => wds.every((w) => (a.k + ' ' + a.t).toLowerCase().includes(w))) : [];
  const nav = [{ icon: '🏠', label: '1. Home Hub', onClick: () => { setTab('home'); setSlide(0); } }, { icon: '🛒', label: '2. Gujari & Shops', onClick: () => { setTab('home'); setSlide(1); } }, { icon: '👑', label: '3. Earn Family', onClick: () => { setTab('home'); setSlide(2); } }, { icon: '🗳️', label: '4. PM / CM / MLA', onClick: () => { setTab('home'); setSlide(3); } }, { icon: '🎓', label: '5. Online School', onClick: () => { setTab('home'); setSlide(4); } }, { icon: '✈️', label: '6. Govind Travels', onClick: () => { setTab('home'); setSlide(5); } }, { icon: '🏏', label: '7. Cricket Show', onClick: () => { setTab('home'); setSlide(6); } }, { icon: '🎭', label: '8. Ki Bhavai', onClick: () => { setTab('home'); setSlide(7); } }, { icon: '👑', label: '9. Brands & Exam', onClick: () => { setTab('home'); setSlide(8); } }, { icon: '🏦', label: 'Govind Bank', href: '/bank' }, { icon: '💠', label: 'Govind Pay', href: '/pay' }, { icon: '⚡', label: 'Govind Go', href: '/rider' }, { icon: '🚘', label: 'Captain App', href: '/captain' }, { icon: '📜', label: 'Terms & Refund Policy', href: '/terms' }, { icon: '🏥', label: '108 & Dr', href: '/ambulance' }, { icon: '🔮', label: 'AI Jyotish', href: '/astro' }, { icon: '📈', label: 'Share Market', href: '/stocks' }, { icon: '⛽', label: 'Petrol & Gas', href: '/fuel' }];
  const showTop = (tab === 'home' && slide <= 1) || tab !== 'home';
  return (
    <main onTouchStart={(e) => setTx(e.touches[0].clientX)} onTouchEnd={(e) => { const d = tx - e.changedTouches[0].clientX; if (tab === 'home' && d > 55 && slide < 8) setSlide(slide + 1); if (tab === 'home' && d < -55 && slide > 0) setSlide(slide - 1); }} style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 145, touchAction: 'pan-y', fontFamily: 'sans-serif' }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      {showTop ? (
        <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}>
            <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {tab !== 'home' ? <span onClick={() => { setTab('home'); setSlide(0); }} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 8px', fontWeight: 'bold' }}>←</span> : null}
              <span onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px' }}>☰</span>
              <GovindLogo size={24} />
              <span onClick={runGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 6px', fontSize: 10 }}>📍 {gpsBusy ? 'GPS...' : city || 'GPS'}</span>
            </span>
            <span style={{ display: 'flex', gap: 4 }}>
              <span onClick={() => { setTab('home'); setSlide(2); }} style={{ background: '#16A34A', color: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10 }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</span>
              <a href="https://wa.me" target="_blank" style={{ background: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10, textDecoration: 'none', color: '#111' }}>🎧 Help</a>
            </span>
          </p>
          {(tab === 'home' && slide === 0) || tab === 'cats' ? <input placeholder="🔍 Search '364001 milk', Bank, Ride, 108, Bus, School..." value={q} onChange={(e) => onSearch(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} /> : null}
          {area ? <div style={{ background: '#111', color: '#86EFAC', padding: '5px 9px', borderRadius: 8, marginTop: 5, fontSize: 10.5, fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}><span>📍 {area}</span>{mapUrl ? <a href={mapUrl} target="_blank" style={{ color: '#FACC15', textDecoration: 'none' }}>Live Map ↗</a> : null}</div> : null}
          {hits.length > 0 ? <div style={{ background: '#fff', borderRadius: 10, marginTop: 5, padding: 5, border: '1.5px solid #111' }}>{hits.map((h) => <div key={h.t} onClick={() => { setQ(''); if (h.href) window.location.href = h.href; else { setTab('home'); setSlide(h.slide); } }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11.5, fontWeight: 'bold' }}>{h.t} →</div>)}</div> : null}
        </header>
      ) : null}
      {tab === 'home' ? <SlideRouter slide={slide} setSlide={setSlide} cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} shops={shops} city={city} onAllCats={() => setTab('cats')} onGps={runGps} onOtherLoc={setOtherLoc} gpsBusy={gpsBusy} areaLabel={area} mapUrl={mapUrl} wallet={prof.wallet_balance} /> : null}
      {tab === 'cats' ? <section style={{ padding: 12 }}><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>{fCats.map((c) => <div key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); setSlide(0); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff', textAlign: 'center' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></div>)}</div><div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 6 }}><button onClick={runGps} style={{ padding: 10, background: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: 10, color: '#1D4ED8', fontWeight: 'bold' }}>📍 Use Current Location</button><button onClick={setOtherLoc} style={{ padding: 10, background: '#fff', border: '1.5px solid #64748B', borderRadius: 10, fontWeight: 'bold' }}>✏️ Use Other Location</button></div></section> : null}
      {tab === 'account' ? <section style={{ padding: 14 }}><h3>👤 Govind Account</h3>{ph ? <p>Logged in: <b>+91 {ph}</b> • Location: <b>{area || city || 'Not Set'}</b></p> : <><input type="tel" maxLength={10} placeholder="10-Digit Mobile *" value={inPh} onChange={(e) => setInPh(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} /><button onClick={() => { if (inPh.trim().length >= 10) { localStorage.setItem('govind_phone', inPh.trim()); setPh(inPh.trim()); } }} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login Now →</button></>}</section> : null}
      {tab === 'cart' ? <section style={{ padding: 20, textAlign: 'center' }}><h3>🛒 Your Govind Cart</h3><p>Add items from any nearby shop!</p></section> : null}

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
