'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import HelpChat from '../components/HelpChat';
import UserZone from '../components/UserZone';
import HomeHub from '../components/HomeHub';
import { BrandLogosSlide, ComingSoonSlide, ReelsGroupsSlide } from '../components/BrandSlides';
import { ExtraSlides } from '../components/ExtraSlides';
import GovindBrandSlide from '../components/GovindBrandSlide';
import { FloatingGoldOrb } from '../components/FuelGoldBox';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [slide, setSlide] = useState(0);
  const [tx, setTx] = useState(0);
  const [city, setCity] = useState('');
  const [menu, setMenu] = useState(false);
  const [pop, setPop] = useState('');
  const [ph, setPh] = useState('');
  const [otp, setOtp] = useState(true);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', wallet_balance: 0 });
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [cat, setCat] = useState('');
  const [bank, setBank] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get('aff');
    if (a) localStorage.setItem('govind_aff', a);
    const s = localStorage.getItem('govind_phone');
    if (s) { setPh(s); setOtp(false); load(s); }
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  async function load(p) {
    const { data } = await supabase.from('user_profiles').select('*').eq('phone', p).maybeSingle();
    if (data) { setProf(data); if (data.pincode) setCity(data.pincode); }
    const { data: o } = await supabase.from('orders').select('*').eq('customer_phone', p).order('created_at', { ascending: false });
    if (o) setOrders(o);
  }

  function liveGps() {
    if (!navigator.geolocation) return alert('GPS not supported');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const d = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
      const pin = (d.address && d.address.postcode) || '';
      if (pin) { setCity(pin); alert('📍 Pincode: ' + pin); }
    }, () => alert('Allow Location'));
  }

  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !wds.length || wds.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const h = ((s.shop_name_en || '') + ' ' + (s.category_name || '') + ' ' + (s.extra_categories || '') + ' ' + (s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase();
    const ok = !cat || (cat === 'BANK' ? /bank|mitra|aeps|csp|finance|loan/i.test(h) : cat === 'CER' ? /ceramic|tiles|sanitary|industries|marble|hardware/i.test(h) : h.includes(cat.toLowerCase()));
    const bOk = !bank || h.includes(bank.split(' ')[0].toLowerCase());
    return ok && bOk && (!city || h.includes(city.toLowerCase())) && (!wds.length || wds.every((w) => h.includes(w)));
  });

  const nav = [
    { icon: '🏠', label: '1. Home Hub', onClick: () => { setTab('home'); setSlide(0); } },
    { icon: '📱', label: '2. Nearby Shops', onClick: () => { setTab('home'); setSlide(1); } },
    { icon: '🎮', label: '3. Gaming Zone', onClick: () => { setTab('home'); setSlide(2); } },
    { icon: '🎬', label: '4. Movie & Production', onClick: () => { setTab('home'); setSlide(3); } },
    { icon: '📸', label: '5. Reels & Channels', onClick: () => { setTab('home'); setSlide(4); } },
    { icon: '🏏', label: '6. Live Cricket & Sports', onClick: () => { setTab('home'); setSlide(5); } },
    { icon: '✈️', label: '7. Travel Booking', onClick: () => { setTab('home'); setSlide(6); } },
    { icon: '🎟️', label: '8. Cinema Tickets', onClick: () => { setTab('home'); setSlide(7); } },
    { icon: '👑', label: '9. Govind Brand Universe', onClick: () => { setTab('home'); setSlide(8); } },
    { icon: '🏪', label: 'Add Shop / Agent', href: '/vendor' }
  ];

  const fb = { borderRadius: 12, padding: '8px 4px', fontWeight: 'bold', fontSize: 11, border: '1px solid #fff' };
  if (otp) return <OtpScreen onSuccess={(p) => { setPh(p); setOtp(false); load(p); }} onSkip={() => setOtp(false)} />;

  return (
    <main onTouchStart={(e) => setTx(e.touches[0].clientX)} onTouchEnd={(e) => { const d = tx - e.changedTouches[0].clientX; if (tab === 'home' && d > 45 && slide < 8) setSlide(slide + 1); if (tab === 'home' && d < -45 && slide > 0) setSlide(slide - 1); }} style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 145, touchAction: 'pan-y' }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <HelpChat open={pop === 'help'} onClose={() => setPop('')} />
      {pop === 'sos' ? <section onClick={() => setPop('')} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, padding: 16 }}><p style={{ background: '#fff', padding: 14, borderRadius: 14 }}><b>🚨 Emergency</b> <span onClick={() => setPop('')} style={{ float: 'right' }}>✕</span><br /><br /><a href="tel:112">🚓 112</a> • <a href="tel:108">🚑 108</a> • <a href="tel:181">👩 181</a> • <a href="tel:1962">🐄 1962</a> • <a href="tel:1930">💻 1930</a></p></section> : null}
      <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}><span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><span onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px' }}>☰</span><GovindLogo size={24} /><span onClick={liveGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 6px', fontSize: 10, fontWeight: 'bold' }}>📍 {city || 'GPS'}</span>{city ? <span onClick={() => setCity('')} style={{ background: '#fff', borderRadius: 6, padding: '2px 5px', fontSize: 10 }}>✕</span> : null}</span><span style={{ display: 'flex', gap: 4 }}><span onClick={() => { setTab('home'); setSlide(4); }} style={{ background: '#16A34A', color: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10, fontWeight: 'bold' }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</span><span onClick={() => setPop('help')} style={{ background: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10, fontWeight: 'bold' }}>🎧 Help</span></span></p>
        <input placeholder='🔍 Search "milk kaliyabid", "barber bengaluru", "364002"...' value={q} onChange={(e) => { setQ(e.target.value); setCity(''); setSlide(0); }} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} />
      </header>
      {tab === 'home' ? <>
        {slide === 0 ? <HomeHub cat={cat} setCat={setCat} bank={bank} setBank={setBank} fCats={fCats} fShops={fShops} onAllCats={() => setTab('cats')} onGps={(p) => setCity(p)} /> : null}
        {slide === 1 ? <BrandLogosSlide shops={shops} city={city} /> : null}
        {slide === 2 ? <ComingSoonSlide type="game" /> : null}
        {slide === 3 ? <ComingSoonSlide type="movie" /> : null}
        {slide === 4 ? <ReelsGroupsSlide wallet={prof.wallet_balance} onAff={() => { if (!ph) return alert('Login first'); navigator.clipboard.writeText('https://govind.shop' + ph); alert('✅ Link Copied!'); }} /> : null}
        {slide >= 5 && slide <= 7 ? <ExtraSlides slide={slide} /> : null}
        {slide === 8 ? <GovindBrandSlide /> : null}
        <p style={{ position: 'fixed', bottom: 88, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4, zIndex: 46 }}>{['🏠', '📱', '🎮', '🎬', '📸', '🏏', '✈️', '🎟️', '👑'].map((ic, i) => <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 18 : 7, height: 7, borderRadius: 10, background: slide === i ? '#111' : '#CBD5E1' }} />)}</p>
      </> : null}
      {tab === 'cats' ? <section style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{fCats.map((c) => <div key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); setSlide(0); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff', textAlign: 'center' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></div>)}</section> : null}
      {tab !== 'home' && tab !== 'cats' ? <UserZone tab={tab} userPhone={ph} prof={prof} setProf={setProf} orders={orders} reload={() => load(ph)} onLogin={() => setOtp(true)} onHome={() => setTab('home')} /> : null}
      <FloatingGoldOrb userPhone={ph} />
      <p style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, padding: '5px 8px', zIndex: 45, textAlign: 'center' }}><span onClick={() => { setCat(cat === 'CER' ? '' : 'CER'); setTab('home'); setSlide(0); }} style={{ ...fb, background: '#1E293B', color: '#FACC15' }}>🧱 Ceramic</span><span onClick={() => { setTab('home'); setSlide(4); }} style={{ ...fb, background: '#16A34A', color: '#fff' }}>🎬 Earn/Ads</span><span onClick={() => setPop('sos')} style={{ ...fb, background: '#DC2626', color: '#fff' }}>🚨 SOS</span></p>
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
