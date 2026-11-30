'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SosModal from '../components/SosModal';
import SocialEarnModal from '../components/SocialEarnModal';
import UserZone from '../components/UserZone';
import FloatingHub from '../components/FloatingHub';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [menu, setMenu] = useState(false);
  const [sos, setSos] = useState(false);
  const [earn, setEarn] = useState(false);
  const [userPhone, setUserPhone] = useState('');
  const [otpStep, setOtpStep] = useState(true);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', wallet_balance: 0 });
  const [search, setSearch] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [selCat, setSelCat] = useState('');
  const [subF, setSubF] = useState('');
  const [genF, setGenF] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('govind_phone');
    if (saved) { setUserPhone(saved); setOtpStep(false); loadUser(saved); }
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  async function loadUser(ph) {
    const { data } = await supabase.from('user_profiles').select('*').eq('phone', ph).maybeSingle();
    if (data) setProf(data);
    const { data: o } = await supabase.from('orders').select('*').eq('customer_phone', ph);
    if (o) setOrders(o);
  }

  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !words.length || words.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const hay = ((s.shop_name_en || '') + ' ' + (s.category_name || '') + ' ' + (s.extra_categories || '') + ' ' + (s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase();
    const catOk = !selCat || (selCat === 'CERAMIC' ? /ceramic|tiles|sanitary|industries|marble|hardware/i.test(hay) : hay.includes(selCat.toLowerCase()));
    return catOk && (!subF || s.sub_type === subF) && (!genF || s.gender === genF) && (!words.length || words.every((w) => hay.includes(w)));
  });

  const nav = [
    { icon: '🏠', label: 'Home', onClick: () => setTab('home') },
    { icon: '🗂️', label: 'All Services (' + cats.length + ')', onClick: () => setTab('cats') },
    { icon: '🧱', label: 'Ceramic & Industries', onClick: () => { setSelCat('CERAMIC'); setTab('home'); } },
    { icon: '🎬', label: 'Ads, Social & Earn ₹', onClick: () => setEarn(true) },
    { icon: '🏪', label: 'Add Your Shop', href: '/vendor' },
    { icon: '🛵', label: 'Delivery Partner', href: '/delivery' },
    { icon: '👤', label: 'My Profile & Orders', onClick: () => setTab('account') },
    { icon: '🚨', label: 'Emergency (112/108)', onClick: () => setSos(true) }
  ];

  if (otpStep) return <OtpScreen onSuccess={(ph) => { setUserPhone(ph); setOtpStep(false); loadUser(ph); }} onSkip={() => setOtpStep(false)} />;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 135 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <SosModal open={sos} onClose={() => setSos(false)} />
      <SocialEarnModal open={earn} onClose={() => setEarn(false)} phone={userPhone} wallet={prof.wallet_balance} setWallet={(w) => setProf({ ...prof, wallet_balance: w })} />
      <header style={{ background: 'linear-gradient(180deg, #FACC15, #FEF08A)', color: '#111', padding: '12px 14px 16px', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><button onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 10, width: 34, height: 34 }}>☰</button><GovindLogo size={32} /><b>Govind 15m • 📍 {prof.area_text || 'Set Area'}</b></span><a href="tel:9327335649" style={{ background: '#fff', color: '#111', padding: '6px 10px', borderRadius: 14, textDecoration: 'none', fontSize: 11 }}>🎧 Help</a></section>
        <input placeholder='🔍 Search "Pooja Parlour Bhavnagar", "Tiles"...' value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 12, border: 'none', fontSize: 13, boxSizing: 'border-box' }} />
      </header>
      {tab === 'home' && <section style={{ padding: 12 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 10px' }}><a href="/vendor" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none', fontSize: 12 }}>🏪 Add Shop →</a><a href="/delivery" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none', fontSize: 12 }}>🛵 Delivery →</a></p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Top Services</b><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#16A34A' }}>See All ({cats.length}) →</span></p>
        <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '0 0 10px' }}>{fCats.slice(0, 6).map((c) => <button key={c.id} onClick={() => setSelCat(selCat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 12, border: '1px solid #E5E7EB', background: '#F3F4F6' }}><span style={{ fontSize: 24, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 11 }}>{c.name_en}</b></button>)}</p>
        <p style={{ display: 'flex', gap: 5, overflowX: 'auto', margin: '0 0 10px' }}>{['Buy New', 'Repairing', 'Parts', 'Rental'].map((t) => <button key={t} onClick={() => setSubF(subF === t ? '' : t)} style={{ padding: '5px 10px', borderRadius: 12, border: '1px solid #ccc', background: subF === t ? '#111' : '#fff', color: subF === t ? '#fff' : '#111', fontSize: 11 }}>{t}</button>)}{['Male', 'Female'].map((g) => <button key={g} onClick={() => setGenF(genF === g ? '' : g)} style={{ padding: '5px 10px', borderRadius: 12, border: '1px solid #ccc', background: genF === g ? '#2563EB' : '#fff', color: genF === g ? '#fff' : '#111', fontSize: 11 }}>{g}</button>)}</p>
        <b>🏪 Stores & Industries ({fShops.length})</b>
        {fShops.map((s) => <a key={s.id} href={'/shop/' + s.id} style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #E5E7EB', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><span><b>{s.shop_name_en}</b><br /><small>{s.category_name} • 📍 {s.area_text}</small></span><span style={{ background: '#16A34A', color: '#fff', padding: '4px 9px', borderRadius: 8, fontSize: 11 }}>Open →</span></a>)}
      </section>}
      {tab === 'cats' && <section style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{fCats.map((c) => <button key={c.id} onClick={() => { setSelCat(c.name_en); setTab('home'); }} style={{ padding: 8, borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff' }}><span style={{ fontSize: 22, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 11 }}>{c.name_en}</b></button>)}</section>}
      {(tab === 'account' || tab === 'cart') && <UserZone tab={tab} userPhone={userPhone} prof={prof} setProf={setProf} orders={orders} reload={() => loadUser(userPhone)} onLogin={() => setOtpStep(true)} onHome={() => setTab('home')} />}
      <FloatingHub isCer={selCat === 'CERAMIC'} onCer={() => { setSelCat(selCat === 'CERAMIC' ? '' : 'CERAMIC'); setTab('home'); }} wallet={prof.wallet_balance} onEarn={() => setEarn(true)} onSos={() => setSos(true)} />
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
