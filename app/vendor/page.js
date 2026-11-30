'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function VendorPage() {
  const [user, setUser] = useState(null);
  const [auth, setAuth] = useState({ email: '', pass: '', signup: false });
  const [shop, setShop] = useState(null);
  const [sForm, setSForm] = useState({ name: '', phone: '', pin: '', area: '', scope: 'pincode', fee: 20, freeAbove: 500 });
  const [item, setItem] = useState({ title: '', price: '', mrp: '', img: '', variants: '' });
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [delBoy, setDelBoy] = useState({ name: '', phone: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => { supabase.auth.getUser().then(({ data }) => { if (data?.user) { setUser(data.user); load(data.user.id); } }); }, []);

  async function load(uid) {
    const { data: s } = await supabase.from('shops').select('*').eq('owner_id', uid).single();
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
    if (res.error) setMsg(res.error.message);
    else if (res.data?.user) { setUser(res.data.user); load(res.data.user.id); setMsg(''); }
  }

  async function saveShop(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('shops').insert([{ owner_id: user.id, shop_name_en: sForm.name, shop_name_gu: sForm.name, whatsapp_number: sForm.phone, pincode: sForm.pin, area_text: sForm.area, delivery_scope: sForm.scope, delivery_fee: Number(sForm.fee), free_delivery_above: Number(sForm.freeAbove), status: 'pending' }]).select().single();
    if (error) setMsg(error.message); else setShop(data);
  }

  async function addItem(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('listings').insert([{ shop_id: shop.id, title_en: item.title, title_gu: item.title, price: Number(item.price), mrp: Number(item.mrp || item.price), image_url: item.img, variants: item.variants, in_stock: true }]).select().single();
    if (!error) { setListings([...listings, data]); setItem({ title: '', price: '', mrp: '', img: '', variants: '' }); setMsg('✅ Added!'); }
  }

  async function assignDel(oid) {
    if (!delBoy.name || !delBoy.phone) return alert('Enter Name & Mobile!');
    await supabase.from('orders').update({ delivery_boy_name: delBoy.name, delivery_boy_phone: delBoy.phone, status: 'Out for Delivery' }).eq('id', oid);
    setDelBoy({ name: '', phone: '' }); load(user.id); setMsg('🛵 Assigned!');
  }

  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a>
        <strong>🏪 Vendor Panel</strong>
        <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', padding: '4px 8px', borderRadius: 10, fontSize: 12, textDecoration: 'none' }}>📞 Help</a>
      </div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10 }}>{msg}</div>}
      {!user ? (
        <form onSubmit={handleAuth} style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <input type="email" placeholder="Email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} required style={inp} />
          <input type="password" placeholder="Password" value={auth.pass} onChange={(e) => setAuth({ ...auth, pass: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 12, background: '#D97706', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>{auth.signup ? 'Register' : 'Login'}</button>
          <p onClick={() => setAuth({ ...auth, signup: !auth.signup })} style={{ textAlign: 'center', color: '#B45309', cursor: 'pointer', fontWeight: 'bold', marginTop: 10 }}>{auth.signup ? 'Login' : 'New Vendor? Register'}</p>
        </form>
      ) : !shop ? (
        <form onSubmit={saveShop} style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <input placeholder="Shop Name *" value={sForm.name} onChange={(e) => setSForm({ ...sForm, name: e.target.value })} required style={inp} />
          <input placeholder="WhatsApp *" value={sForm.phone} onChange={(e) => setSForm({ ...sForm, phone: e.target.value })} required style={inp} />
          <input placeholder="Pincode *" value={sForm.pin} onChange={(e) => setSForm({ ...sForm, pin: e.target.value })} required style={inp} />
          <input placeholder="Area, City *" value={sForm.area} onChange={(e) => setSForm({ ...sForm, area: e.target.value })} required style={inp} />
          <select value={sForm.scope} onChange={(e) => setSForm({ ...sForm, scope: e.target.value })} style={inp}><option value="pincode">⚡ Only My Pincode</option><option value="city">🌆 Full City Delivery</option></select>
          <button type="submit" style={{ width: '100%', padding: 12, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save Store</button>
        </form>
      ) : (
        <div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}><strong>{shop.shop_name_en} ({shop.status})</strong><br /><small>Link: govind-app.vercel.app/shop/{shop.id}</small></div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>📦 Orders ({orders.length})</h4>
            {orders.map((o) => (
              <div key={o.id} style={{ background: '#FFFBEB', padding: 8, borderRadius: 8, marginBottom: 8, fontSize: 13 }}>
                <strong>{o.item_title}</strong> • ₹{o.price} ({o.status})<br />👤 {o.customer_name} ({o.customer_phone}) • 📍 {o.customer_address}
                {o.delivery_boy_name ? <div style={{ color: '#16A34A' }}>🛵 {o.delivery_boy_name} ({o.delivery_boy_phone})</div> : <div style={{ marginTop: 6 }}><input placeholder="Boy Name" value={delBoy.name} onChange={(e) => setDelBoy({ ...delBoy, name: e.target.value })} style={inp} /><input placeholder="Boy Mobile" value={delBoy.phone} onChange={(e) => setDelBoy({ ...delBoy, phone: e.target.value })} style={inp} /><button onClick={() => assignDel(o.id)} style={{ width: '100%', padding: 8, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6 }}>Assign Delivery Boy</button></div>}
              </div>
            ))}
          </div>
          <form onSubmit={addItem} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>+ Add Item</h4>
            <input placeholder="Item Name *" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} required style={inp} />
            <input type="number" placeholder="Price ₹ *" value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} required style={inp} />
            <input type="number" placeholder="MRP ₹" value={item.mrp} onChange={(e) => setItem({ ...item, mrp: e.target.value })} style={inp} />
            <input placeholder="Photo URL" value={item.img} onChange={(e) => setItem({ ...item, img: e.target.value })} style={inp} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#D97706', color: '#fff', border: 'none', borderRadius: 8 }}>Add Item</button>
          </form>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>Items ({listings.length})</h4>
            {listings.map((i) => <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #eee', fontSize: 13 }}><span>{i.title_en} (₹{i.price})</span><button onClick={async () => { await supabase.from('listings').update({ in_stock: !i.in_stock }).eq('id', i.id); load(user.id); }} style={{ background: i.in_stock === false ? '#DC2626' : '#16A34A', color: '#fff', border: 'none', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>{i.in_stock === false ? 'Out' : 'In Stock'}</button></div>)}
          </div>
        </div>
      )}
    </div>
  );
}
