'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import SideDrawer from '../../components/SideDrawer';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sec, setSec] = useState('shops');
  const [pct, setPct] = useState(20);
  const [cfg, setCfg] = useState({ admin_pin: '1234', upi_id: '', account_no: '', ifsc_code: '', shop_fee: 499, extra_cat_fee: 199, ceramic_fee: 9999, delivery_fee_join: 199, cod_limit: 3000, fb_link: '', ig_link: '', wa_group: '', promo_video: '' });
  const [cat, setCat] = useState({ name: '', icon: '🛍️' });
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [boys, setBoys] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg({ ...cfg, ...data })); }, []);
  useEffect(() => { if (ok) load(); }, [ok]);

  async function load() {
    const { data: s } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    const { data: b } = await supabase.from('delivery_boys').select('*').order('created_at', { ascending: false });
    const { data: o } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    const { data: c } = await supabase.from('categories').select('*').order('name_en');
    if (s) setShops(s); if (b) setBoys(b); if (o) setOrders(o); if (c) setCats(c);
  }

  const refs = {};
  shops.filter((s) => s.ref_code).forEach((s) => {
    const k = s.ref_code.toUpperCase();
    if (!refs[k]) refs[k] = { t: 0, a: 0, r: 0 };
    refs[k].t += 1;
    if (s.status === 'approved') { refs[k].a += 1; refs[k].r += Number(s.reg_fee || 0); }
  });

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const nav = [
    { icon: '🏪', label: 'Shops (' + shops.length + ')', onClick: () => setSec('shops') },
    { icon: '🤝', label: 'Head Payouts (' + Object.keys(refs).length + ')', onClick: () => setSec('aff') },
    { icon: '🛵', label: 'Delivery (' + boys.length + ')', onClick: () => setSec('boys') },
    { icon: '📦', label: 'Orders (' + orders.length + ')', onClick: () => setSec('orders') },
    { icon: '⚙️', label: 'Fees, PIN & Ads', onClick: () => setSec('bank') },
    { icon: '🗂️', label: 'Services (' + cats.length + ')', onClick: () => setSec('cat') },
    { icon: '🏠', label: 'App Home', href: '/' }
  ];

  if (!ok) return <main style={{ maxWidth: 480, margin: '0 auto', padding: 20 }}><p style={{ background: '#fff', padding: 20, borderRadius: 16, marginTop: 40, textAlign: 'center' }}><b>⚙️ Super Admin</b><br /><br /><input type="password" placeholder="PIN" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, textAlign: 'center' }} /><button onClick={() => (pin === (cfg.admin_pin || '1234') ? setOk(true) : alert('Wrong PIN'))} style={{ width: '100%', padding: 12, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8 }}>Unlock</button></p></main>;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Super Admin" items={nav} />
      <header style={{ background: '#111', color: '#FACC15', padding: 12, display: 'flex', gap: 10 }}><button onClick={() => setMenu(true)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 20 }}>☰</button><b>Govind Super Admin</b></header>
      <section style={{ padding: 14 }}>
        {msg && <p style={{ background: '#DCFCE7', padding: 9, borderRadius: 8, fontSize: 12 }}>{msg}</p>}
        {sec === 'aff' && <section style={{ background: '#fff', padding: 12, borderRadius: 12 }}><b>🤝 Head Commission</b> • <input type="number" value={pct} onChange={(e) => setPct(Number(e.target.value))} style={{ width: 50 }} />%<p style={{ fontSize: 11 }}>Link: <b>govind.shop/vendor?ref=CODE</b></p>{Object.entries(refs).map(([k, d]) => <p key={k} style={{ background: '#FEF9C3', padding: 8, borderRadius: 8, fontSize: 12 }}><b>{k}</b>: {d.a}/{d.t} Approved • ₹{d.r} • <b>Pay ({pct}%): ₹{((d.r * pct) / 100).toFixed(0)}</b></p>)}</section>}
        {sec === 'bank' && <form onSubmit={async (e) => { e.preventDefault(); await supabase.from('app_settings').upsert({ id: 1, ...cfg }); setMsg('✅ Saved!'); }} style={{ background: '#fff', padding: 12, borderRadius: 12 }}>{['admin_pin', 'upi_id', 'account_no', 'ifsc_code', 'shop_fee', 'extra_cat_fee', 'ceramic_fee', 'delivery_fee_join', 'cod_limit', 'wa_group', 'ig_link', 'fb_link', 'promo_video'].map((k) => <input key={k} placeholder={k} value={cfg[k] || ''} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value })} style={inp} />)}<button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8 }}>Save Settings</button></form>}
        {sec === 'shops' && shops.map((s) => <p key={s.id} style={{ background: '#fff', padding: 10, borderRadius: 10, fontSize: 12 }}><b>{s.shop_name_en}</b> ({s.status}) {s.ref_code && <b>[Ref: {s.ref_code}]</b>}<br />₹{s.reg_fee} • UTR: {s.payment_utr}<br /><button onClick={async () => { await supabase.from('shops').update({ status: 'approved' }).eq('id', s.id); load(); }}>✅ Approve</button> <button onClick={async () => { await supabase.from('shops').update({ status: 'suspended' }).eq('id', s.id); load(); }}>⏸️ Suspend</button> <button onClick={async () => { await supabase.from('shops').delete().eq('id', s.id); load(); }}>🗑️</button></p>)}
        {sec === 'boys' && boys.map((b) => <p key={b.id} style={{ background: '#fff', padding: 10, borderRadius: 10, fontSize: 12 }}><b>{b.name}</b> ({b.status}) • UTR: {b.payment_utr}<br /><button onClick={async () => { await supabase.from('delivery_boys').update({ status: 'approved' }).eq('id', b.id); load(); }}>✅ Approve</button> <button onClick={async () => { await supabase.from('delivery_boys').delete().eq('id', b.id); load(); }}>🗑️</button></p>)}
        {sec === 'orders' && orders.map((o) => <p key={o.id} style={{ background: '#fff', padding: 9, borderRadius: 9, fontSize: 12 }}><b>{o.item_title}</b> • ₹{o.price} • {o.status} • PIN: {o.delivery_pin}</p>)}
        {sec === 'cat' && <section><form onSubmit={async (e) => { e.preventDefault(); await supabase.from('categories').insert([{ name_en: cat.name, name_gu: cat.name, icon: cat.icon, booking_mode: 'product', type: 'product' }]); setCat({ name: '', icon: '🛍️' }); load(); setMsg('✅ Added!'); }} style={{ background: '#fff', padding: 10, borderRadius: 10, marginBottom: 8 }}><input placeholder="Service Name *" value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} required style={inp} /><input placeholder="Icon" value={cat.icon} onChange={(e) => setCat({ ...cat, icon: e.target.value })} style={inp} /><button type="submit" style={{ width: '100%', padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8 }}>+ Add</button></form>{cats.map((c) => <p key={c.id} style={{ background: '#fff', padding: 7, borderRadius: 7, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>{c.icon} {c.name_en}</span><button onClick={async () => { await supabase.from('categories').delete().eq('id', c.id); load(); }}>🗑️</button></p>)}</section>}
      </section>
    </main>
  );
}
