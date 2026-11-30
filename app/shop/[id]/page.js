'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

export default function ShopPublicPage({ params }) {
  const shopId = params.id;
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', cod_limit: 3000 });
  const [cart, setCart] = useState([]);
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', pin: '', addr: '', landmark: '', slot: '', utr: '' });
  const [gps, setGps] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const ph = localStorage.getItem('govind_phone') || '';
    const pf = JSON.parse(localStorage.getItem('govind_prof') || '{}');
    setForm((f) => ({ ...f, phone: ph, name: pf.full_name || '', pin: pf.pincode || '', addr: `${pf.address || ''} ${pf.area_text || ''}`.trim(), landmark: pf.landmark || '' }));
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
    if (shopId) {
      supabase.from('shops').select('*').eq('id', shopId).single().then(({ data }) => data && setShop(data));
      supabase.from('listings').select('*').eq('shop_id', shopId).then(({ data }) => data && setItems(data));
    }
  }, [shopId]);

  const sub = cart.reduce((a, b) => a + Number(b.price), 0);
  const fee = shop ? (sub >= Number(shop.free_delivery_above || 500) ? 0 : Number(shop.delivery_fee || 0)) : 0;
  const total = sub + fee;
  const mustPrepay = total > Number(cfg.cod_limit || 3000);

  async function order(e) {
    e.preventDefault();
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const { error } = await supabase.from('orders').insert([{
      shop_id: shopId, customer_name: form.name, customer_phone: form.phone, pincode: form.pin,
      customer_address: form.addr, landmark: form.landmark, service_slot: form.slot, cust_lat: gps?.lat, cust_lng: gps?.lng,
      item_title: `${cart.length}x: ${cart.map((c) => c.title_en).join(', ')}`, price: total, delivery_charge: fee,
      delivery_pin: otp, payment_mode: mustPrepay ? 'UPI' : 'COD', payment_utr: form.utr || null, status: 'Order Placed'
    }]);
    if (error) setMsg(error.message);
    else { setMsg(`🎉 Confirmed! 4-Digit Security PIN: ${otp}`); setCart([]); setCheckout(false); }
  }

  if (!shop) return <div style={{ padding: 20 }}>Loading Store...</div>;
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 14, paddingBottom: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><a href="/" style={{ color: '#16A34A', fontWeight: 'bold', textDecoration: 'none' }}>← Back</a><a href="tel:9327335649" style={{ background: '#111', color: '#fff', padding: '5px 10px', borderRadius: 14, fontSize: 11, textDecoration: 'none' }}>🎧 Help</a></div>
      <div style={{ background: '#fff', padding: 14, borderRadius: 16, marginBottom: 12, border: '1px solid #E5E7EB' }}>
        <h1 style={{ margin: 0, fontSize: 19 }}>{shop.shop_name_en}</h1>
        <p style={{ margin: '4px 0', fontSize: 12, color: '#6B7280' }}>{shop.category_name} • 📍 {shop.area_text} ({shop.pincode})</p>
        <a href={`https://wa.me{shop.whatsapp_number}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '6px 12px', borderRadius: 8, textDecoration: 'none', fontSize: 12, fontWeight: 'bold', display: 'inline-block' }}>💬 WhatsApp Partner</a>
      </div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 12, borderRadius: 10, fontWeight: 'bold', marginBottom: 12, fontSize: 13 }}>{msg}</div>}
      {checkout && (
        <form onSubmit={order} style={{ background: '#FEF9C3', padding: 14, borderRadius: 14, marginBottom: 14, border: '2px solid #FACC15' }}>
          <h3 style={{ marginTop: 0, fontSize: 16 }}>🛒 Checkout ({cart.length}) • Total: ₹{total}</h3>
          <button type="button" onClick={() => navigator.geolocation?.getCurrentPosition((p) => { setGps({ lat: p.coords.latitude, lng: p.coords.longitude }); alert('📍 GPS Captured!'); })} style={{ ...inp, background: gps ? '#16A34A' : '#2563EB', color: '#fff', fontWeight: 'bold', border: 'none' }}>{gps ? '✅ Live GPS Attached' : '📍 Share Live GPS Location'}</button>
          <input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={inp} />
          <input placeholder="Mobile Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required style={inp} />
          <input placeholder="Pincode *" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} required style={inp} />
          <input placeholder="House No, Area, Society *" value={form.addr} onChange={(e) => setForm({ ...form, addr: e.target.value })} required style={inp} />
          <input placeholder="Nearby Landmark *" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} required style={inp} />
          <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} style={inp}><option value="">⏰ Instant Delivery / Anytime</option><option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option><option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option><option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option></select>
          {mustPrepay ? (
            <div style={{ background: '#FEE2E2', padding: 10, borderRadius: 8, marginBottom: 8, fontSize: 12 }}><strong>🔒 High-Value (Above ₹{cfg.cod_limit}): COD Disabled!</strong><br />Pay ₹{total} to UPI: <b>{cfg.upi_id}</b><br /><a href={`upi://pay?pa=${cfg.upi_id}&pn=GovindApp&am=${total}&cu=INR`} style={{ display: 'inline-block', margin: '6px 0', background: '#2563EB', color: '#fff', padding: '5px 10px', borderRadius: 6, textDecoration: 'none', fontWeight: 'bold' }}>📲 Pay ₹{total} via UPI</a><input placeholder="Enter Payment UTR No *" value={form.utr} onChange={(e) => setForm({ ...form, utr: e.target.value })} required style={{ ...inp, marginBottom: 0 }} /></div>
          ) : <div style={{ fontSize: 12, color: '#16A34A', fontWeight: 'bold', marginBottom: 8 }}>💵 Cash on Delivery (COD) Available</div>}
          <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Confirm Order / Booking (₹{total})</button>
        </form>
      )}
      {items.map((i) => (
        <div key={i.id} style={{ background: '#fff', padding: 12, borderRadius: 14, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #E5E7EB' }}>
          <div style={{ flex: 1, paddingRight: 10 }}>
            <strong style={{ fontSize: 15 }}>{i.title_en}</strong>
            <div style={{ color: '#16A34A', fontWeight: 'bold', fontSize: 14, marginTop: 4 }}>₹{i.price} {i.mrp > i.price && <span style={{ textDecoration: 'line-through', color: '#9CA3AF', fontSize: 12 }}>₹{i.mrp}</span>}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            {i.image_url && <img src={i.image_url} alt="" style={{ width: 76, height: 76, borderRadius: 12, objectFit: 'cover', display: 'block', marginBottom: 4 }} />}
            <button onClick={() => { setCart([...cart, i]); setMsg(`✅ Added ${i.title_en}`); }} style={{ background: '#FEF9C3', color: '#16A34A', border: '1px solid #16A34A', padding: '5px 14px', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}>+ ADD</button>
          </div>
        </div>
      ))}
      {cart.length > 0 && !checkout && <div style={{ position: 'fixed', bottom: 12, left: '5%', width: '90%', maxWidth: 440, background: '#16A34A', color: '#fff', padding: 12, borderRadius: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong>{cart.length} Items • ₹{sub}</strong><button onClick={() => setCheckout(true)} style={{ background: '#fff', color: '#16A34A', border: 'none', padding: '7px 14px', borderRadius: 8, fontWeight: 'bold' }}>View Cart →</button></div>}
    </div>
  );
}
