'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

export default function ShopPublicPage({ params }) {
  const shopId = params.id;
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState([]);
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', alt: '', pin: '', addr: '', landmark: '', slot: '' });
  const [gps, setGps] = useState(null);
  const [rev, setRev] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => { if (shopId) load(); }, [shopId]);
  async function load() {
    const { data: s } = await supabase.from('shops').select('*').eq('id', shopId).single();
    const { data: it } = await supabase.from('listings').select('*').eq('shop_id', shopId);
    const { data: rv } = await supabase.from('reviews').select('*').eq('shop_id', shopId).order('created_at', { ascending: false });
    if (s) setShop(s); if (it) setItems(it); if (rv) setReviews(rv);
  }

  function getGPS() {
    navigator.geolocation?.getCurrentPosition((p) => { setGps({ lat: p.coords.latitude, lng: p.coords.longitude }); alert('📍 GPS Captured!'); }, () => alert('Allow GPS'));
  }

  const sub = cart.reduce((a, b) => a + Number(b.price), 0);
  const fee = shop ? (sub >= Number(shop.free_delivery_above || 500) ? 0 : Number(shop.delivery_fee || 0)) : 0;

  async function order(e) {
    e.preventDefault();
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const { error } = await supabase.from('orders').insert([{
      shop_id: shopId, customer_name: form.name, customer_phone: form.phone, alt_phone: form.alt, pincode: form.pin,
      customer_address: form.addr, landmark: form.landmark, service_slot: form.slot, cust_lat: gps?.lat, cust_lng: gps?.lng,
      item_title: `${cart.length} Items: ${cart.map((c) => c.title_en).join(', ')}`, price: sub + fee, delivery_charge: fee, delivery_pin: otp, status: 'Order Placed'
    }]);
    if (error) setMsg(error.message);
    else { setMsg(`🎉 Order Placed! Security PIN: ${otp}`); setCart([]); setCheckout(false); }
  }

  async function addRev(e) {
    e.preventDefault();
    await supabase.from('reviews').insert([{ shop_id: shopId, customer_name: form.name || 'Customer', rating: Number(rev.rating), comment: rev.comment }]);
    setRev({ rating: 5, comment: '' }); setMsg('⭐ Review Added!'); load();
  }

  if (!shop) return <div style={{ padding: 20 }}>Loading...</div>;
  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', padding: 16, paddingBottom: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <a href="/" style={{ color: '#B45309', fontWeight: 'bold', textDecoration: 'none' }}>← Back</a>
        <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', padding: '6px 12px', borderRadius: 20, fontSize: 12, textDecoration: 'none' }}>📞 Help: 9327335649</a>
      </div>
      <div style={{ background: '#fff', padding: 16, borderRadius: 16, marginBottom: 14, border: '1px solid #FDE68A' }}>
        <h1 style={{ margin: 0, fontSize: 20, color: '#78350F' }}>🏪 {shop.shop_name_en}</h1>
        <p style={{ margin: '6px 0', fontSize: 13 }}>📍 {shop.area_text || 'Local'} ({shop.pincode || 'All'}) • Free Delivery ₹{shop.free_delivery_above || 500}+</p>
        <a href={`https://wa.me{shop.whatsapp_number}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '8px 14px', borderRadius: 10, textDecoration: 'none', fontSize: 13, fontWeight: 'bold', display: 'inline-block' }}>💬 WhatsApp</a>
      </div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 12, borderRadius: 10, fontWeight: 'bold', marginBottom: 12 }}>{msg}</div>}
      {checkout && (
        <form onSubmit={order} style={{ background: '#FEF3C7', padding: 16, borderRadius: 16, marginBottom: 16, border: '2px solid #F59E0B' }}>
          <h3 style={{ marginTop: 0 }}>🛒 Cart ({cart.length}) • Total: ₹{sub + fee}</h3>
          <button type="button" onClick={getGPS} style={{ ...inp, background: gps ? '#16A34A' : '#2563EB', color: '#fff', fontWeight: 'bold', border: 'none' }}>{gps ? '✅ GPS Attached' : '📍 Share Live GPS Location'}</button>
          <input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={inp} />
          <input placeholder="Mobile *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required style={inp} />
          <input placeholder="Alt Mobile" value={form.alt} onChange={(e) => setForm({ ...form, alt: e.target.value })} style={inp} />
          <input placeholder="Pincode *" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} required style={inp} />
          <input placeholder="House/Street Address *" value={form.addr} onChange={(e) => setForm({ ...form, addr: e.target.value })} required style={inp} />
          <input placeholder="Nearby Landmark *" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} required style={inp} />
          <input placeholder="Service Time Slot (Optional)" value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} style={inp} />
          <button type="submit" style={{ width: '100%', padding: 12, background: '#D97706', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Confirm Order (₹{sub + fee})</button>
        </form>
      )}
      <h2 style={{ fontSize: 17 }}>🛍️ Items ({items.length})</h2>
      {items.map((i) => (
        <div key={i.id} style={{ background: '#fff', padding: 12, borderRadius: 14, marginBottom: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
          {i.image_url && <img src={i.image_url} alt="" style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }} />}
          <div style={{ flex: 1 }}>
            <strong>{i.title_en}</strong>
            <div style={{ color: '#16A34A', fontWeight: 'bold' }}>₹{i.price} {i.mrp > i.price && <span style={{ textDecoration: 'line-through', color: '#999', fontSize: 12 }}>₹{i.mrp}</span>}</div>
          </div>
          {i.in_stock === false ? <span style={{ color: 'red', fontSize: 12 }}>Out of Stock</span> : <button onClick={() => { setCart([...cart, i]); setMsg(`✅ Added ${i.title_en}`); }} style={{ background: '#D97706', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 8, fontWeight: 'bold' }}>+ Add</button>}
        </div>
      ))}
      <div style={{ background: '#fff', padding: 16, borderRadius: 16, marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>⭐ Reviews ({reviews.length})</h3>
        <form onSubmit={addRev}>
          <input placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={inp} />
          <select value={rev.rating} onChange={(e) => setRev({ ...rev, rating: e.target.value })} style={inp}><option value="5">⭐⭐⭐⭐⭐ (5)</option><option value="4">⭐⭐⭐⭐ (4)</option><option value="3">⭐⭐⭐ (3)</option><option value="2">⭐⭐ (2)</option><option value="1">⭐ (1)</option></select>
          <input placeholder="Write review..." value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 10, background: '#1F2937', color: '#fff', border: 'none', borderRadius: 8 }}>Submit Review</button>
        </form>
        {reviews.map((r) => <div key={r.id} style={{ borderTop: '1px solid #eee', padding: '8px 0' }}><strong>{r.customer_name}</strong> {'⭐'.repeat(r.rating)}<p style={{ margin: 0, fontSize: 13 }}>{r.comment}</p></div>)}
      </div>
      {cart.length > 0 && !checkout && <div style={{ position: 'fixed', bottom: 12, left: '5%', width: '90%', maxWidth: 440, background: '#16A34A', color: '#fff', padding: 14, borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong>{cart.length} Items • ₹{sub}</strong><button onClick={() => setCheckout(true)} style={{ background: '#fff', color: '#16A34A', border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 'bold' }}>View Cart →</button></div>}
    </div>
  );
}
