'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const [lang, setLang] = useState('en');
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shops, setShops] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [myOrders, setMyOrders] = useState([]);

  useEffect(() => {
    async function loadData() {
      const { data: cityData } = await supabase.from('cities').select('*').eq('is_active', true);
      const { data: catData } = await supabase.from('categories').select('*');
      const { data: shopData } = await supabase.from('shops').select('*').eq('status', 'approved');
      if (cityData) setCities(cityData);
      if (catData) setCategories(catData);
      if (shopData) setShops(shopData);
    }
    loadData();
  }, []);

  async function trackMyOrders(e) {
    e.preventDefault();
    const { data } = await supabase.from('orders').select('*').eq('customer_phone', trackPhone).order('created_at', { ascending: false });
    setMyOrders(data || []);
  }

  const isGu = lang === 'gu';
  const filteredShops = selectedCity ? shops.filter((s) => s.city_id === selectedCity) : shops;

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', paddingBottom: '40px' }}>
      <header style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottomLeftRadius: '20px', borderBottomRightRadius: '20px', boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', background: 'linear-gradient(145deg, #FDE047, #EAB308)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '3px 3px 0px #92400E', border: '2px solid #FEF08A' }}>
            🎲
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '800' }}>{isGu ? 'ગોવિંદ (Govind)' : 'Govind'}</h1>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.95 }}>{isGu ? 'આપણું શહેર, આપણી દુકાન' : 'All India Local Shops & Services'}</p>
          </div>
        </div>
        <button onClick={() => setLang(isGu ? 'en' : 'gu')} style={{ backgroundColor: 'white', color: '#B45309', border: 'none', padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '13px' }}>
          {isGu ? 'English' : 'ગુજરાતી'}
        </button>
      </header>

      <main style={{ padding: '16px' }}>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '16px', border: '1px solid #FDE68A' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#92400E', fontSize: '15px' }}>
            📍 {isGu ? 'તમારું શહેર પસંદ કરો:' : 'Select Your City (All India):'}
          </label>
          <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #F59E0B', fontSize: '15px', backgroundColor: '#FFFBEB', fontWeight: '600' }}>
            <option value="">{isGu ? '-- બધા શહેરો (All India) --' : '-- All Cities (All India) --'}</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.city_name_en} {c.area_name_en ? `- ${c.area_name_en}` : ''}</option>
            ))}
          </select>
        </div>

        <h2 style={{ fontSize: '17px', color: '#78350F', marginBottom: '10px' }}>
          🏪 {isGu ? `દુકાનો અને સેવાઓ (${filteredShops.length})` : `Select Shop / Store (${filteredShops.length})`}
        </h2>
        {filteredShops.length === 0 ? (
          <p style={{ backgroundColor: 'white', padding: '14px', borderRadius: '12px', fontSize: '14px', color: '#6B7280' }}>
            No approved shops in this city yet. Vendors can register below!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            {filteredShops.map((s) => (
              <a key={s.id} href={`/shop/${s.id}`} style={{ backgroundColor: 'white', padding: '14px', borderRadius: '14px', border: '1px solid #FCD34D', textDecoration: 'none', color: '#1F2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#92400E' }}>{s.shop_name_en}</div>
                  <div style={{ fontSize: '12px', color: '#4B5563', marginTop: '2px' }}>📞 {s.whatsapp_number} • Verified Store ✅</div>
                </div>
                <span style={{ backgroundColor: '#D97706', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold' }}>Visit →</span>
              </a>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: '17px', color: '#78350F', marginBottom: '10px' }}>
          🗂️ {isGu ? 'શ્રેણીઓ (Categories)' : 'Browse Categories'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
          {categories.map((cat) => (
            <div key={cat.id} style={{ backgroundColor: 'white', padding: '12px', borderRadius: '12px', border: '1px solid #FCD34D', textAlign: 'center', fontWeight: 'bold', fontSize: '14px' }}>
              {cat.type === 'service' ? '🛠️' : '🛍️'} {cat.name_en}
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px', border: '1px solid #E5E7EB' }}>
          <h3 style={{ marginTop: 0, fontSize: '16px', color: '#1F2937' }}>🚚 Track My Order & Delivery Boy</h3>
          <form onSubmit={trackMyOrders} style={{ display: 'flex', gap: '8px' }}>
            <input type="tel" placeholder="Enter your mobile number" value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #D1D5DB' }} />
            <button type="submit" style={{ padding: '10px 14px', backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Check</button>
          </form>
          {myOrders.map((o) => (
            <div key={o.id} style={{ marginTop: '10px', padding: '10px', backgroundColor: '#F9FAFB', borderRadius: '8px', fontSize: '13px' }}>
              <strong>{o.item_title}</strong> (₹{o.price}) — Status: <strong style={{ color: '#D97706' }}>{o.status}</strong>
              {o.delivery_boy_name && <div>🛵 Delivery Partner: <strong>{o.delivery_boy_name}</strong> ({o.delivery_boy_phone})</div>}
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: '#FEF3C7', padding: '16px', borderRadius: '16px', border: '1px dashed #F59E0B' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#92400E' }}>🚀 Govind Support & Network</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <a href="tel:9327335649" style={{ display: 'block', backgroundColor: '#16A34A', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
              📞 Customer Care & Help: 9327335649
            </a>
            <a href="/vendor" style={{ display: 'block', backgroundColor: '#D97706', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px' }}>
              🏪 Vendor Login / Create Shop
            </a>
            <a href="/admin" style={{ display: 'block', backgroundColor: '#1F2937', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
              ⚙️ Super Admin Panel
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
