'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [cfg, setCfg] = useState({ upi_id: '', bank_name: '', account_no: '', ifsc_code: '', shop_fee: 499, delivery_fee_join: 199, cod_limit: 3000, boy_cash_limit: 2500 });
  const [cat, setCat] = useState({ name: '', icon: '🛍️', mode: 'product' });
  const [shops, setShops] = useState([]);
  const [boys, setBoys] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { if (ok) load(); }, [ok]);
  async function load() {
    const { data: st } = await supabase.from('app_settings').select('*').eq('id', 1).maybeSingle();
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    const { data: b } = await supabase.from('delivery_boys').select('*').order('created_at', { ascending: false });
    const { data: o } = await supabase.from('orders').select('id');
    if (st) setCfg(st); if (s) setShops(s); if (b) setBoys(b); if (o) setOrders(o);
  }

  async function saveCfg(e) {
    e.preventDefault();
    await supabase.from('app_settings').upsert({ id: 1, ...cfg });
    setMsg('✅ Bank & Fee Settings Saved!');
  }

  async function addCat(e) {
    e.preventDefault();
    await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: cat.mode, type: cat.mode }]);
    setCat({ name: '', icon: '🛍️', mode: 'product' }); setMsg('✅ Service Added!');
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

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
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 14, paddingBottom: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a><strong>⚙️ Admin ({orders.length} Orders)</strong></div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontWeight: 'bold', fontSize: 13 }}>{msg}</div>}

      <form onSubmit={saveCfg} style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 14, border: '1px solid #FDE68A' }}>
        <h4 style={{ margin: '0 0 8px' }}>🏦 Bank, UPI & Fee Settings</h4>
        <input placeholder="UPI ID (e.g. 9327335649@ybl)" value={cfg.upi_id || ''} onChange={(e) => setCfg({ ...cfg, upi_id: e.target.value })} style={inp} />
        <input placeholder="Bank Name" value={cfg.bank_name || ''} onChange={(e) => setCfg({ ...cfg, bank_name: e.target.value })} style={inp} />
        <input placeholder="Account Number" value={cfg.account_no || ''} onChange={(e) => setCfg({ ...cfg, account_no: e.target.value })} style={inp} />
        <input placeholder="IFSC Code" value={cfg.ifsc_code || ''} onChange={(e) => setCfg({ ...cfg, ifsc_code: e.target.value })} style={inp} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <input type="number" placeholder="Shop Fee ₹" value={cfg.shop_fee} onChange={(e) => setCfg({ ...cfg, shop_fee: Number(e.target.value) })} style={inp} />
          <input type="number" placeholder="Boy Fee ₹" value={cfg.delivery_fee_join} onChange={(e) => setCfg({ ...cfg, delivery_fee_join: Number(e.target.value) })} style={inp} />
          <input type="number" placeholder="COD Limit ₹" value={cfg.cod_limit} onChange={(e) => setCfg({ ...cfg, cod_limit: Number(e.target.value) })} style={inp} />
          <input type="number" placeholder="Boy Cash Limit ₹" value={cfg.boy_cash_limit} onChange={(e) => setCfg({ ...cfg, boy_cash_limit: Number(e.target.value) })} style={inp} />
        </div>
        <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save Bank & Fee Settings</button>
      </form>

      <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>🏪 Shops & KYC ({shops.length})</h4>
        {shops.map((s) => {
          const txt = encodeURIComponent(`Congrats! Your shop ${s.shop_name_en} is Approved on Govind App. Add items & photos here: https://vercel.app`);
          return (
            <div key={s.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee', fontSize: 12 }}>
              <div><strong>{s.shop_name_en}</strong> ({s.category_name || 'General'}) • <b>{s.status}</b></div>
              <div>📍 {s.area_text} ({s.pincode}) • UTR: <b>{s.payment_utr || 'N/A'}</b></div>
              <div>🪪 Aadhaar: {s.aadhaar_no || 'N/A'} | PAN: {s.pan_no || 'N/A'}</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                {s.status !== 'approved' && <button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 6 }}>Approve</button>}
                <button onClick={async () => { await supabase.from('shops').update({ is_featured: !s.is_featured }).eq('id', s.id); load(); }} style={{ background: s.is_featured ? '#F59E0B' : '#E5E7EB', border: 'none', padding: '5px 8px', borderRadius: 6 }}>⭐</button>
                <a href={`https://wa.me{s.whatsapp_number}?text=${txt}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>💬 WA</a>
                <a href={`sms:${s.whatsapp_number}?body=${txt}`} style={{ background: '#2563EB', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>📩 SMS</a>
                {s.owner_email && <a href={`mailto:${s.owner_email}?subject=Govind%20Shop%20Approved&body=${txt}`} style={{ background: '#DC2626', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>📧 Gmail</a>}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>🛵 Delivery Partners ({boys.length})</h4>
        {boys.map((b) => {
          const txt = encodeURIComponent(`Congrats ${b.name}! You are Approved as Govind Delivery Partner. Login here: https://vercel.app`);
          return (
            <div key={b.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee', fontSize: 12 }}>
              <div><strong>{b.name}</strong> ({b.vehicle}) • <b>{b.status}</b></div>
              <div>📍 {b.area_text} ({b.pincode}) • UTR: <b>{b.payment_utr || 'N/A'}</b></div>
              <div>🪪 Aadhaar: {b.aadhaar_no || 'N/A'} | PAN: {b.pan_no || 'N/A'}</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                {b.status !== 'approved' && <button onClick={async () => { await supabase.from('delivery_boys').update({ status: 'approved' }).eq('id', b.id); load(); }} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 6 }}>Approve</button>}
                <a href={`https://wa.me{b.phone}?text=${txt}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>💬 WA</a>
                <a href={`sms:${b.phone}?body=${txt}`} style={{ background: '#2563EB', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>📩 SMS</a>
                {b.email && <a href={`mailto:${b.email}?subject=Govind%20Delivery%20Approved&body=${txt}`} style={{ background: '#DC2626', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>📧 Gmail</a>}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={addCat} style={{ background: '#fff', padding: 14, borderRadius: 14 }}>
        <h4 style={{ margin: '0 0 8px' }}>+ Add New Service</h4>
        <input placeholder="Service Name" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} />
        <input placeholder="Emoji Icon" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} />
        <button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8 }}>Add Service</button>
      </form>
    </div>
  );
}
