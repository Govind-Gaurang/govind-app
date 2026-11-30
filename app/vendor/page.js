'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import VendorAddItem from '../../components/VendorAddItem';
import VendorReg from '../../components/VendorReg';

export default function VendorPage() {
  const [tab, setTab] = useState('reg');
  const [phone, setPhone] = useState('');
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', shop_fee: 499, extra_cat_fee: 199 });
  const [cats, setCats] = useState([]);
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
  }, []);

  async function login(e) {
    if (e) e.preventDefault();
    const { data: s } = await supabase.from('shops').select('*').eq('whatsapp_number', phone).maybeSingle();
    if (!s) return setMsg('❌ Mobile not found.');
    setShop(s); setMsg('');
    const { data: it } = await supabase.from('listings').select('*').eq('shop_id', s.id);
    const { data: or } = await supabase.from('orders').select('*').eq('shop_id', s.id).order('created_at', { ascending: false });
    if (it) setItems(it); if (or) setOrders(or);
  }

  async function setLive(live_status, eta_mins) {
    await supabase.from('shops').update({ live_status, eta_mins }).eq('id', shop.id);
    setShop({ ...shop, live_status, eta_mins }); setMsg(`✅ ${live_status}`);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 14 }}>
      <p style={{ display: 'flex', justifyContent: 'space-between' }}><a href="/">← Home</a><b>🏪 Partner Portal</b></p>
      {msg && <p style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, fontSize: 13 }}>{msg}</p>}
      {!shop ? (
        <section style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <p style={{ display: 'flex', gap: 8 }}><button onClick={() => setTab('reg')} style={{ flex: 1, padding: 8, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8 }}>Register</button><button onClick={() => setTab('login')} style={{ flex: 1, padding: 8, background: '#FACC15', border: 'none', borderRadius: 8 }}>Login</button></p>
          {tab === 'login' ? <form onSubmit={login}><input type="tel" placeholder="Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8 }}>Open →</button></form> : <VendorReg cfg={cfg} cats={cats} onMsg={setMsg} onDone={(d, p) => { setShop(d); setPhone(p); setMsg('✅ Submitted!'); }} />}
        </section>
      ) : (
        <section>
          <p style={{ background: '#fff', padding: 12, borderRadius: 12 }}><b>{shop.shop_name_en}</b> • {shop.status}<span style={{ display: 'flex', gap: 6, marginTop: 8 }}><button onClick={() => setLive('Available Now', '15')} style={{ flex: 1, padding: 6, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6 }}>🟢 Open</button><button onClick={() => setLive('Out on Visit', '30')} style={{ flex: 1, padding: 6, background: '#D97706', color: '#fff', border: 'none', borderRadius: 6 }}>🟡 Busy</button></span></p>
          <p style={{ background: '#fff', padding: 12, borderRadius: 12 }}><b>📦 Orders ({orders.length})</b>{orders.map((o) => <span key={o.id} style={{ display: 'block', padding: 6, borderBottom: '1px solid #eee', fontSize: 12 }}>{o.item_title} • ₹{o.price} • {o.status}</span>)}</p>
          <VendorAddItem shopId={shop.id} items={items} setItems={setItems} onMsg={setMsg} />
        </section>
      )}
    </main>
  );
}
