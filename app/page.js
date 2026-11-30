'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const [lang, setLang] = useState('en');
  const [pin, setPin] = useState('');
  const [cityInfo, setCityInfo] = useState('');
  const [search, setSearch] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [selCat, setSelCat] = useState('');
  const [showAllCats, setShowAllCats] = useState(false);
  const [trackPhone, setTrackPhone] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  async function handlePin(val) {
    setPin(val);
    if (val.length === 6) {
      const { data } = await supabase.from('pincodes').select('city_name').eq('code', val).maybeSingle();
      setCityInfo(data?.city_name || `Pincode ${val} Active`);
    } else setCityInfo('');
  }

  async function track(e) {
    e.preventDefault();
    const { data } = await supabase.from('orders').select('*').eq('customer_phone', trackPhone).order('created_at', { ascending: false });
    setOrders(data || []);
  }

  const isGu = lang === 'gu';
  const filteredCats = cats.filter((c) => !search || c.name_en?.toLowerCase().includes(search.toLowerCase()) || c.name_gu?.includes(search));
  const visibleCats = showAllCats || search ? filteredCats : filteredCats.slice(0, 12);
  const filteredShops = shops.filter((s) => {
    if (selCat && s.category_name && s.category_name !== selCat) return false;
    const ok = !search || s.shop_name_en?.toLowerCase().includes(search.toLowerCase()) || s.area_text?.toLowerCase().includes(search.toLowerCase()) || s.category_name?.toLowerCase().includes(search.toLowerCase());
    if (!ok) return false;
    if (pin.length === 6 && s.delivery_scope !== 'city') return s.pincode === pin;
    return true;
  });

  const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1px solid #F59E0B', fontSize: 13, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', paddingBottom: 30 }}>
      <header style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#fff', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, background: '#FDE047', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎲</div>
          <div><h1 style={{ margin: 0, fontSize: 19 }}>{isGu ? 'ગોવિંદ (Govind)' : 'Govind'}</h1><p style={{ margin: 0, fontSize: 11 }}>{isGu ? '૧૦૦+ સેવાઓ અને દુકાનો' : 'All India 100+ Services'}</p></div>
        </div>
        <button onClick={() => setLang(isGu ? 'en' : 'gu')} style={{ background: '#fff', color: '#B45309', border: 'none', padding: '5px 10px', borderRadius: 16, fontWeight: 'bold', fontSize: 11 }}>{isGu ? 'English' : 'ગુજરાતી'}</button>
      </header>

      <main style={{ padding: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          <a href="/vendor" style={{ background: 'linear-gradient(135deg, #16A34A, #15803D)', color: '#fff', padding: 12, borderRadius: 14, textDecoration: 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: 18 }}>🏪</div>
            <div style={{ fontWeight: 'bold', fontSize: 13 }}>{isGu ? 'તમારી દુકાન ઉમેરો' : 'Add Your Shop'}</div>
            <div style={{ fontSize: 10, opacity: 0.9 }}>{isGu ? 'રજિસ્ટ્રેશન અને KYC →' : 'Register & Grow →'}</div>
          </a>
          <a href="/delivery" style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', padding: 12, borderRadius: 14, textDecoration: 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: 18 }}>🛵</div>
            <div style={{ fontWeight: 'bold', fontSize: 13 }}>{isGu ? 'ડિલિવરી પાર્ટનર બનો' : 'Join Delivery Boy'}</div>
            <div style={{ fontSize: 10, opacity: 0.9 }}>{isGu ? 'દરરોજ કમાણી કરો →' : 'Earn Daily →'}</div>
          </a>
        </div>

        <div style={{ background: '#fff', padding: 12, borderRadius: 14, marginBottom: 14, border: '1px solid #FDE68A' }}>
          <input type="tel" maxLength={6} placeholder="📍 Enter 6-Digit Pincode (e.g. 364002, 360530)" value={pin} onChange={(e) => handlePin(e.target.value)} style={{ ...inp, marginBottom: 6 }} />
          {cityInfo && <div style={{ fontSize: 12, color: '#16A34A', fontWeight: 'bold', marginBottom: 6 }}>✅ {cityInfo}</div>}
          <input type="text" placeholder="🔍 Search 103 Services, Area or Shops..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, borderColor: '#D1D5DB' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 style={{ fontSize: 15, color: '#78350F', margin: 0 }}>🗂️ Services ({filteredCats.length})</h2>
          {selCat && <button onClick={() => setSelCat('')} style={{ fontSize: 11, color: '#DC2626', background: 'none', border: 'none', fontWeight: 'bold' }}>Clear: {selCat} ✖</button>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
          {visibleCats.map((c) => (
            <button key={c.id} onClick={() => setSelCat(selCat === c.name_en ? '' : c.name_en)} style={{ padding: '10px 6px', borderRadius: 12, border: selCat === c.name_en ? '2px solid #D97706' : '1px solid #FDE68A', background: selCat === c.name_en ? '#FEF3C7' : '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: 22, marginBottom: 4 }}>{c.icon || '🛍️'}</div>
              <div style={{ fontSize: 11, fontWeight: 'bold', color: '#374151' }}>{isGu && c.name_gu ? c.name_gu : c.name_en}</div>
            </button>
          ))}
        </div>
        {!search && filteredCats.length > 12 && (
          <button onClick={() => setShowAllCats(!showAllCats)} style={{ width: '100%', padding: 8, background: '#FEF3C7', color: '#92400E', border: '1px solid #F59E0B', borderRadius: 10, fontSize: 12, fontWeight: 'bold', marginBottom: 14 }}>
            {showAllCats ? '▲ Show Less' : `▼ View All ${filteredCats.length} Services`}
          </button>
        )}

        <h2 style={{ fontSize: 15, color: '#78350F', marginBottom: 8 }}>🏪 Stores & Providers ({filteredShops.length})</h2>
        {filteredShops.map((s) => (
          <a key={s.id} href={`/shop/${s.id}`} style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #FCD34D', textDecoration: 'none', color: '#1F2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div><strong style={{ fontSize: 15, color: '#92400E' }}>{s.shop_name_en} {s.is_featured ? '⭐' : ''}</strong><div style={{ fontSize: 11, color: '#4B5563' }}>{s.category_name || 'Store'} • 📍 {s.area_text || 'All'} ({s.pincode || 'All'})</div></div>
            <span style={{ background: '#D97706', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>Open →</span>
          </a>
        ))}

        <div style={{ background: '#fff', padding: 12, borderRadius: 14, marginTop: 14, border: '1px solid #E5E7EB' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>🛵 Track Order & PIN</h3>
          <form onSubmit={track} style={{ display: 'flex', gap: 6 }}><input type="tel" placeholder="Mobile Number" value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} required style={{ ...inp, flex: 1, padding: 8 }} /><button type="submit" style={{ padding: '8px 12px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>Track</button></form>
          {orders.map((o) => <div key={o.id} style={{ marginTop: 8, padding: 8, background: '#FFFBEB', borderRadius: 8, fontSize: 12 }}><strong>{o.item_title}</strong> (₹{o.price}) • {o.status} • 🔐 PIN: <strong>{o.delivery_pin}</strong></div>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
          <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', textAlign: 'center', padding: 9, borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>📞 Help: 9327335649</a>
          <a href="/admin" style={{ background: '#1F2937', color: '#fff', textAlign: 'center', padding: 9, borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>⚙️ Admin Panel</a>
        </div>
      </main>
    </div>
  );
}
