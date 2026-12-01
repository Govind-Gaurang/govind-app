'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import SideDrawer from '../../components/SideDrawer';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sec, setSec] = useState('shops');
  const [cfg, setCfg] = useState({ admin_pin: '1234', upi_id: '', bank_name: '', account_no: '', ifsc_code: '', shop_fee: 499, extra_cat_fee: 199, ceramic_fee: 9999, delivery_fee_join: 199, cod_limit: 3000, fb_link: '', ig_link: '', wa_group: '', promo_video: '' });
  const [cat, setCat] = useState({ name: '', icon: '🛍️' });
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [boys, setBoys] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg({ ...cfg, ...data }));
  }, []);
  useEffect(() => { if (ok) load(); }, [ok]);

  async function load() {
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    const { data: b } = await supabase.from('delivery_boys').select('*').order('created_at', { ascending: false });
    const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    const { data: c } = await supabase.from('categories').select('*').order('name_en');
    if (s) setShops(s); if (b) setBoys(b); if (o) setOrders(o); if (c) setCats(c);
  }

  async function saveCfg(e) { e.preventDefault(); await supabase.from('app_settings').upsert({ id: 1, ...cfg }); setMsg('✅ All Settings, Fees & PIN Updated!'); }
  async function addCat(e) { e.preventDefault(); await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: 'product', type: 'product' }]); setCat({ name: '', icon: '🛍️' }); load(); setMsg('✅ Service Added!'); }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const nav = [
    { icon: '🏪', label: 'Shops & KYC (' + shops.length + ')', onClick: () => setSec('shops') },
    { icon: '🛵', label: 'Delivery Partners (' + boys.length + ')', onClick: () => setSec('boys') },
    { icon: '📦', label: 'Live Orders (' + orders.length + ')', onClick: () => setSec('orders') },
    { icon: '⚙️', label: 'Fees, PIN, Bank & Ads', onClick: () => setSec('bank') },
    { icon: '🗂️', label: 'Manage Services (' + cats.length + ')', onClick: () => setSec('cat') },
    { icon: '🏠', label: 'Back to App', href: '/' }
  ];

  if (!ok) return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', padding: 20 }}>
      <section style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 40, textAlign: 'center', border: '1px solid #E5E7EB' }}>
        <h3>⚙️ Govind Super Admin</h3>
        <input type="password" placeholder="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, textAlign: 'center' }} />
        <button onClick={() => (pin === (cfg.admin_pin || '1234') ? setOk(true) : alert('Wrong PIN'))} style={{ width: '100%', padding: 12, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Super Admin</button>
      </section>
    </main>
  );

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Super Admin" items={nav} />
      <header style={{ background: '#111', color: '#FACC15', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => setMenu(true)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22 }}>☰</button>
        <b>Govind Super Admin</b>
      </header>
      <section style={{ padding: 14 }}>
        {msg && <p style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, margin: '0 0 10px', fontWeight: 'bold', fontSize: 13 }}>{msg}</p>}
        {sec === 'bank' && (
          <form onSubmit={saveCfg} style={{ background: '#fff', padding: 14, borderRadius: 14 }}>
            <h4 style={{ margin: '0 0 8px' }}>⚙️ No-Code Control (Fees, PIN, Bank & Ads)</h4>
            <input placeholder="Secret Admin PIN *" value={cfg.admin_pin || ''} onChange={(e) => setCfg({ ...cfg, admin_pin: e.target.value })} style={inp} />
            <input placeholder="UPI ID" value={cfg.upi_id || ''} onChange={(e) => setCfg({ ...cfg, upi_id: e.target.value })} style={inp} />
            <input placeholder="Bank Name & Account No" value={cfg.account_no || ''} onChange={(e) => setCfg({ ...cfg, account_no: e.target.value })} style={inp} />
            <input placeholder="IFSC Code" value={cfg.ifsc_code || ''} onChange={(e) => setCfg({ ...cfg, ifsc_code: e.target.value })} style={inp} />
            <input type="number" placeholder="Shop Fee ₹" value={cfg.shop_fee} onChange={(e) => setCfg({ ...cfg, shop_fee: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Extra Category Fee ₹" value={cfg.extra_cat_fee} onChange={(e) => setCfg({ ...cfg, extra_cat_fee: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Ceramic / Industry Fee ₹" value={cfg.ceramic_fee} onChange={(e) => setCfg({ ...cfg, ceramic_fee: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Delivery Join Fee ₹" value={cfg.delivery_fee_join} onChange={(e) => setCfg({ ...cfg, delivery_fee_join: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Max COD Limit ₹" value={cfg.cod_limit} onChange={(e) => setCfg({ ...cfg, cod_limit: Number(e.target.value) })} style={inp} />
            <input placeholder="WhatsApp Group Link" value={cfg.wa_group || ''} onChange={(e) => setCfg({ ...cfg, wa_group: e.target.value })} style={inp} />
            <input placeholder="Instagram Link" value={cfg.ig_link || ''} onChange={(e) => setCfg({ ...cfg, ig_link: e.target.value })} style={inp} />
            <input placeholder="Facebook Group Link" value={cfg.fb_link || ''} onChange={(e) => setCfg({ ...cfg, fb_link: e.target.value })} style={inp} />
            <input placeholder="Promo Reel Ad Text" value={cfg.promo_video || ''} onChange={(e) => setCfg({ ...cfg, promo_video: e.target.value })} style={inp} />
            <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save All Changes</button>
          </form>
        )}
        {sec === 'shops' && shops.map((s) => <p key={s.id} style={{ background: '#fff', padding: 12, borderRadius: 12, margin: '0 0 8px', fontSize: 12 }}><b>{s.shop_name_en}</b> ({s.category_name}) • <b>{s.status}</b><br />Fee: ₹{s.reg_fee} • UTR: <b>{s.payment_utr}</b> • Lic: {s.license_no || 'N/A'}<br /><button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }} style={{ marginTop: 6, marginRight: 6, background: '#16A34A', color: '#fff', border: 'none', padding: '5px 9px', borderRadius: 6 }}>✅ Approve</button><button onClick={async () => { await supabase.from('shops').update({ status: 'suspended' }).eq('id', s.id); load(); }} style={{ marginTop: 6, marginRight: 6, background: '#D97706', color: '#fff', border: 'none', padding: '5px 9px', borderRadius: 6 }}>⏸️ Suspend</button><button onClick={async () => { await supabase.from('shops').delete().eq('id', s.id); load(); }} style={{ marginTop: 6, background: '#DC2626', color: '#fff', border: 'none', padding: '5px 9px', borderRadius: 6 }}>🗑️</button></p>)}
        {sec === 'boys' && boys.map((b) => <p key={b.id} style={{ background: '#fff', padding: 12, borderRadius: 12, margin: '0 0 8px', fontSize: 12 }}><b>{b.name}</b> ({b.vehicle_type}) • <b>{b.status}</b> • UTR: <b>{b.payment_utr}</b><br /><button onClick={async () => { await supabase.from('delivery_boys').update({ status: 'approved' }).eq('id', b.id); load(); }} style={{ marginTop: 6, marginRight: 6, background: '#16A34A', color: '#fff', border: 'none', padding: '5px 9px', borderRadius: 6 }}>✅ Approve</button><button onClick={async () => { await supabase.from('delivery_boys').delete().eq('id', b.id); load(); }} style={{ marginTop: 6, background: '#DC2626', color: '#fff', border: 'none', padding: '5px 9px', borderRadius: 6 }}>🗑️</button></p>)}
        {sec === 'orders' && orders.map((o) => <p key={o.id} style={{ background: '#fff', padding: 10, borderRadius: 10, margin: '0 0 6px', fontSize: 12 }}><b>{o.item_title}</b> • ₹{o.price} • {o.status} • PIN: <b>{o.delivery_pin}</b></p>)}
        {sec === 'cat' && <section><form onSubmit={addCat} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 10 }}><input placeholder="New Service Name *" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} /><input placeholder="Emoji Icon" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} /><button type="submit" style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>+ Add Service</button></form>{cats.map((c) => <p key={c.id} style={{ background: '#fff', padding: 8, borderRadius: 8, margin: '0 0 5px', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>{c.icon} {c.name_en}</span><button onClick={async () => { await supabase.from('categories').delete().eq('id', c.id); load(); }} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 6, padding: '2px 7px' }}>🗑️</button></p>)}</section>}
      </section>
    </main>
  );
}
