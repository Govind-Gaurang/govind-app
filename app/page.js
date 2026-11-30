'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen, ProfileBox } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import SosModal from '../components/SosModal';
import SocialEarnModal from '../components/SocialEarnModal';
import FloatingHub from '../components/FloatingHub';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [menu, setMenu] = useState(false);
  const [sos, setSos] = useState(false);
  const [earn, setEarn] = useState(false);
  const [userPhone, setUserPhone] = useState('');
  const [otpStep, setOtpStep] = useState(true);
  const [edit, setEdit] = useState(false);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', landmark: '', wallet_balance: 0 });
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
    const { data: o } = await supabase.from('orders').select('*').eq('customer_phone', ph).order('created_at', { ascending: false });
    if (o) setOrders(o);
  }

  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !words.length || words.every((w) => `${c.name_en || ''} ${c.name_gu || ''}`.toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const hay = `${s.shop_name_en || ''} ${s.category_name || ''} ${s.extra_categories || ''} ${s.area_text || ''} ${s.pincode || ''}`.toLowerCase();
    const catOk = !selCat || (selCat === 'CERAMIC' ? /ceramic|tiles|sanitary|industries|marble|hardware/i.test(hay) : hay.includes(selCat.toLowerCase()));
    return catOk && (!subF || s.sub_type === subF) && (!genF || s.gender === genF) && (!words.length || words.every((w) => hay.includes(w))) && (words.length || !prof.pincode || s.delivery_scope === 'city' || s.pincode === prof.pincode);
  });

  const nav = [
    { icon: '🏠', label: 'Home', onClick: () => setTab('home') },
    { icon: '🗂️', label: `All Services (${cats.length})`, onClick: () => setTab('cats') },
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
        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><button onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 10, width: 34, height: 34, fontSize: 18 }}>☰</button><GovindLogo size={32} /><b>Govind 15m • 📍 {prof.area_text || 'Set Area'}</b></span>
          <a href="tel:9327335649" style={{ background: '#fff', color: '#111', padding: '6px 10px', borderRadius: 14, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🎧 Help</a>
        </section>
        <input placeholder='🔍 Search "Pooja Parlour Bhavnagar", "Tiles", "Doctor"...' value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 12, border: 'none', fontSize: 13, boxSizing: 'border-box' }} />
      </header>
      <section style={{ padding: 12 }}>
        {tab === 'home' && <>
          <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 12px' }}><a href="/vendor" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>🏪 Add Your Shop →</a><a href="/delivery" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>🛵 Delivery Partner →</a></p>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><strong>Top Services</strong><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#16A34A', fontWeight: 'bold' }}>See All ({cats.length}) →</span></p>
          <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '0 0 10px' }}>{fCats.slice(0, 6).map((c) => <button key={c.id} onClick={() => setSelCat(selCat === c.name_en ? '' : c.name_en)} style={{ padding: '10px 6px', borderRadius: 14, border: selCat === c.name_en ? '2px solid #16A34A' : '1px solid #E5E7EB', background: '#F3F4F6' }}><span style={{ fontSize: 26, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 11 }}>{c.name_en}</b></button>)}</p>
          <p style={{ display: 'flex', gap: 5, overflowX: 'auto', margin: '0 0 12px' }}>{['Buy New', 'Repairing', 'Parts', 'Rental'].map((t) => <button key={t} onClick={() => setSubF(subF === t ? '' : t)} style={{ padding: '5px 10px', borderRadius: 14, border: '1px solid #D1D5DB', background: subF === t ? '#111' : '#fff', color: subF === t ? '#fff' : '#111', fontSize: 11, fontWeight: 'bold', whiteSpace: 'nowrap' }}>{t}</button>)}{['Male', 'Female'].map((g) => <button key={g} onClick={() => setGenF(genF === g ? '' : g)} style={{ padding: '5px 10px', borderRadius: 14, border: '1px solid #D1D5DB', background: genF === g ? '#2563EB' : '#fff', color: genF === g ? '#fff' : '#111', fontSize: 11, fontWeight: 'bold' }}>{g}</button>)}</p>
          <strong style={{ display: 'block', marginBottom: 8 }}>🏪 Stores & Industries ({fShops.length})</strong>
          {fShops.map((s) => <a key={s.id} href={`/shop/${s.id}`} style={{ background: '#fff', padding: 12, borderRadius: 14, border: '1px solid #E5E7EB', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><span><b>{s.shop_name_en}</b><br /><small style={{ color: '#666' }}>{s.category_name} • 📍 {s.area_text}</small></span><span style={{ background: '#16A34A', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 11 }}>Open →</span></a>)}
        </>}
        {tab === 'cats' && <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{fCats.map((c) => <button key={c.id} onClick={() => { setSelCat(c.name_en); setTab('home'); }} style={{ padding: '10px 6px', borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff' }}><span style={{ fontSize: 24, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 11 }}>{c.name_en}</b></button>)}</p>}
        {tab === 'account' && <>
          <p style={{ background: '#fff', padding: 14, borderRadius: 14, margin: '0 0 10px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between' }}><span><b>Hey, {prof.full_name || userPhone || 'Guest'}</b> • 💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</span>{userPhone ? <button onClick={() => setEdit(!edit)} style={{ background: '#FEF9C3', border: 'none', padding: '5px 10px', borderRadius: 10 }}>Edit</button> : <button onClick={() => setOtpStep(true)} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 10 }}>Login</button>}</p>
          {edit && userPhone && <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEdit(false); loadUser(userPhone); }} />}
          <p style={{ background: '#fff', padding: 12, borderRadius: 14 }}><b>📦 Orders ({orders.length})</b>{orders.map((o) => <span key={o.id} style={{ display: 'block', marginTop: 6, fontSize: 12 }}><b>{o.item_title}</b> • ₹{o.price} • {o.status} • PIN: <b>{o.delivery_pin}</b></span>)}</p>
        </>}
        {tab === 'cart' && <p style={{ background: '#fff', padding: 18, borderRadius: 14, textAlign: 'center' }}>🛒 Your Cart is empty.</p>}
      </section>
      <FloatingHub isCer={selCat === 'CERAMIC'} onCer={() => { setSelCat(selCat === 'CERAMIC' ? '' : 'CERAMIC'); setTab('home'); }} wallet={prof.wallet_balance} onEarn={() => setEarn(true)} onSos={() => setSos(true)} />
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
