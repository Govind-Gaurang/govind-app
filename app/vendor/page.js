'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import VendorAddItem from '../../components/VendorAddItem';

export default function VendorPage() {
  const [tab, setTab] = useState('reg');
  const [phone, setPhone] = useState('');
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', shop_fee: 499 });
  const [cats, setCats] = useState([]);
  const [shop, setShop] = useState(null);
  const [sForm, setSForm] = useState({ name: '', cat: '', phone: '', pin: '', area: '', scope: 'pincode', aadhaar: '', pan: '', utr: '' });
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [delBoy, setDelBoy] = useState({ name: '', phone: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
  }, []);

  async function loginMobile(e) {
    if (e) e.preventDefault();
    const { data: s } = await supabase.from('shops').select('*').eq('whatsapp_number', phone).maybeSingle();
    if (!s) return setMsg('❌ Mobile not found. Click "New Register".');
    setShop(s); setMsg('');
    const { data: it } = await supabase.from('listings').select('*').eq('shop_id', s.id);
    const { data: or } = await supabase.from('orders').select('*').eq('shop_id', s.id).order('created_at', { ascending: false });
    if (it) setListings(it); if (or) setOrders(or);
  }

  async function saveShop(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('shops').insert([{ shop_name_en: sForm.name, shop_name_gu: sForm.name, category_name: sForm.cat, delivery_scope: sForm.scope, whatsapp_number: sForm.phone, pincode: sForm.pin, area_text: sForm.area, aadhaar_no: sForm.aadhaar, pan_no: sForm.pan, reg_fee: cfg.shop_fee, payment_utr: sForm.utr, status: 'pending' }]).select().single();
    if (error) setMsg(error.message); else { setShop(data); setPhone(sForm.phone); setMsg('✅ Submitted! Admin will approve soon.'); }
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><a href="/" style={{ color: '#16A34A', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a><strong>🏪 Partner & Shop Portal</strong></div>
      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 13, fontWeight: 'bold' }}>{msg}</div>}
      {!shop ? (
        <div style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button onClick={() => setTab('reg')} style={{ flex: 1, padding: 8, background: tab === 'reg' ? '#16A34A' : '#E5E7EB', color: tab === 'reg' ? '#fff' : '#000', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>New Register</button>
            <button onClick={() => setTab('login')} style={{ flex: 1, padding: 8, background: tab === 'login' ? '#FACC15' : '#E5E7EB', color: '#000', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Mobile Login</button>
          </div>
          {tab === 'login' ? (
            <form onSubmit={loginMobile}><input type="tel" placeholder="Registered Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Open Dashboard →</button></form>
          ) : (
            <form onSubmit={saveShop}>
              <input placeholder="Shop / Service Name *" value={sForm.name} onChange={(e) => setSForm({ ...sForm, name: e.target.value })} required style={inp} />
              <select value={sForm.cat} onChange={(e) => setSForm({ ...sForm, cat: e.target.value })} required style={inp}><option value="">-- Select Category * --</option>{cats.map((c) => <option key={c.id} value={c.name_en}>{c.icon} {c.name_en}</option>)}</select>
              <input type="tel" placeholder="10-Digit Mobile / WhatsApp *" value={sForm.phone} onChange={(e) => setSForm({ ...sForm, phone: e.target.value })} required style={inp} />
              <input placeholder="6-Digit Pincode *" value={sForm.pin} onChange={(e) => setSForm({ ...sForm, pin: e.target.value })} required style={inp} />
              <input placeholder="Area, City *" value={sForm.area} onChange={(e) => setSForm({ ...sForm, area: e.target.value })} required style={inp} />
              <select value={sForm.scope} onChange={(e) => setSForm({ ...sForm, scope: e.target.value })} style={inp}><option value="pincode">⚡ Only My Pincode</option><option value="city">🌆 Full City Coverage</option></select>
              <input placeholder="12-Digit Aadhaar No *" value={sForm.aadhaar} onChange={(e) => setSForm({ ...sForm, aadhaar: e.target.value })} required style={inp} />
              <input placeholder="10-Digit PAN No *" value={sForm.pan} onChange={(e) => setSForm({ ...sForm, pan: e.target.value })} required style={inp} />
              <div style={{ background: '#FEF9C3', padding: 10, borderRadius: 10, marginBottom: 8, fontSize: 12 }}><strong>💳 Fee: ₹{cfg.shop_fee}</strong> • UPI: <b>{cfg.upi_id}</b><br /><a href={`upi://pay?pa=${cfg.upi_id}&pn=GovindApp&am=${cfg.shop_fee}&cu=INR`} style={{ display: 'inline-block', marginTop: 6, background: '#2563EB', color: '#fff', padding: '5px 10px', borderRadius: 6, textDecoration: 'none', fontWeight: 'bold' }}>📲 Pay ₹{cfg.shop_fee} Now</a></div>
              <input placeholder="Payment UTR / Ref No *" value={sForm.utr} onChange={(e) => setSForm({ ...sForm, utr: e.target.value })} required style={inp} />
              <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit Store / Service</button>
            </form>
          )}
        </div>
      ) : (
        <div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}><strong>{shop.shop_name_en}</strong> • <b>{shop.status}</b> ({shop.category_name})</div>
          <div style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 8px' }}>📦 Orders ({orders.length})</h4>
            {orders.map((o) => <div key={o.id} style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, marginBottom: 8, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} ({o.payment_mode}) • {o.status}<br />👤 {o.customer_name} ({o.customer_phone}) • 📍 {o.customer_address}{!o.delivery_boy_name && <div style={{ marginTop: 6 }}><input placeholder="Boy Name" value={delBoy.name} onChange={(e) => setDelBoy({ ...delBoy, name: e.target.value })} style={inp} /><input placeholder="Boy Mobile" value={delBoy.phone} onChange={(e) => setDelBoy({ ...delBoy, phone: e.target.value })} style={inp} /><button onClick={async () => { await supabase.from('orders').update({ delivery_boy_name: delBoy.name, delivery_boy_phone: delBoy.phone, status: 'Out for Delivery' }).eq('id', o.id); loginMobile(); }} style={{ width: '100%', padding: 7, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6 }}>Assign Boy</button></div>}</div>)}
          </div>
          <VendorAddItem shopId={shop.id} count={listings.length} onAdded={(d) => { setListings([...listings, d]); setMsg('✅ Item Added!'); }} />
        </div>
      )}
    </div>
  );
}
