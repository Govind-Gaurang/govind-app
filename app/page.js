'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen, ProfileBox } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [userPhone, setUserPhone] = useState('');
  const [otpStep, setOtpStep] = useState(true);
  const [editProf, setEditProf] = useState(false);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', landmark: '' });
  const [pin, setPin] = useState('');
  const [cityInfo, setCityInfo] = useState('');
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
    if (data) { setProf(data); if (data.pincode) handlePin(data.pincode); }
    const { data: o } = await supabase.from('orders').select('*').eq('customer_phone', ph).order('created_at', { ascending: false });
    if (o) setOrders(o);
  }

  async function handlePin(val) {
    setPin(val);
    if (val.length === 6) {
      const { data } = await supabase.from('pincodes').select('city_name').eq('code', val).maybeSingle();
      setCityInfo(data?.city_name || `Pincode ${val}`);
    } else setCityInfo('');
  }

  const filteredCats = cats.filter((c) => !search || c.name_en?.toLowerCase().includes(search.toLowerCase()) || c.name_gu?.includes(search));
  const filteredShops = shops.filter((s) => (!selCat || !s.category_name || s.category_name === selCat) && (!search || s.shop_name_en?.toLowerCase().includes(search.toLowerCase()) || s.area_text?.toLowerCase().includes(search.toLowerCase())) && (pin.length !== 6 || s.delivery_scope === 'city' || s.pincode === pin));
  const inp = { width: '100%', padding: 9, borderRadius: 10, border: '1px solid #D1D5DB', fontSize: 13, boxSizing: 'border-box', marginBottom: 7 };

  if (otpStep) return <OtpScreen onSuccess={(ph) => { setUserPhone(ph); setOtpStep(false); loadUser(ph); }} onSkip={() => setOtpStep(false)} />;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 75 }}>
      <header style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', padding: '10px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <strong style={{ fontSize: 17 }}>🎲 Govind</strong>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span onClick={() => setTab('account')} style={{ fontSize: 11, background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: 12 }}>📍 {prof.area_text || cityInfo || 'Location ▾'}</span>
            <a href="tel:9327335649" style={{ fontSize: 11, background: '#fff', color: '#1D4ED8', padding: '4px 9px', borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}>🎧 Help</a>
          </div>
        </div>
        <input type="text" placeholder="🔍 Search 103 Services, Area or Shops..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, marginBottom: 0, background: '#fff', border: 'none' }} />
      </header>

      <main style={{ padding: 12 }}>
        {tab === 'home' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <a href="/vendor" style={{ background: '#16A34A', color: '#fff', padding: 10, borderRadius: 12, textDecoration: 'none' }}><div style={{ fontWeight: 'bold', fontSize: 13 }}>🏪 Add Your Shop</div><div style={{ fontSize: 10 }}>Register & Grow →</div></a>
              <a href="/delivery" style={{ background: '#D97706', color: '#fff', padding: 10, borderRadius: 12, textDecoration: 'none' }}><div style={{ fontWeight: 'bold', fontSize: 13 }}>🛵 Join Delivery Boy</div><div style={{ fontSize: 10 }}>Earn Daily →</div></a>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><strong style={{ fontSize: 14 }}>Top Services</strong><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#2563EB', fontWeight: 'bold' }}>See All ({cats.length}) →</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 14 }}>
              {filteredCats.slice(0, 8).map((c) => <button key={c.id} onClick={() => setSelCat(selCat === c.name_en ? '' : c.name_en)} style={{ padding: '8px 4px', borderRadius: 10, border: selCat === c.name_en ? '2px solid #2563EB' : '1px solid #E5E7EB', background: '#fff', textAlign: 'center' }}><div style={{ fontSize: 20 }}>{c.icon || '🛍️'}</div><div style={{ fontSize: 10, fontWeight: 'bold', marginTop: 2 }}>{c.name_en}</div></button>)}
            </div>
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>🏪 Nearby Stores ({filteredShops.length})</strong>
            {filteredShops.map((s) => <a key={s.id} href={`/shop/${s.id}`} style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #E5E7EB', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div><strong style={{ fontSize: 14 }}>{s.shop_name_en} {s.is_featured ? '⭐' : ''}</strong><div style={{ fontSize: 11, color: '#6B7280' }}>{s.category_name || 'Store'} • 📍 {s.area_text} ({s.pincode})</div></div><span style={{ background: '#2563EB', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>Open →</span></a>)}
          </>
        )}

        {tab === 'cats' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {filteredCats.map((c) => <button key={c.id} onClick={() => { setSelCat(c.name_en); setTab('home'); }} style={{ padding: '10px 6px', borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff', textAlign: 'center' }}><div style={{ fontSize: 22 }}>{c.icon || '🛍️'}</div><div style={{ fontSize: 11, fontWeight: 'bold', marginTop: 4 }}>{c.name_en}</div></button>)}
          </div>
        )}

        {tab === 'account' && (
          <div>
            <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 10, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><strong style={{ fontSize: 16 }}>Hey, {prof.full_name || userPhone || 'Guest'}</strong><div style={{ fontSize: 12, color: '#6B7280' }}>📍 {prof.address || 'No address saved'} {prof.pincode}</div></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <a href="tel:9327335649" style={{ background: '#F1F5F9', color: '#111', padding: '6px 10px', borderRadius: 16, textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>🎧 Help</a>
                {userPhone ? <button onClick={() => setEditProf(!editProf)} style={{ background: '#EFF6FF', color: '#2563EB', border: 'none', padding: '6px 10px', borderRadius: 16, fontWeight: 'bold', fontSize: 12 }}>Edit</button> : <button onClick={() => setOtpStep(true)} style={{ background: '#2563EB', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 16, fontWeight: 'bold', fontSize: 12 }}>Login</button>}
              </div>
            </div>
            {editProf && userPhone && <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEditProf(false); loadUser(userPhone); }} />}
            <div style={{ background: '#fff', padding: 12, borderRadius: 14 }}>
              <strong style={{ fontSize: 14 }}>📦 My Orders ({orders.length})</strong>
              {orders.length === 0 ? <p style={{ fontSize: 12, color: '#6B7280' }}>No orders yet.</p> : orders.map((o) => <div key={o.id} style={{ marginTop: 8, padding: 8, background: '#F8FAFC', borderRadius: 8, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} • {o.status} • 🔐 PIN: <b>{o.delivery_pin}</b></div>)}
            </div>
          </div>
        )}

        {tab === 'cart' && (
          <div style={{ background: '#fff', padding: 18, borderRadius: 14, textAlign: 'center' }}>
            <div style={{ fontSize: 36 }}>🛒</div>
            <h4>Your Cart</h4>
            <p style={{ fontSize: 12, color: '#6B7280' }}>Open any Store from Home to add items and checkout!</p>
            <button onClick={() => setTab('home')} style={{ background: '#2563EB', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 8, fontWeight: 'bold' }}>Browse Stores →</button>
          </div>
        )}
      </main>
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </div>
  );
}
