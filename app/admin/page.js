'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [cat, setCat] = useState({ name: '', icon: '🛍️', mode: 'product' });
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { if (ok) load(); }, [ok]);
  async function load() {
    const { data: c } = await supabase.from('categories').select('*');
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (c) setCats(c); if (s) setShops(s); if (o) setOrders(o);
  }

  async function addCat(e) {
    e.preventDefault();
    await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: cat.mode, type: cat.mode }]);
    setCat({ name: '', icon: '🛍️', mode: 'product' }); setMsg('✅ Service/Category Added!'); load();
  }

  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' };

  if (!ok) return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 20 }}>
      <a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a>
      <div style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 20, textAlign: 'center' }}>
        <h3>⚙️ Super Admin Login</h3>
        <input type="password" placeholder="Admin PIN (1234)" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, textAlign: 'center' }} />
        <button onClick={() => (pin === '1234' ? setOk(true) : alert('Wrong PIN'))} style={{ width: '100%', padding: 12, background: '#1F2937', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock</button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 16, paddingBottom: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a>
        <strong>⚙️ Govind Super Admin</strong>
      </div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontWeight: 'bold' }}>{msg}</div>}
      <form onSubmit={addCat} style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>🗂️ Add 100+ Services / Categories ({cats.length})</h4>
        <input placeholder="Service Name (e.g. Grocery, Clothes, AC Repair)" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} />
        <input placeholder="Emoji Icon (e.g. 👕, 🥦, 🔧, 💇)" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} />
        <select value={cat.mode} onChange={(e) => setCat({ ...cat, mode: e.target.value })} style={inp}>
          <option value="product">🛍️ Product Store</option>
          <option value="service">🛠️ Home Service (Time Slot)</option>
        </select>
        <button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>+ Add Service</button>
      </form>
      <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>🏪 Manage Stores ({shops.length})</h4>
        {shops.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: 13 }}>
            <div><strong>{s.shop_name_en}</strong><br /><small>{s.pincode || 'All'} • {s.status}</small></div>
            <div style={{ display: 'flex', gap: 6 }}>
              {s.status !== 'approved' && <button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: 6 }}>Approve</button>}
              <button onClick={async () => { await supabase.from('shops').update({ is_featured: !s.is_featured }).eq('id', s.id); load(); }} style={{ background: s.is_featured ? '#F59E0B' : '#E5E7EB', border: 'none', padding: '6px 8px', borderRadius: 6 }}>⭐</button>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', padding: 14, borderRadius: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>📊 Total All-India Orders: {orders.length}</h4>
      </div>
    </div>
  );
}
