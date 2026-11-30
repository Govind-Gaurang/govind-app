'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import SideDrawer from '../../components/SideDrawer';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sec, setSec] = useState('shops');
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
    const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (st) setCfg(st); if (s) setShops(s); if (b) setBoys(b); if (o) setOrders(o);
  }

  async function saveCfg(e) { e.preventDefault(); await supabase.from('app_settings').upsert({ id: 1, ...cfg }); setMsg('✅ Settings Saved!'); }
  async function addCat(e) { e.preventDefault(); await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: cat.mode, type: cat.mode }]); setCat({ name: '', icon: '🛍️', mode: 'product' }); setMsg('✅ Service Added!'); }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const navItems = [
    { icon: '🏪', label: `Shops & KYC (${shops.length})`, onClick: () => setSec('shops') },
    { icon: '🛵', label: `Delivery Partners (${boys.length})`, onClick: () => setSec('boys') },
    { icon: '📦', label: `All Orders (${orders.length})`, onClick: () => setSec('orders') },
    { icon: '🏦', label: 'Bank, UPI & Fees', onClick: () => setSec('bank') },
    { icon: '➕', label: 'Add New Service', onClick: () => setSec('cat') },
    { icon: '🏠', label: 'Back to App', href: '/' }
  ];

  if (!ok) return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', padding: 20 }}>
      <div style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 40, textAlign: 'center', border: '1px solid #E5E7EB' }}>
        <h3>⚙️ Govind Admin Desk</h3>
        <input type="password" placeholder="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, textAlign: 'center' }} />
        <button onClick={() => (pin === '1234' ? setOk(true) : alert('Wrong PIN'))} style={{ width: '100%', padding: 12, background: '#1F2937', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Desk</button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Admin Desk" items={navItems} />
      <header style={{ background: '#1F2937', color: '#fff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => setMenu(true)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, padding: 0 }}>☰</button>
        <strong style={{ fontSize: 16 }}>Govind Admin Desk</strong>
      </header>
      <div style={{ padding: 14 }}>
        {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontWeight: 'bold', fontSize: 13 }}>{msg}</div>}
        {sec === 'bank' && (
          <form onSubmit={saveCfg} style={{ background: '#fff', padding: 14, borderRadius: 14 }}>
            <h4 style={{ margin: '0 0 8px' }}>🏦 Bank, UPI & Fee Settings</h4>
            <input placeholder="UPI ID" value={cfg.upi_id || ''} onChange={(e) => setCfg({ ...cfg, upi_id: e.target.value })} style={inp} />
            <input placeholder="Bank Name" value={cfg.bank_name || ''} onChange={(e) => setCfg({ ...cfg, bank_name: e.target.value })} style={inp} />
            <input placeholder="Account Number" value={cfg.account_no || ''} onChange={(e) => setCfg({ ...cfg, account_no: e.target.value })} style={inp} />
            <input placeholder="IFSC Code" value={cfg.ifsc_code || ''} onChange={(e) => setCfg({ ...cfg, ifsc_code: e.target.value })} style={inp} />
            <input type="number" placeholder="Shop Fee ₹" value={cfg.shop_fee} onChange={(e) => setCfg({ ...cfg, shop_fee: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Boy Fee ₹" value={cfg.delivery_fee_join} onChange={(e) => setCfg({ ...cfg, delivery_fee_join: Number(e.target.value) })} style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save Settings</button>
          </form>
        )}
        {sec === 'shops' && shops.map((s) => {
          const txt = encodeURIComponent(`Congrats! Your shop ${s.shop_name_en} is Approved on Govind App.`);
          return (
            <div key={s.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12, border: '1px solid #E5E7EB' }}>
              <strong>{s.shop_name_en}</strong> ({s.category_name}) • <b>{s.status}</b><br />📍 {s.area_text} ({s.pincode}) • UTR: <b>{s.payment_utr || 'N/A'}</b><br />🪪 Aadhaar: {s.aadhaar_no} | PAN: {s.pan_no}
              <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
                {s.status !== 'approved' && <button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 6 }}>Approve</button>}
                <a href={`https://wa.me{s.whatsapp_number}?text=${txt}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>💬 WA</a>
                <a href={`sms:${s.whatsapp_number}?body=${txt}`} style={{ background: '#2563EB', color: '#fff', padding: '5px 8px', borderRadius: 6, textDecoration: 'none' }}>📩 SMS</a>
              </div>
            </div>
          );
        })}
        {sec === 'boys' && boys.map((b) => (
          <div key={b.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12 }}>
            <strong>{b.name}</strong> ({b.vehicle}) • <b>{b.status}</b> • UTR: <b>{b.payment_utr}</b><br />🪪 Aadhaar: {b.aadhaar_no} | PAN: {b.pan_no}
            {b.status !== 'approved' && <button onClick={async () => { await supabase.from('delivery_boys').update({ status: 'approved' }).eq('id', b.id); load(); }} style={{ display: 'block', marginTop: 6, background: '#16A34A', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6 }}>Approve</button>}
          </div>
        ))}
        {sec === 'orders' && orders.map((o) => <div key={o.id} style={{ background: '#fff', padding: 10, borderRadius: 10, marginBottom: 6, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} • {o.status}</div>)}
        {sec === 'cat' && <form onSubmit={addCat} style={{ background: '#fff', padding: 14, borderRadius: 14 }}><input placeholder="Service Name" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} /><input placeholder="Emoji Icon" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} /><button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8 }}>Add Service</button></form>}
      </div>
    </div>
  );
}
