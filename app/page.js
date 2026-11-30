'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen, ProfileBox } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [menu, setMenu] = useState(false);
  const [userPhone, setUserPhone] = useState('');
  const [otpStep, setOtpStep] = useState(true);
  const [editProf, setEditProf] = useState(false);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', landmark: '' });
  const [search, setSearch] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [selCat, setSelCat] = useState('');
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

  const fCats = cats.filter((c) => !search || c.name_en?.toLowerCase().includes(search.toLowerCase()));
  const fShops = shops.filter((s) => (!selCat || !s.category_name || s.category_name === selCat) && (!search || s.shop_name_en?.toLowerCase().includes(search.toLowerCase())) && (!prof.pincode || s.delivery_scope === 'city' || s.pincode === prof.pincode));
  const nav = [
    { icon: '🏠', label: 'Home', onClick: () => setTab('home') },
    { icon: '🗂️', label: `All Services (${cats.length})`, onClick: () => setTab('cats') },
    { icon: '🏪', label: 'Add Your Shop', href: '/vendor' },
    { icon: '🛵', label: 'Delivery Partner', href: '/delivery' },
    { icon: '👤', label: 'My Profile & Orders', onClick: () => setTab('account') },
    { icon: '🎧', label: 'Help & Support', href: 'tel:9327335649' }
  ];

  if (otpStep) return <OtpScreen onSuccess={(ph) => { setUserPhone(ph); setOtpStep(false); loadUser(ph); }} onSkip={() => setOtpStep(false)} />;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 75 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <header style={{ background: 'linear-gradient(180deg, #FACC15, #FEF08A)', color: '#111', padding: '12px 14px 16px', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 10, width: 34, height: 34, fontSize: 18 }}>☰</button>
            <GovindLogo size={32} />
            <div><div style={{ fontSize: 13, fontWeight: 900 }}>Govind <span style={{ fontSize: 10, background: '#111', color: '#FACC15', padding: '1px 6px', borderRadius: 6 }}>15 MIN</span></div><div onClick={() => setTab('account')} style={{ fontSize: 11, fontWeight: 'bold' }}>📍 {prof.area_text || 'Set Area'} ▾</div></div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}><a href="tel:9327335649" style={{ background: '#fff', color: '#111', padding: '6px 10px', borderRadius: 16, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🎧 Help</a><button onClick={() => setTab('account')} style={{ width: 34, height: 34, borderRadius: '50%', background: '#111', color: '#fff', border: 'none' }}>👤</button></div>
        </div>
        <input placeholder='🔍 Search "Grocery", "Milk", "AC Repair"...' value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 12, border: 'none', fontSize: 13, boxSizing: 'border-box' }} />
      </header>
      <main style={{ padding: 12 }}>
        {tab === 'home' && <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <a href="/vendor" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none' }}><div style={{ fontWeight: 900, fontSize: 12 }}>🏪 Add Your Shop</div><div style={{ fontSize: 10 }}>List & grow →</div></a>
            <a href="/delivery" style={{ background: '#FEF9C3', border: '1px solid #FACC15', color: '#111', padding: 10, borderRadius: 14, textDecoration: 'none' }}><div style={{ fontWeight: 900, fontSize: 12 }}>🛵 Delivery Partner</div><div style={{ fontSize: 10 }}>Earn daily →</div></a>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><strong>Top Services</strong><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#16A34A', fontWeight: 'bold' }}>See All ({cats.length}) →</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
            {fCats.slice(0, 6).map((c) => <button key={c.id} onClick={() => setSelCat(selCat === c.name_en ? '' : c.name_en)} style={{ padding: '10px 6px', borderRadius: 14, border: selCat === c.name_en ? '2px solid #16A34A' : '1px solid #E5E7EB', background: '#F3F4F6' }}><div style={{ fontSize: 26 }}>{c.icon || '🛍️'}</div><div style={{ fontSize: 11, fontWeight: 'bold', marginTop: 4 }}>{c.name_en}</div></button>)}
          </div>
          <strong style={{ display: 'block', marginBottom: 8 }}>🏪 Stores Near You ({fShops.length})</strong>
          {fShops.map((s) => <a key={s.id} href={`/shop/${s.id}`} style={{ background: '#fff', padding: 12, borderRadius: 14, border: '1px solid #E5E7EB', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div><strong>{s.shop_name_en}</strong><div style={{ fontSize: 11, color: '#666' }}>{s.category_name} • 📍 {s.area_text} ({s.pincode})</div></div><span style={{ background: '#16A34A', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 11 }}>Shop →</span></a>)}
        </>}
        {tab === 'cats' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{fCats.map((c) => <button key={c.id} onClick={() => { setSelCat(c.name_en); setTab('home'); }} style={{ padding: '10px 6px', borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff' }}><div style={{ fontSize: 24 }}>{c.icon || '🛍️'}</div><div style={{ fontSize: 11, fontWeight: 'bold' }}>{c.name_en}</div></button>)}</div>}
        {tab === 'account' && <>
          <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 10, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><strong>Hey, {prof.full_name || userPhone || 'Guest'}</strong><div style={{ fontSize: 12, color: '#666' }}>📍 {prof.address || 'No address'} {prof.pincode}</div></div>
            {userPhone ? <button onClick={() => setEditProf(!editProf)} style={{ background: '#FEF9C3', border: 'none', padding: '6px 10px', borderRadius: 12, fontWeight: 'bold', fontSize: 12 }}>Edit</button> : <button onClick={() => setOtpStep(true)} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 12, fontSize: 12 }}>Login</button>}
          </div>
          {editProf && userPhone && <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEditProf(false); loadUser(userPhone); }} />}
          <div style={{ background: '#fff', padding: 12, borderRadius: 14 }}><strong>📦 Order History ({orders.length})</strong>{orders.map((o) => <div key={o.id} style={{ marginTop: 8, padding: 8, background: '#F8FAFC', borderRadius: 8, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} • {o.status} • PIN: <b>{o.delivery_pin}</b></div>)}</div>
        </>}
        {tab === 'cart' && <div style={{ background: '#fff', padding: 18, borderRadius: 14, textAlign: 'center' }}><div style={{ fontSize: 36 }}>🛒</div><h4>Your Cart</h4><button onClick={() => setTab('home')} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 8, fontWeight: 'bold' }}>Browse Stores →</button></div>}
      </main>
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </div>
  );
}
