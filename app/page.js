'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const PIN_MAP = {
  '364': 'Bhavnagar, Gujarat', '380': 'Ahmedabad, Gujarat', '395': 'Surat, Gujarat',
  '390': 'Vadodara, Gujarat', '360': 'Rajkot, Gujarat', '361': 'Jamnagar, Gujarat',
  '362': 'Junagadh, Gujarat', '370': 'Kutch / Bhuj, Gujarat', '382': 'Gandhinagar, Gujarat',
  '384': 'Mehsana, Gujarat', '385': 'Palanpur, Gujarat', '387': 'Nadiad, Gujarat',
  '388': 'Anand, Gujarat', '392': 'Bharuch, Gujarat', '396': 'Valsad / Vapi, Gujarat',
  '400': 'Mumbai, Maharashtra', '411': 'Pune, Maharashtra', '110': 'New Delhi, Delhi',
  '302': 'Jaipur, Rajasthan', '452': 'Indore, Madhya Pradesh', '560': 'Bengaluru, Karnataka'
};

export default function HomePage() {
  const [lang, setLang] = useState('en');
  const [pin, setPin] = useState('');
  const [cityInfo, setCityInfo] = useState('');
  const [search, setSearch] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [selCat, setSelCat] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  function handlePin(val) {
    setPin(val);
    if (val.length === 6) {
      const prefix = val.slice(0, 3);
      setCityInfo(PIN_MAP[prefix] || `Pincode ${val} (All India Active)`);
    } else setCityInfo('');
  }

  async function track(e) {
    e.preventDefault();
    const { data } = await supabase.from('orders').select('*').eq('customer_phone', trackPhone).order('created_at', { ascending: false });
    setOrders(data || []);
  }

  const isGu = lang === 'gu';
  const filtered = shops.filter((s) => {
    const ok = !search || s.shop_name_en?.toLowerCase().includes(search.toLowerCase()) || s.area_text?.toLowerCase().includes(search.toLowerCase());
    if (!ok) return false;
    if (pin.length === 6 && s.delivery_scope !== 'city') return s.pincode === pin;
    return true;
  });

  const inp = { width: '100%', padding: 11, borderRadius: 10, border: '1px solid #F59E0B', fontSize: 14, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', paddingBottom: 40 }}>
      <header style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#fff', padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 42, height: 42, background: '#FDE047', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '3px 3px 0 #92400E' }}>🎲</div>
          <div><h1 style={{ margin: 0, fontSize: 20 }}>{isGu ? 'ગોવિંદ (Govind)' : 'Govind'}</h1><p style={{ margin: 0, fontSize: 11 }}>{isGu ? '૧૦૦+ સેવાઓ અને દુકાનો' : 'All India 100+ Services'}</p></div>
        </div>
        <button onClick={() => setLang(isGu ? 'en' : 'gu')} style={{ background: '#fff', color: '#B45309', border: 'none', padding: '6px 12px', borderRadius: 20, fontWeight: 'bold', fontSize: 12 }}>{isGu ? 'English' : 'ગુજરાતી'}</button>
      </header>
      <main style={{ padding: 16 }}>
        <div style={{ background: '#fff', padding: 14, borderRadius: 16, marginBottom: 14, border: '1px solid #FDE68A' }}>
          <label style={{ fontWeight: 'bold', fontSize: 14, color: '#92400E', display: 'block', marginBottom: 6 }}>📍 6-Digit Pincode (All India):</label>
          <input type="tel" maxLength={6} placeholder="e.g. 364001 (Bhavnagar)" value={pin} onChange={(e) => handlePin(e.target.value)} style={{ ...inp, marginBottom: 8 }} />
          {cityInfo && <div style={{ fontSize: 13, color: '#16A34A', fontWeight: 'bold', marginBottom: 8 }}>✅ {cityInfo}</div>}
          <input type="text" placeholder="🔍 Search Shop, Grocery, Clothes..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, borderColor: '#D1D5DB' }} />
        </div>
        <h2 style={{ fontSize: 16, color: '#78350F', marginBottom: 8 }}>🗂️ Services ({cats.length})</h2>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 14 }}>
          <button onClick={() => setSelCat('')} style={{ padding: '8px 14px', borderRadius: 20, border: 'none', background: !selCat ? '#D97706' : '#fff', color: !selCat ? '#fff' : '#333', fontWeight: 'bold', whiteSpace: 'nowrap' }}>All</button>
          {cats.map((c) => <button key={c.id} onClick={() => setSelCat(c.name_en)} style={{ padding: '8px 14px', borderRadius: 20, border: '1px solid #FCD34D', background: selCat === c.name_en ? '#D97706' : '#fff', color: selCat === c.name_en ? '#fff' : '#333', fontWeight: 'bold', whiteSpace: 'nowrap' }}>{c.icon || '🛍️'} {c.name_en}</button>)}
        </div>
        <h2 style={{ fontSize: 16, color: '#78350F', marginBottom: 8 }}>🏪 Stores ({filtered.length})</h2>
        {filtered.map((s) => (
          <a key={s.id} href={`/shop/${s.id}`} style={{ background: '#fff', padding: 14, borderRadius: 14, border: '1px solid #FCD34D', textDecoration: 'none', color: '#1F2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div><strong style={{ fontSize: 16, color: '#92400E' }}>{s.shop_name_en} {s.is_featured ? '⭐' : ''}</strong><div style={{ fontSize: 12, color: '#4B5563' }}>📍 {s.area_text || 'All'} ({s.pincode || 'All'})</div></div>
            <span style={{ background: '#D97706', color: '#fff', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>Open →</span>
          </a>
        ))}
        <div style={{ background: '#fff', padding: 16, borderRadius: 16, marginTop: 16 }}>
          <h3 style={{ marginTop: 0, fontSize: 16 }}>🛵 Track Order & PIN</h3>
          <form onSubmit={track} style={{ display: 'flex', gap: 8 }}><input type="tel" placeholder="Mobile Number" value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} required style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ccc' }} /><button type="submit" style={{ padding: '10px 14px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8 }}>Track</button></form>
          {orders.map((o) => <div key={o.id} style={{ marginTop: 8, padding: 10, background: '#FFFBEB', borderRadius: 8, fontSize: 13 }}><strong>{o.item_title}</strong> (₹{o.price}) • {o.status} • 🔐 PIN: <strong>{o.delivery_pin}</strong>{o.delivery_boy_name && <div>🛵 {o.delivery_boy_name} ({o.delivery_boy_phone})</div>}</div>)}
        </div>
        <div style={{ background: '#FEF3C7', padding: 16, borderRadius: 16, marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', textAlign: 'center', padding: 12, borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}>📞 Customer Support: 9327335649</a>
          <a href="/vendor" style={{ background: '#D97706', color: '#fff', textAlign: 'center', padding: 12, borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}>🏪 Vendor Login</a>
          <a href="/delivery" style={{ background: '#2563EB', color: '#fff', textAlign: 'center', padding: 12, borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}>🛵 Delivery Boy Login</a>
          <a href="/admin" style={{ background: '#1F2937', color: '#fff', textAlign: 'center', padding: 12, borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}>⚙️ Super Admin Panel</a>
        </div>
      </main>
    </div>
  );
}
