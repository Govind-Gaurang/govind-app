'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function DeliveryPage() {
  const [tab, setTab] = useState('orders');
  const [f, setF] = useState({ name: '', phone: '', vehicle_type: 'Bike', pincode: '', aadhaar: '', pan: '', utr: '' });
  const [orders, setOrders] = useState([]);
  const [fee, setFee] = useState(199);
  const [upi, setUpi] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('delivery_fee_join, upi_id').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) { setFee(data.delivery_fee_join || 199); setUpi(data.upi_id || ''); }
    });
    loadOrders();
  }, []);

  async function loadOrders() {
    const { data } = await supabase.from('orders').select('*').neq('status', 'Delivered').order('created_at', { ascending: false });
    if (data) setOrders(data);
  }

  function maskPhone(p) {
    const s = String(p || '');
    return s.length >= 10 ? s.slice(0, 2) + 'XXXXXX' + s.slice(-2) : '98XXXXXX00';
  }

  function shareGps(o) {
    if (!navigator.geolocation) return alert('GPS not supported');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      await supabase.from('orders').update({ status: 'Out for Delivery', rider_lat: String(pos.coords.latitude), rider_lng: String(pos.coords.longitude) }).eq('id', o.id);
      alert('📡 Live GPS Location Shared with Customer!');
      loadOrders();
    }, () => alert('Allow Location permission'));
  }

  async function completeDelivery(o) {
    const pin = prompt('Ask Customer for 4-Digit Delivery PIN:');
    if (pin !== String(o.delivery_pin)) return alert('❌ Wrong PIN!');
    await supabase.from('orders').update({ status: 'Delivered' }).eq('id', o.id);
    if (o.aff_phone) {
      const comm = Number((Number(o.price || 0) * 0.05).toFixed(2));
      const { data: u } = await supabase.from('user_profiles').select('wallet_balance').eq('phone', o.aff_phone).maybeSingle();
      const nw = Number(((u ? Number(u.wallet_balance || 0) : 0) + comm).toFixed(2));
      await supabase.from('user_profiles').upsert({ phone: o.aff_phone, wallet_balance: nw });
    }
    alert('✅ Order Delivered!');
    loadOrders();
  }

  async function join(e) {
    e.preventDefault();
    const { error } = await supabase.from('delivery_boys').insert([{ name: f.name, phone: f.phone, vehicle_type: f.vehicle_type, pincode: f.pincode, aadhaar_no: f.aadhaar, pan_no: f.pan, reg_fee: fee, payment_utr: f.utr, status: 'pending' }]);
    setMsg(error ? '❌ ' + error.message : '✅ KYC Submitted! Admin will approve shortly.');
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 12 }}>
      <header style={{ background: '#111', color: '#FACC15', padding: 14, borderRadius: 14, marginBottom: 10 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Home</a>
        <h3 style={{ margin: '6px 0 4px' }}>🛵 Govind Delivery Partner</h3>
        <p style={{ display: 'flex', gap: 6, margin: '8px 0 0' }}>
          <span onClick={() => setTab('orders')} style={{ flex: 1, padding: 7, borderRadius: 8, textAlign: 'center', fontSize: 12, fontWeight: 'bold', background: tab === 'orders' ? '#FACC15' : '#334155', color: tab === 'orders' ? '#111' : '#fff' }}>📦 Live Deliveries</span>
          <span onClick={() => setTab('join')} style={{ flex: 1, padding: 7, borderRadius: 8, textAlign: 'center', fontSize: 12, fontWeight: 'bold', background: tab === 'join' ? '#FACC15' : '#334155', color: tab === 'join' ? '#111' : '#fff' }}>📝 Partner KYC (₹{fee})</span>
        </p>
      </header>
      {msg ? <p style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 10, fontSize: 12, fontWeight: 'bold' }}>{msg}</p> : null}
      {tab === 'orders' ? (
        <section>
          <p style={{ background: '#EFF6FF', color: '#1E3A8A', padding: 8, borderRadius: 8, fontSize: 11, border: '1px solid #BFDBFE' }}>
            🛡️ <b>Privacy Shield Active:</b> Customer numbers are masked (`98XXXXXX49`).
          </p>
          {orders.map((o) => (
            <div key={o.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, border: '1px solid #E5E7EB', fontSize: 12 }}>
              <b>{o.item_title}</b> • COD: <b>₹{o.price}</b> • <span>{o.status}</span>
              <p style={{ margin: '4px 0', color: '#334155' }}>📍 {o.address}</p>
              <p style={{ margin: '4px 0', color: '#0369A1', fontWeight: 'bold' }}>👤 Customer: {maskPhone(o.customer_phone)}</p>
              <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '8px 0 6px' }}>
                <a href={'https://google.com' + encodeURIComponent(o.address || '')} target="_blank" style={{ padding: 7, background: '#2563EB', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🗺️ Navigate</a>
                <span onClick={() => shareGps(o)} style={{ padding: 7, background: '#0EA5E9', color: '#fff', borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>📡 Share Live GPS</span>
              </p>
              <span onClick={() => completeDelivery(o)} style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>✅ Verify PIN &amp; Deliver</span>
            </div>
          ))}
        </section>
      ) : (
        <form onSubmit={join} style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
          <input placeholder="Full Name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required style={inp} />
          <input type="tel" placeholder="10-Digit Mobile *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
          <select value={f.vehicle_type} onChange={(e) => setF({ ...f, vehicle_type: e.target.value })} style={inp}><option value="Bike">🏍️ Bike / Scooter</option><option value="Cycle">🚲 Cycle / EV</option><option value="Tempo">🚚 Tempo / Mini Truck</option></select>
          <input placeholder="6-Digit Pincode *" value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value })} required style={inp} />
          <input placeholder="12-Digit Aadhaar *" value={f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: e.target.value })} required style={inp} />
          <input placeholder="10-Digit PAN *" value={f.pan} onChange={(e) => setF({ ...f, pan: e.target.value })} required style={inp} />
          <p style={{ background: '#FEF9C3', padding: 8, borderRadius: 8, fontSize: 12 }}><b>Joining Fee: ₹{fee}</b> • UPI: <b>{upi}</b></p>
          <input placeholder="Payment UTR / Ref No *" value={f.utr} onChange={(e) => setF({ ...f, utr: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit Delivery KYC</button>
        </form>
      )}
    </main>
  );
}
