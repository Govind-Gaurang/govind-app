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
import { BrandLogosSlide } from '../components/BrandSlides';
import ReelsAdHub from '../components/ReelsAdHub';
import PollSlide from '../components/PollSlide';
import PollChatModal from '../components/PollChatModal';
import EduSlide from '../components/EduSlide';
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
  const [pChat, setPChat] = useState(false);
  const [ph, setPh] = useState('');
  const [otp, setOtp] = useState(true);
  const [prof, setProf] = useState({ wallet_balance: 0 });
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [cat, setCat] = useState('');
  const [bank, setBank] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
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
    navigator.geolocation?.getCurrentPosition(async (pos) => {
      const d = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
      if (d.address?.postcode) setCity(d.address.postcode);
    });
  }

  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !wds.length || wds.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const h = ((s.shop_name_en || '') + ' ' + (s.category_name || '') + ' ' + (s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase();
    const ok = !cat || (cat === 'BANK' ? /bank|mitra|aeps|csp|finance/i.test(h) : cat === 'CER' ? /ceramic|tiles|marble/i.test(h) : h.includes(cat.toLowerCase()));
    return ok && (!bank || h.includes(bank.split(' ')[0].toLowerCase())) && (!city || h.includes(city.toLowerCase())) && (!wds.length || wds.every((w) => h.includes(w)));
  });

  const nav = [
    { icon: '🏠', label: '1. Home Hub', onClick: () => { setTab('home'); setSlide(0); } },
    { icon: '📱', label: '2. Shops', onClick: () => { setTab('home'); setSlide(1); } },
    { icon: '📸', label: '3. Reels/Ads', onClick: () => { setTab('home'); setSlide(2); } },
    { icon: '🗳️', label: '4. CM/PM Poll', onClick: () => { setTab('home'); setSlide(3); } },
    { icon: '🎓', label: '5. Govind Education & Skill', onClick: () => { setTab('home'); setSlide(4); } },
    { icon: '🎯', label: 'Govt Exam Mock Test (₹5)', href: '/mocktest' },
    { icon: '👑', label: '9. Brands', onClick: () => { setTab('home'); setSlide(8); } },
    { icon: '🏪', label: 'Add Shop', href: '/vendor' }
  ];

  const isPoll = tab === 'home' && slide === 3;
  const hideSearch = tab === 'home' && (slide === 3 || slide === 4);
  const fb = { borderRadius: 12, padding: '8px 4px', fontWeight: 'bold', fontSize: 11, border: '1px solid #fff' };
  if (otp) return <OtpScreen onSuccess={(p) => { setPh(p); setOtp(false); load(p); }} onSkip={() => setOtp(false)} />;

  return (
    <main onTouchStart={(e) => setTx(e.touches[0].clientX)} onTouchEnd={(e) => { const d = tx - e.changedTouches[0].clientX; if (tab === 'home' && d > 55 && slide < 8) setSlide(slide + 1); if (tab === 'home' && d < -55 && slide > 0) setSlide(slide - 1); }} style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 145, touchAction: 'pan-y' }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <HelpChat open={pop === 'help'} onClose={() => setPop('')} />
      <PollChatModal open={pChat} onClose={() => setPChat(false)} />
      {pop === 'sos' ? <section onClick={() => setPop('')} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, padding: 16 }}><p style={{ background: '#fff', padding: 14, borderRadius: 14 }}><b>🚨 SOS:</b> <a href="tel:112">112</a> • <a href="tel:108">108</a> • <a href="tel:1962">1962</a></p></section> : null}
      <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: hideSearch ? 0 : '0 0 6px' }}><span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><span onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px' }}>☰</span><GovindLogo size={24} /><span onClick={liveGps} style={{ background: '#111', color: '#FACC15', borderRadius: 8, padding: '4px 6px', fontSize: 10 }}>📍 {city || 'GPS'}</span></span><span style={{ display: 'flex', gap: 4 }}><span onClick={() => { setTab('home'); setSlide(2); }} style={{ background: '#16A34A', color: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10 }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</span><span onClick={() => setPop('help')} style={{ background: '#fff', padding: '5px 7px', borderRadius: 12, fontSize: 10 }}>🎧 Help</span></span></p>
        {!hideSearch ? <input placeholder='🔍 Search milk, barber, pincode...' value={q} onChange={(e) => { setQ(e.target.value); setCity(''); setSlide(0); }} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} /> : null}
      </header>
      {tab === 'home' ? <>
        {slide === 0 ? <HomeHub cat={cat} setCat={setCat} bank={bank} setBank={setBank} fCats={fCats} fShops={fShops} onAllCats={() => setTab('cats')} onGps={(p) => setCity(p)} /> : null}
        {slide === 1 ? <BrandLogosSlide shops={shops} city={city} /> : null}
        {slide === 2 ? <ReelsAdHub wallet={prof.wallet_balance} /> : null}
        {slide === 3 ? <PollSlide /> : null}
        {slide === 4 ? <EduSlide /> : null}
        {slide >= 5 && slide <= 7 ? <ExtraSlides slide={slide} /> : null}
        {slide === 8 ? <GovindBrandSlide /> : null}
        <p style={{ position: 'fixed', bottom: 88, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4, zIndex: 46 }}>{['🏠', '📱', '📸', '🗳️', '🎓', '🏏', '✈️', '🎟️', '👑'].map((ic, i) => <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 18 : 7, height: 7, borderRadius: 10, background: slide === i ? '#111' : '#CBD5E1' }} />)}</p>
      </> : null}
      {tab === 'cats' ? <section style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{fCats.map((c) => <div key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); setSlide(0); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff', textAlign: 'center' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></div>)}</section> : null}
      {tab !== 'home' && tab !== 'cats' ? <UserZone tab={tab} userPhone={ph} prof={prof} setProf={setProf} orders={orders} reload={() => load(ph)} onLogin={() => setOtp(true)} onHome={() => setTab('home')} /> : null}
      {!isPoll ? <FloatingGoldOrb userPhone={ph} /> : <div onClick={() => setPChat(true)} style={{ position: 'fixed', left: 12, bottom: 108, width: 58, height: 58, borderRadius: '50%', background: '#1E3A8A', border: '3px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 95 }}><b style={{ fontSize: 18, lineHeight: 1 }}>➕</b><b style={{ fontSize: 8, marginTop: 2 }}>₹9999 AD</b></div>}
      {!isPoll ? <p style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, padding: '5px 8px', zIndex: 45, textAlign: 'center' }}><span onClick={() => { setCat(cat === 'CER' ? '' : 'CER'); setTab('home'); setSlide(0); }} style={{ ...fb, background: '#1E293B', color: '#FACC15' }}>🧱 Ceramic</span><span onClick={() => { setTab('home'); setSlide(2); }} style={{ ...fb, background: '#16A34A', color: '#fff' }}>🎬 Earn/Ads</span><span onClick={() => setPop('sos')} style={{ ...fb, background: '#DC2626', color: '#fff' }}>🚨 SOS</span></p> : <p onClick={() => setPChat(true)} style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', padding: '5px 8px', zIndex: 45, textAlign: 'center' }}><span style={{ ...fb, display: 'block', background: '#1E3A8A', color: '#FACC15', fontSize: 12 }}>💬 Open Full-Screen Live Public Chat &amp; Political Reels ↑</span></p>}
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
