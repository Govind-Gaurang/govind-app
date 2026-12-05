'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { QUICK_APPS, resolvePinInstant, detectRealLocation } from '../lib/smartEngine';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SlideRouter from '../components/SlideRouter';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [slide, setSlide] = useState(0);
  const [tx, setTx] = useState(0);
  const [city, setCity] = useState('');
  const [areaLabel, setAreaLabel] = useState('');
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
    if (s) supabase.from('user_profiles').select('*').eq('phone', s).maybeSingle().then(({ data }) => { if (data) { setProf(data); if (data.pincode) { setCity(data.pincode); setAreaLabel(resolvePinInstant(data.pincode)); } } });
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  async function runGps() {
    setGpsBusy(true);
    const loc = await detectRealLocation();
    setCity(loc.pin);
    setAreaLabel(loc.label);
    setGpsBusy(false);
    if (ph) supabase.from('user_profiles').upsert([{ phone: ph, pincode: loc.pin }]);
  }

  function onSearch(v) {
    setQ(v);
    const inst = resolvePinInstant(v);
    if (inst) { setCity(v.trim()); setAreaLabel(inst); }
    else if (!v.trim()) { setAreaLabel(''); }
  }

  function saveLogin() {
    if (inPh.trim().length < 10) return alert('Enter 10-digit mobile!');
    localStorage.setItem('govind_phone', inPh.trim());
    setPh(inPh.trim());
  }

  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !wds.length || wds.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const h = `${s.shop_name_en} ${s.category_name} ${s.area_text} ${s.pincode}`.toLowerCase();
    return (!cat || h.includes(cat.toLowerCase())) && (!city || h.includes(city.toLowerCase())) && (!wds.length || wds.every((w) => h.includes(w)));
  });
  const quickHits = wds.length && !resolvePinInstant(q) ? QUICK_APPS.filter((a) => wds.every((w) => (a.k + ' ' + a.t).toLowerCase().includes(w))) : [];

  const isDry = /^(36|37|38|39|80|81|82|83|84|85)/.test(String(city || prof.pincode || ''));
  const nav = [
    { icon: '🏠', label: '1. Home Hub', onClick: () => { setTab('home'); setSlide(0); } },
    { icon: '🛒', label: '2. Gujari & Shops', onClick: () => { setTab('home'); setSlide(1); } },
    { icon: '👑', label: '3. Earn Family Channel', onClick: () => { setTab('home'); setSlide(2); } },
    { icon: '🗳️', label: '4. PM / CM / MLA Poll', onClick: () => { setTab('home'); setSlide(3); } },
    { icon: '🎓', label: '5. Online School & College', onClick: () => { setTab('home'); setSlide(4); } },
    { icon: '✈️', label: '6. Govind Travels', onClick: () => { setTab('home'); setSlide(5); } },
    { icon: '🏏', label: '7. Govind Cricket Show', onClick: () => { setTab('home'); setSlide(6); } },
    { icon: '🎭', label: '8. Govind Ki Bhavai', onClick: () => { setTab('home'); setSlide(7); } },
    { icon: '👑', label: '9. Govind Brands & Govt Exam', onClick: () => { setTab('home'); setSlide(8); } },
    { icon: '🏦', label: 'Govind Bank (0% A/C)', href: '/bank' },
    { icon: '💠', label: 'Govind Pay (UPI)', href: '/pay' },
    { icon: '⚡', label: 'Govind Go (Bike/Cab)', href: '/ride' },
    { icon: '🏥', label: 'Govind 108, Dr & Nurse', href: '/ambulance' },
    { icon: '🔮', label: 'AI Jyotish & Love Guru', href: '/astro' },
    { icon: '📈', label: 'Govind Share Market', href: '/stocks' },
    { icon: '⛽', label: 'Govind Petroleum & Gas', href: '/fuel' },
    ...(!isDry && city ? [{ icon: '🍷', label: 'Licensed Beverages (21+)', href: '/liquor' }] : [])
  ];

  const showTop = (tab === 'home' && slide <= 1) || tab !== 'home';
  const showSearch = (tab === 'home' && slide === 0) || tab === 'cats';

  return (
    <main onTouchStart={(e) => setTx(e.touches[0].clientX)} onTouchEnd={(e) => { const d = tx - e.changedTouches[0].clientX; if (tab === 'home' && d > 55 && slide < 8) setSlide(slide + 1); if (tab === 'home' && d < -55 && slide > 0) setSlide(slide - 1); }} style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 145, touchAction: 'pan-y', fontFamily: 'sans-serif' }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      {showTop ? (
        <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: showSearch ? '0 0 6px' : 0 }}>
            <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {tab !== 'home' ? <span onClick={() => { setTab('home'); setSlide(0); }} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 8px', fontWeight: 'bold' }}>←</span> : null}
              <span onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px' }}>☰</span>
              <GovindLogo size={24} />
              <span onClick={runGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 6px', fontSize: 10, cursor: 'pointer' }}>📍 {gpsBusy ? 'Locating...' : city || 'GPS'}</span>
            </span>
            <span style={{ display: 'flex', gap: 4 }}>
              <span onClick={() => { setTab('home'); setSlide(2); }} style={{ background: '#16A34A', color: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10 }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</span>
              <a href="https://wa.me" target="_blank" style={{ background: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10, textDecoration: 'none', color: '#111' }}>🎧 Help</a>
            </span>
          </p>
          {showSearch ? <input placeholder="🔍 Search anything (Bank, Ride, 108, Bus, School, 364001)..." value={q} onChange={(e) => onSearch(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} /> : null}
          {areaLabel ? <div style={{ background: '#111', color: '#86EFAC', padding: '5px 9px', borderRadius: 8, marginTop: 5, fontSize: 10.5, fontWeight: 'bold' }}>📍 {city} • {areaLabel}</div> : null}
          {quickHits.length > 0 ? (
            <div style={{ background: '#fff', borderRadius: 10, marginTop: 5, padding: 5, border: '1.5px solid #111' }}>
              {quickHits.map((h) => <div key={h.t} onClick={() => { setQ(''); if (h.href) window.location.href = h.href; else { setTab('home'); setSlide(h.slide); } }} style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontSize: 11.5, fontWeight: 'bold', cursor: 'pointer' }}>{h.t} →</div>)}
            </div>
          ) : null}
        </header>
      ) : null}

      {tab === 'home' ? <SlideRouter slide={slide} setSlide={setSlide} cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} shops={shops} city={city} onAllCats={() => setTab('cats')} onGps={(p) => { setCity(p); setAreaLabel(resolvePinInstant(p)); }} wallet={prof.wallet_balance} /> : null}

      {tab === 'cats' ? (
        <section style={{ padding: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
            {fCats.map((c) => <div key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); setSlide(0); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff', textAlign: 'center' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></div>)}
          </div>
          <div onClick={runGps} style={{ background: '#EFF6FF', border: '1.5px solid #3B82F6', padding: 10, borderRadius: 12, textAlign: 'center', cursor: 'pointer' }}><b style={{ color: '#1D4ED8', fontSize: 12 }}>📍 {gpsBusy ? 'Detecting Live Location...' : areaLabel ? `Detected: ${city} (${areaLabel})` : 'Use My Current Location'}</b></div>
        </section>
      ) : null}

      {tab === 'account' ? (
        <section style={{ padding: 14 }}>
          <h3>👤 Govind Account</h3>
          {ph ? <p>Logged in: <b>+91 {ph}</b> • Pincode: <b>{city || 'Not Set'} {areaLabel}</b></p> : (
            <>
              <input type="tel" maxLength={10} placeholder="Enter 10-Digit Mobile *" value={inPh} onChange={(e) => setInPh(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              <button onClick={saveLogin} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login Now →</button>
            </>
          )}
        </section>
      ) : null}

      {tab === 'cart' ? <section style={{ padding: 20, textAlign: 'center' }}><h3>🛒 Your Govind Cart</h3><p>Add items from any nearby shop or Gujari Bazaar!</p></section> : null}

      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
