'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function VendorPage() {
  const [user, setUser] = useState(null);
  const [auth, setAuth] = useState({ email: '', pass: '', signup: false });
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', bank_name: '', account_no: '', ifsc_code: '', shop_fee: 499 });
  const [cats, setCats] = useState([]);
  const [shop, setShop] = useState(null);
  const [sForm, setSForm] = useState({ name: '', cat: '', phone: '', pin: '', area: '', scope: 'pincode', aadhaar: '', pan: '', utr: '' });
  const [item, setItem] = useState({ title: '', price: '', mrp: '', img: '' });
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [delBoy, setDelBoy] = useState({ name: '', phone: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.auth.getUser().then(({ data }) => { if (data?.user) { setUser(data.user); load(data.user.id); } });
  }, []);

  async function load(uid) {
    const { data: s } = await supabase.from('shops').select('*').eq('owner_id', uid).maybeSingle();
    if (s) {
      setShop(s);
      const { data: it } = await supabase.from('listings').select('*').eq('shop_id', s.id);
      const { data: or } = await supabase.from('orders').select('*').eq('shop_id', s.id).order('created_at', { ascending: false });
      if (it) setListings(it); if (or) setOrders(or);
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    const res = auth.signup ? await supabase.auth.signUp({ email: auth.email, password: auth.pass }) : await supabase.auth.signInWithPassword({ email: auth.email, password: auth.pass });
    if (res.error) setMsg(res.error.message); else if (res.data?.user) { setUser(res.data.user); load(res.data.user.id); setMsg(''); }
  }

  async function saveShop(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('shops').insert([{ owner_id: user.id, owner_email: user.email, shop_name_en: sForm.name, shop_name_gu: sForm.name, category_name: sForm.cat, whatsapp_number: sForm.phone, pincode: sForm.pin, area_text: sForm.area, delivery_scope: sForm.scope, aadhaar_no: sForm.aadhaar, pan_no: sForm.pan, reg_fee: cfg.shop_fee, payment_utr: sForm.utr, status: 'pending' }]).select().single();
    if (error) setMsg(error.message); else setShop(data);
  }

  async function addItem(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('listings').insert([{ shop_id: shop.id, title_en: item.title, title_gu: item.title, price: Number(item.price), mrp: Number(item.mrp || item.price), image_url: item.img, in_stock: true }]).select().single();
    if (!error) { setListings([...listings, data]); setItem({ title: '', price: '', mrp: '', img: '' }); setMsg('✅ Item Added!'); }
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a><strong>🏪 Vendor Portal</strong></div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 13 }}>{msg}</div>}
      {!user ? (
        <form onSubmit={handleAuth} style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <h3 style={{ marginTop: 0 }}>{auth.signup ? 'New Shop Registration' : 'Vendor Login'}</h3>
          <input type="email" placeholder="Email *" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} required style={inp} />
          <input type="password" placeholder="Password (min 6) *" value={auth.pass} onChange={(e) => setAuth({ ...auth, pass: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 12, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>{auth.signup ? 'Next: Fill Shop & KYC →' : 'Login'}</button>
          <p onClick={() => setAuth({ ...auth, signup: !auth.signup })} style={{ textAlign: 'center', color: '#B45309', cursor: 'pointer', fontWeight: 'bold', marginTop: 10 }}>{auth.signup ? 'Login' : 'New Shop? Click to Register'}</p>
        </form>
      ) : !shop ? (
        <form onSubmit={saveShop} style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <h3 style={{ marginTop: 0 }}>🏪 Store, KYC & ₹{cfg.shop_fee} Fee</h3>
          <input placeholder="Shop Name *" value={sForm.name} onChange={(e) => setSForm({ ...sForm, name: e.target.value })} required style={inp} />
          <select value={sForm.cat} onChange={(e) => setSForm({ ...sForm, cat: e.target.value })} required style={inp}><option value="">-- Select Category * --</option>{cats.map((c) => <option key={c.id} value={c.name_en}>{c.icon} {c.name_en}</option>)}</select>
          <input placeholder="WhatsApp & SMS Mobile *" value={sForm.phone} onChange={(e) => setSForm({ ...sForm, phone: e.target.value })} required style={inp} />
          <input placeholder="6-Digit Pincode *" value={sForm.pin} onChange={(e) => setSForm({ ...sForm, pin: e.target.value })} required style={inp} />
          <input placeholder="Area, City *" value={sForm.area} onChange={(e) => setSForm({ ...sForm, area: e.target.value })} required style={inp} />
          <select value={sForm.scope} onChange={(e) => setSForm({ ...sForm, scope: e.target.value })} style={inp}><option value="pincode">⚡ Only My Pincode</option><option value="city">🌆 Full City Delivery</option></select>
          <input placeholder="12-Digit Aadhaar No *" value={sForm.aadhaar} onChange={(e) => setSForm({ ...sForm, aadhaar: e.target.value })} required style={inp} />
          <input placeholder="10-Digit PAN No *" value={sForm.pan} onChange={(e) => setSForm({ ...sForm, pan: e.target.value })} required style={inp} />
          <div style={{ background: '#FEF3C7', padding: 10, borderRadius: 10, marginBottom: 8, fontSize: 12 }}><strong>💳 Fee: ₹{cfg.shop_fee}</strong> • UPI: <b>{cfg.upi_id}</b> ({cfg.bank_name} {cfg.account_no})<br /><a href={`upi://pay?pa=${cfg.upi_id}&pn=GovindApp&am=${cfg.shop_fee}&cu=INR`} style={{ display: 'inline-block', marginTop: 6, background: '#2563EB', color: '#fff', padding: '6px 12px', borderRadius: 6, textDecoration: 'none', fontWeight: 'bold' }}>📲 Pay ₹{cfg.shop_fee} Now</a></div>
          <input placeholder="Payment UTR / Ref No *" value={sForm.utr} onChange={(e) => setSForm({ ...sForm, utr: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 12, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit Store</button>
        </form>
      ) : (
        <div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}><strong>{shop.shop_name_en}</strong> • <b>{shop.status}</b> ({shop.category_name})</div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>📦 Orders ({orders.length})</h4>
            {orders.map((o) => <div key={o.id} style={{ background: '#FFFBEB', padding: 8, borderRadius: 8, marginBottom: 8, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} ({o.payment_mode}) • {o.status}<br />👤 {o.customer_name} ({o.customer_phone}) • 📍 {o.customer_address}{o.delivery_boy_name ? <div style={{ color: '#16A34A' }}>🛵 {o.delivery_boy_name}</div> : <div style={{ marginTop: 6 }}><input placeholder="Boy Name" value={delBoy.name} onChange={(e) => setDelBoy({ ...delBoy, name: e.target.value })} style={inp} /><input placeholder="Boy Mobile" value={delBoy.phone} onChange={(e) => setDelBoy({ ...delBoy, phone: e.target.value })} style={inp} /><button onClick={async () => { await supabase.from('orders').update({ delivery_boy_name: delBoy.name, delivery_boy_phone: delBoy.phone, status: 'Out for Delivery' }).eq('id', o.id); load(user.id); }} style={{ width: '100%', padding: 7, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6 }}>Assign Boy</button></div>}</div>)}
          </div>
          <form onSubmit={addItem} style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>+ Add Item ({listings.length})</h4>
            <input placeholder="Name *" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} required style={inp} />
            <input type="number" placeholder="Price ₹ *" value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} required style={inp} />
            <input type="number" placeholder="MRP ₹" value={item.mrp} onChange={(e) => setItem({ ...item, mrp: e.target.value })} style={inp} />
            <input placeholder="Photo URL" value={item.img} onChange={(e) => setItem({ ...item, img: e.target.value })} style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#D97706', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Add Item</button>
          </form>
        </div>
      )}
    </div>
  );
}
