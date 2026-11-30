'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import SideDrawer from '../../components/SideDrawer';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sec, setSec] = useState('shops');
  const [cfg, setCfg] = useState({ admin_pin: '1234', upi_id: '', bank_name: '', account_no: '', ifsc_code: '', shop_fee: 499, extra_cat_fee: 199, delivery_fee_join: 199, fb_link: '', ig_link: '', wa_group: '', promo_video: '' });
  const [cat, setCat] = useState({ name: '', icon: '🛍️' });
  const [shops, setShops] = useState([]);
  const [boys, setBoys] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
  }, []);
  useEffect(() => { if (ok) load(); }, [ok]);

  async function load() {
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    const { data: b } = await supabase.from('delivery_boys').select('*').order('created_at', { ascending: false });
    const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (s) setShops(s); if (b) setBoys(b); if (o) setOrders(o);
  }

  async function saveCfg(e) { e.preventDefault(); await supabase.from('app_settings').upsert({ id: 1, ...cfg }); setMsg('✅ All Settings & New PIN Saved!'); }
  async function addCat(e) { e.preventDefault(); await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: 'product', type: 'product' }]); setCat({ name: '', icon: '🛍️' }); setMsg('✅ Service Added!'); }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const nav = [
    { icon: '🏪', label: `Shops & KYC (${shops.length})`, onClick: () => setSec('shops') },
    { icon: '🛵', label: `Delivery Partners (${boys.length})`, onClick: () => setSec('boys') },
    { icon: '📦', label: `All Orders (${orders.length})`, onClick: () => setSec('orders') },
    { icon: '🏦', label: 'Bank, UPI, PIN & Social', onClick: () => setSec('bank') },
    { icon: '➕', label: 'Add New Service', onClick: () => setSec('cat') },
    { icon: '🏠', label: 'Back to App', href: '/' }
  ];

  if (!ok) return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', padding: 20 }}>
      <div style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 40, textAlign: 'center', border: '1px solid #E5E7EB' }}>
        <h3>⚙️ Govind Admin Desk</h3>
        <input type="password" placeholder="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, textAlign: 'center' }} />
        <button onClick={() => (pin === (cfg.admin_pin || '1234') ? setOk(true) : alert('Wrong PIN'))} style={{ width: '100%', padding: 12, background: '#1F2937', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Desk</button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Admin Desk" items={nav} />
      <header style={{ background: '#1F2937', color: '#fff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => setMenu(true)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22 }}>☰</button>
        <strong>Govind Admin Desk</strong>
      </header>
      <div style={{ padding: 14 }}>
        {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontWeight: 'bold', fontSize: 13 }}>{msg}</div>}
        {sec === 'bank' && (
          <form onSubmit={saveCfg} style={{ background: '#fff', padding: 14, borderRadius: 14 }}>
            <h4 style={{ margin: '0 0 8px' }}>🏦 Bank, UPI, PIN & Ads Settings</h4>
            <input placeholder="Secret Admin PIN *" value={cfg.admin_pin || ''} onChange={(e) => setCfg({ ...cfg, admin_pin: e.target.value })} style={inp} />
            <input placeholder="UPI ID" value={cfg.upi_id || ''} onChange={(e) => setCfg({ ...cfg, upi_id: e.target.value })} style={inp} />
            <input placeholder="Bank Name & Account No" value={cfg.account_no || ''} onChange={(e) => setCfg({ ...cfg, account_no: e.target.value })} style={inp} />
            <input placeholder="IFSC Code" value={cfg.ifsc_code || ''} onChange={(e) => setCfg({ ...cfg, ifsc_code: e.target.value })} style={inp} />
            <input type="number" placeholder="Main Shop Fee ₹" value={cfg.shop_fee} onChange={(e) => setCfg({ ...cfg, shop_fee: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Extra Category Fee ₹" value={cfg.extra_cat_fee} onChange={(e) => setCfg({ ...cfg, extra_cat_fee: Number(e.target.value) })} style={inp} />
            <input placeholder="WhatsApp Group Link" value={cfg.wa_group || ''} onChange={(e) => setCfg({ ...cfg, wa_group: e.target.value })} style={inp} />
            <input placeholder="Instagram Link" value={cfg.ig_link || ''} onChange={(e) => setCfg({ ...cfg, ig_link: e.target.value })} style={inp} />
            <input placeholder="Facebook Group Link" value={cfg.fb_link || ''} onChange={(e) => setCfg({ ...cfg, fb_link: e.target.value })} style={inp} />
            <input placeholder="Promo Reel Ad Text" value={cfg.promo_video || ''} onChange={(e) => setCfg({ ...cfg, promo_video: e.target.value })} style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save All Settings</button>
          </form>
        )}
        {sec === 'shops' && shops.map((s) => <div key={s.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12 }}><strong>{s.shop_name_en}</strong> ({s.category_name}) • <b>{s.status}</b><br />Lic: {s.license_no || 'N/A'} | GST: {s.gst_no || 'N/A'} • UTR: <b>{s.payment_utr}</b>{s.status !== 'approved' && <button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }} style={{ display: 'block', marginTop: 6, background: '#16A34A', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6 }}>Approve</button>}</div>)}
        {sec === 'boys' && boys.map((b) => <div key={b.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12 }}><strong>{b.name}</strong> • <b>{b.status}</b> • UTR: <b>{b.payment_utr}</b>{b.status !== 'approved' && <button onClick={async () => { await supabase.from('delivery_boys').update({ status: 'approved' }).eq('id', b.id); load(); }} style={{ display: 'block', marginTop: 6, background: '#16A34A', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6 }}>Approve</button>}</div>)}
        {sec === 'orders' && orders.map((o) => <div key={o.id} style={{ background: '#fff', padding: 10, borderRadius: 10, marginBottom: 6, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} • {o.status}</div>)}
        {sec === 'cat' && <form onSubmit={addCat} style={{ background: '#fff', padding: 14, borderRadius: 14 }}><input placeholder="Service Name" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} /><input placeholder="Emoji Icon" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} /><button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8 }}>Add Service</button></form>}
      </div>
    </div>
  );
}
