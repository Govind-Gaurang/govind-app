'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function GujariPage() {
  const [tab, setTab] = useState('shop');
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [f, setF] = useState({ stall_name: '', owner_name: '', phone: '', city_area: '', category: '🥬 Vegetables & Fruits (₹199)', items_list: '', plan_fee: 199, utr_no: '' });

  useEffect(() => { load(); }, []);
  async function load() {
    const { data } = await supabase.from('gujari_stalls').select('*').eq('status', 'approved').order('created_at', { ascending: false });
    if (data) setList(data);
  }

  async function addStall(e) {
    e.preventDefault();
    await supabase.from('gujari_stalls').insert([{ ...f, status: 'approved' }]);
    alert('✅ Registration Successful! Activate your Govind Bank Account for Every Sunday Payout.');
    setTab('shop');
    load();
  }

  const filtered = list.filter((s) => !q || (s.stall_name + ' ' + s.city_area + ' ' + s.items_list).toLowerCase().includes(q.toLowerCase()));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🛒 GOVIND GUJARI BAZAAR (ALL-INDIA)</h3>
        <small style={{ color: '#BAE6FD' }}>Street Carts &amp; No-GST Local Market • ₹199 Registration • Every Sunday Payout</small>
      </header>
      <section style={{ padding: 12 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 10px' }}>
          <span onClick={() => setTab('shop')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'shop' ? '#1E3A8A' : '#fff', color: tab === 'shop' ? '#FACC15' : '#111', border: '1.5px solid #1E3A8A' }}>🛍️ Browse Bazaar ({list.length})</span>
          <span onClick={() => setTab('add')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'add' ? '#111' : '#fff', color: tab === 'add' ? '#FACC15' : '#111', border: '1.5px solid #111' }}>➕ Register Cart/Stall (₹199)</span>
        </p>
        {tab === 'shop' ? (
          <div>
            <input placeholder="🔍 Search area, vendor or item (Banana, Potato, Snacks...)" value={q} onChange={(e) => setQ(e.target.value)} style={inp} />
            {filtered.map((s) => (
              <div key={s.id} style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 8, fontSize: 12 }}>
                <b style={{ fontSize: 14, color: '#1E3A8A' }}>{s.stall_name}</b> <span style={{ background: '#DBEAFE', color: '#1E40AF', padding: '2px 6px', borderRadius: 6, fontSize: 10 }}>{s.category}</span><br />
                <small style={{ color: '#475569' }}>📍 {s.city_area} • Owner: {s.owner_name}</small>
                <p style={{ margin: '6px 0', background: '#F8FAFC', padding: 7, borderRadius: 7 }}><b>Items:</b> {s.items_list}</p>
                <a href={'https://wa.me' + s.phone + '?text=' + encodeURIComponent(`Hello ${s.stall_name}, I want to order from Govind Gujari Bazaar:`)} target="_blank" style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Order Now on WhatsApp →</a>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={addStall} style={{ background: '#fff', border: '1.5px solid #111', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>➕ 2-Minute No-GST Street Vendor Registration (₹199 Only)</b>
            <input placeholder="Cart / Stall Name *" value={f.stall_name} onChange={(e) => setF({ ...f, stall_name: e.target.value })} required style={{ ...inp, marginTop: 7 }} />
            <input placeholder="Owner Full Name *" value={f.owner_name} onChange={(e) => setF({ ...f, owner_name: e.target.value })} required style={inp} />
            <input type="tel" placeholder="10-Digit WhatsApp Mobile *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
            <input placeholder="City / Area / Pincode *" value={f.city_area} onChange={(e) => setF({ ...f, city_area: e.target.value })} required style={inp} />
            <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} style={inp}>
              <option>🥬 Vegetables &amp; Fruits (₹199)</option>
              <option>🥪 Street Food, Tea &amp; Snacks (₹199)</option>
              <option>🏺 Household, Pottery &amp; Cutlery (₹199)</option>
              <option>👕 Local Garments &amp; Footwear (₹199)</option>
            </select>
            <textarea rows={2} placeholder="List your items & prices *" value={f.items_list} onChange={(e) => setF({ ...f, items_list: e.target.value })} required style={inp} />
            <a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=199&cu=INR&tn=Govind%20Gujari%20199" style={{ display: 'block', padding: 9, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>💳 Step 1: Pay ₹199 via Paytm →</a>
            <input placeholder="12-Digit Paytm UTR No *" value={f.utr_no} onChange={(e) => setF({ ...f, utr_no: e.target.value })} required style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✅ Go Live in Gujari Bazaar</button>
          </form>
        )}
      </section>
    </main>
  );
}
