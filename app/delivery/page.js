'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function DeliveryPage() {
  const [tab, setTab] = useState('reg');
  const [phone, setPhone] = useState('');
  const [boy, setBoy] = useState(null);
  const [orders, setOrders] = useState([]);
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', delivery_fee_join: 199 });
  const [f, setF] = useState({ name: '', phone: '', pin: '', area: '', vehicle: 'Bike', lic: '', aadhaar: '', utr: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
  }, []);

  async function login(e) {
    if (e) e.preventDefault();
    const { data } = await supabase.from('delivery_boys').select('*').eq('phone', phone).maybeSingle();
    if (!data) return setMsg('❌ Mobile not found. Register first.');
    setBoy(data); setMsg('');
    const { data: o } = await supabase.from('orders').select('*').eq('delivery_boy_phone', phone).order('created_at', { ascending: false });
    if (o) setOrders(o);
  }

  async function save(e) {
    e.preventDefault();
    const lic = f.lic.trim().toUpperCase();
    if (lic && (await supabase.from('delivery_boys').select('id').eq('license_no', lic).maybeSingle()).data) return setMsg('❌ License already registered!');
    const { data, error } = await supabase.from('delivery_boys').insert([{ name: f.name, phone: f.phone, pincode: f.pin, area_text: f.area, vehicle_type: f.vehicle, license_no: lic, aadhaar_no: f.aadhaar, join_fee: cfg.delivery_fee_join, payment_utr: f.utr, status: 'pending' }]).select().single();
    if (error) setMsg(error.message); else { setBoy(data); setPhone(f.phone); setMsg('✅ Submitted! Admin will verify & approve.'); }
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 14 }}>
      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 12px' }}><a href="/" style={{ color: '#16A34A', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a><b>🛵 Delivery & Ride Partner</b></p>
      {msg && <p style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 8, fontSize: 13 }}>{msg}</p>}
      {!boy ? (
        <section style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <p style={{ display: 'flex', gap: 8 }}><button onClick={() => setTab('reg')} style={{ flex: 1, padding: 8, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8 }}>Join Now</button><button onClick={() => setTab('login')} style={{ flex: 1, padding: 8, background: '#FACC15', border: 'none', borderRadius: 8 }}>Partner Login</button></p>
          {tab === 'login' ? <form onSubmit={login}><input type="tel" placeholder="Registered Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8 }}>Open Dashboard →</button></form> : (
            <form onSubmit={save}>
              <input placeholder="Full Name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required style={inp} />
              <input type="tel" placeholder="10-Digit Mobile *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
              <input placeholder="6-Digit Pincode *" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} required style={inp} />
              <input placeholder="Area, City *" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} required style={inp} />
              <select value={f.vehicle} onChange={(e) => setF({ ...f, vehicle: e.target.value })} style={inp}><option value="Bike">🏍️ Bike / Scooter</option><option value="Auto">🛺 Auto Rickshaw</option><option value="Tempo">🚚 Mini Tempo / Loader</option></select>
              <input placeholder="Driving License No *" value={f.lic} onChange={(e) => setF({ ...f, lic: e.target.value })} required style={inp} />
              <input placeholder="12-Digit Aadhaar No *" value={f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: e.target.value })} required style={inp} />
              <p style={{ background: '#FEF9C3', padding: 8, borderRadius: 8, fontSize: 12 }}><b>Join Fee: ₹{cfg.delivery_fee_join}</b> • UPI: <b>{cfg.upi_id}</b></p>
              <input placeholder="Payment UTR No *" value={f.utr} onChange={(e) => setF({ ...f, utr: e.target.value })} required style={inp} />
              <label style={{ display: 'block', fontSize: 11, marginBottom: 7 }}><input type="checkbox" required /> I agree to Govind Safety & Delivery Terms.</label>
              <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit Partner KYC</button>
            </form>
          )}
        </section>
      ) : (
        <section>
          <p style={{ background: '#fff', padding: 12, borderRadius: 12 }}><b>🛵 {boy.name}</b> ({boy.vehicle_type}) • Status: <b>{boy.status}</b></p>
          <h4 style={{ margin: '10px 0 6px' }}>📦 Assigned Deliveries & Rides ({orders.length})</h4>
          {orders.map((o) => {
            const mapUrl = o.cust_lat && o.cust_lng ? 'https://google.com' + o.cust_lat + ',' + o.cust_lng : 'https://google.com' + encodeURIComponent((o.customer_address || '') + ' ' + (o.pincode || ''));
            return (
              <p key={o.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12, border: '1px solid #E5E7EB' }}>
                <b>{o.item_title}</b> • ₹{o.price} ({o.payment_mode})<br />
                👤 {o.customer_name} • 📍 {o.customer_address} ({o.landmark})<br />
                <a href={mapUrl} target="_blank" style={{ display: 'inline-block', marginTop: 6, marginRight: 6, background: '#2563EB', color: '#fff', padding: '6px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>🗺️ Open Live Google Map</a>
                <a href={'tel:' + o.customer_phone} style={{ display: 'inline-block', marginTop: 6, background: '#16A34A', color: '#fff', padding: '6px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>📞 Call</a>
                {o.status !== 'Delivered' && <button onClick={async () => { const p = prompt('Ask Customer 4-Digit Security PIN:'); if (p === o.delivery_pin) { await supabase.from('orders').update({ status: 'Delivered' }).eq('id', o.id); login(); } else alert('❌ Wrong PIN!'); }} style={{ display: 'block', width: '100%', marginTop: 8, padding: 8, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✅ Complete Delivery (Verify PIN)</button>}
              </p>
            );
          })}
        </section>
      )}
    </main>
  );
}
