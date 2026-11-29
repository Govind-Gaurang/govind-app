'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [cityEn, setCityEn] = useState('');
  const [areaEn, setAreaEn] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catType, setCatType] = useState('product');
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shops, setShops] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (unlocked) loadAll();
  }, [unlocked]);

  async function loadAll() {
    const { data: c } = await supabase.from('cities').select('*').order('created_at', { ascending: false });
    const { data: cat } = await supabase.from('categories').select('*');
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    if (c) setCities(c);
    if (cat) setCategories(cat);
    if (s) setShops(s);
  }

  async function addCity(e) {
    e.preventDefault();
    const { error } = await supabase.from('cities').insert([{
      city_name_en: cityEn,
      city_name_gu: cityEn,
      area_name_en: areaEn,
      area_name_gu: areaEn,
      is_active: true
    }]);
    if (error) setMsg(error.message);
    else {
      setCityEn('');
      setAreaEn('');
      setMsg('✅ City Added!');
      loadAll();
    }
  }

  async function addCategory(e) {
    e.preventDefault();
    const { error } = await supabase.from('categories').insert([{
      name_en: catEn,
      name_gu: catEn,
      type: catType
    }]);
    if (error) setMsg(error.message);
    else {
      setCatEn('');
      setMsg('✅ Category Added!');
      loadAll();
    }
  }

  async function approveShop(id) {
    await supabase.from('shops').update({ status: 'approved' }).eq('id', id);
    loadAll();
  }

  if (!unlocked) {
    return (
      <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', padding: '20px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#B45309', fontWeight: 'bold' }}>← Home</a>
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '16px', marginTop: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ marginTop: 0 }}>⚙️ Super Admin Login</h2>
          <p style={{ fontSize: '14px', color: '#4B5563' }}>Enter Admin PIN (Default: 1234)</p>
          <input type="password" placeholder="Enter PIN" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', textAlign: 'center', fontSize: '18px', boxSizing: 'border-box' }} />
          <button onClick={() => pin === '1234' ? setUnlocked(true) : alert('Wrong PIN')} style={{ width: '100%', padding: '12px', backgroundColor: '#1F2937', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>
            Unlock Admin Panel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', padding: '16px', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#B45309', fontWeight: 'bold' }}>← Home</a>
        <h1 style={{ margin: 0, fontSize: '18px' }}>⚙️ Govind Admin</h1>
      </div>

      {msg && <p style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '10px', borderRadius: '8px', fontWeight: 'bold' }}>{msg}</p>}

      <form onSubmit={addCity} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px' }}>
        <h3 style={{ marginTop: 0, fontSize: '16px' }}>📍 Add City / Area (All India)</h3>
        <input type="text" placeholder="City Name (e.g. Bhavnagar, Mumbai)" value={cityEn} onChange={(e) => setCityEn(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
        <input type="text" placeholder="Area Name (e.g. Waghawadi Road, All Areas)" value={areaEn} onChange={(e) => setAreaEn(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#D97706', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
          + Add City
        </button>
        <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '8px' }}>Active Cities: {cities.length}</p>
      </form>

      <form onSubmit={addCategory} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px' }}>
        <h3 style={{ marginTop: 0, fontSize: '16px' }}>🗂️ Add Category</h3>
        <input type="text" placeholder="Category Name (e.g. Grocery, Salon, Plumber)" value={catEn} onChange={(e) => setCatEn(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
        <select value={catType} onChange={(e) => setCatType(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB' }}>
          <option value="product">Product Shop</option>
          <option value="service">Service Provider</option>
        </select>
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
          + Add Category
        </button>
        <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '8px' }}>Total Categories: {categories.length}</p>
      </form>

      <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px' }}>
        <h3 style={{ marginTop: 0, fontSize: '16px' }}>🏪 Shops Approval ({shops.length})</h3>
        {shops.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F3F4F6' }}>
            <div>
              <strong>{s.shop_name_en}</strong><br />
              <span style={{ fontSize: '12px', color: '#6B7280' }}>{s.whatsapp_number} • {s.status}</span>
            </div>
            {s.status !== 'approved' && (
              <button onClick={() => approveShop(s.id)} style={{ backgroundColor: '#16A34A', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '8px', fontWeight: 'bold' }}>
                Approve
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
