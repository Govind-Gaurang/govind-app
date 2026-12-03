'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function GujariPage() {
  const [tab, setTab] = useState('shop');
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [f, setF] = useState({ stall_name: '', owner_name: '', phone: '', city_area: '', category: '🥬 શાકભાજી / ફળ (₹199)', items_list: '', plan_fee: 199, utr_no: '' });

  useEffect(() => { load(); }, []);
  async function load() {
    const { data } = await supabase.from('gujari_stalls').select('*').eq('status', 'approved').order('created_at', { ascending: false });
    if (data) setList(data);
  }

  async function addStall(e) {
    e.preventDefault();
    await supabase.from('gujari_stalls').insert([{ ...f, status: 'approved' }]);
    alert('✅ રજિસ્ટ્રેશન સફળ! દર રવિવારે (Sunday) પેમેન્ટ માટે તમારું Govind Bank ખાતું એક્ટિવ કરી લેજો.');
    setTab('shop');
    load();
  }

  const filtered = list.filter((s) => !q || (s.stall_name + ' ' + s.city_area + ' ' + s.items_list).toLowerCase().includes(q.toLowerCase()));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#78350F,#D97706)', color: '#FEF08A', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🛒 GOVIND ગુજરી બજાર (GUJARI BAZAAR)</h3>
        <small style={{ color: '#FEF9C3' }}>No-GST લારી &amp; દુકાન બજાર • ₹199 / ₹499 જોડાઓ • Every Sunday Payout</small>
      </header>
      <section style={{ padding: 12 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 10px' }}>
          <span onClick={() => setTab('shop')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'shop' ? '#D97706' : '#fff', color: tab === 'shop' ? '#fff' : '#111', border: '1.5px solid #D97706' }}>🛍️ બજાર જુઓ ({list.length})</span>
          <span onClick={() => setTab('add')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'add' ? '#111' : '#fff', color: tab === 'add' ? '#FACC15' : '#111', border: '1.5px solid #111' }}>➕ વેપારી જોડો (₹199/₹499)</span>
        </p>
        {tab === 'shop' ? (
          <div>
            <input placeholder="🔍 વિસ્તાર કે વસ્તુ શોધો (બટાકા, કેળા, નાસ્તો, કપડાં)..." value={q} onChange={(e) => setQ(e.target.value)} style={inp} />
            {filtered.map((s) => (
              <div key={s.id} style={{ background: '#fff', border: '1.5px solid #F59E0B', borderRadius: 12, padding: 11, marginBottom: 8, fontSize: 12 }}>
                <b style={{ fontSize: 14, color: '#78350F' }}>{s.stall_name}</b> <span style={{ background: '#FEF3C7', padding: '2px 6px', borderRadius: 6, fontSize: 10 }}>{s.category}</span><br />
                <small style={{ color: '#475569' }}>📍 {s.city_area} • માલિક: {s.owner_name}</small>
                <p style={{ margin: '6px 0', background: '#FFFBEB', padding: 7, borderRadius: 7 }}><b>સામાન:</b> {s.items_list}</p>
                <a href={'https://wa.me' + s.phone + '?text=' + encodeURIComponent(`નમસ્તે ${s.stall_name}, Govind ગુજરી બજાર પરથી ઓર્ડર આપવો છે:`)} target="_blank" style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 સીધો ઓર્ડર કરો →</a>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={addStall} style={{ background: '#fff', border: '1.5px solid #111', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>➕ 2-Minute વેપારી રજિસ્ટ્રેશન (Unlocks Govind Brand B2B Store)</b>
            <select value={f.plan_fee} onChange={(e) => setF({ ...f, plan_fee: Number(e.target.value) })} style={{ ...inp, marginTop: 7 }}>
              <option value={199}>🛒 ₹199 — રેકડી / શાકભાજી / ફળ / No-GST લારી</option>
              <option value={499}>🏪 ₹499 — દુકાન + Govind Brand B2B Stock Access</option>
            </select>
            <input placeholder="લારી / દુકાનનું નામ *" value={f.stall_name} onChange={(e) => setF({ ...f, stall_name: e.target.value })} required style={inp} />
            <input placeholder="માલિકનું નામ *" value={f.owner_name} onChange={(e) => setF({ ...f, owner_name: e.target.value })} required style={inp} />
            <input type="tel" placeholder="10-Digit WhatsApp મોબાઇલ *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
            <input placeholder="વિસ્તાર / શહેર *" value={f.city_area} onChange={(e) => setF({ ...f, city_area: e.target.value })} required style={inp} />
            <textarea rows={2} placeholder="તમારો સામાન અને ભાવ લખો *" value={f.items_list} onChange={(e) => setF({ ...f, items_list: e.target.value })} required style={inp} />
            <a href={`upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${f.plan_fee}&cu=INR&tn=Govind%20Partner%20${f.plan_fee}`} style={{ display: 'block', padding: 9, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>💳 Step 1: Pay ₹{f.plan_fee} via Paytm →</a>
            <input placeholder="12-Digit Paytm UTR No *" value={f.utr_no} onChange={(e) => setF({ ...f, utr_no: e.target.value })} required style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✅ Join &amp; Start Selling</button>
          </form>
        )}
      </section>
    </main>
  );
}
