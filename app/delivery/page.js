'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function DeliveryPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [pinInputs, setPinInputs] = useState({});
  const [msg, setMsg] = useState('');

  async function loadTasks(e) {
    if (e) e.preventDefault();
    const { data } = await supabase.from('orders').select('*').eq('delivery_boy_phone', phone).order('created_at', { ascending: false });
    setOrders(data || []);
    setLoaded(true);
  }

  async function completeOrder(o) {
    const entered = pinInputs[o.id] || '';
    if (o.delivery_pin && entered !== o.delivery_pin) {
      return alert('❌ Wrong 4-Digit Security PIN! Ask customer for PIN.');
    }
    await supabase.from('orders').update({ status: 'Delivered' }).eq('id', o.id);
    setMsg('🎉 Order Marked as Delivered!');
    loadTasks();
  }

  const inp = { width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#EFF6FF', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <a href="/" style={{ textDecoration: 'none', color: '#1D4ED8', fontWeight: 'bold' }}>← Home</a>
        <h1 style={{ margin: 0, fontSize: 18, color: '#1E3A8A' }}>🛵 Delivery Partner</h1>
        <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', padding: '4px 10px', borderRadius: 12, fontSize: 12, textDecoration: 'none' }}>🆘 Help</a>
      </div>

      <form onSubmit={loadTasks} style={{ background: '#fff', padding: 16, borderRadius: 16, marginBottom: 16 }}>
        <label style={{ fontWeight: 'bold', fontSize: 14, display: 'block', marginBottom: 8 }}>Enter Your Registered Mobile Number:</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="tel" placeholder="e.g. 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required style={{ ...inp, flex: 1 }} />
          <button type="submit" style={{ padding: '10px 16px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login</button>
        </div>
      </form>

      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: 12, borderRadius: 10, fontWeight: 'bold', marginBottom: 12 }}>{msg}</div>}

      {loaded && orders.length === 0 && <p style={{ background: '#fff', padding: 16, borderRadius: 12, textAlign: 'center' }}>No deliveries assigned to this number yet.</p>}

      {orders.map((o) => (
        <div key={o.id} style={{ background: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, border: '1px solid #BFDBFE' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <strong>{o.item_title}</strong>
            <span style={{ background: o.status === 'Delivered' ? '#DCFCE7' : '#FEF3C7', padding: '2px 8px', borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>{o.status}</span>
          </div>
          <div style={{ fontSize: 14, marginBottom: 4 }}>💰 Collect Cash (COD): <strong>₹{o.price}</strong></div>
          <div style={{ fontSize: 13, color: '#374151', marginBottom: 4 }}>👤 {o.customer_name} • 📍 {o.customer_address} ({o.pincode})</div>
          {o.landmark && <div style={{ fontSize: 13, color: '#B45309', marginBottom: 8 }}>🏛️ Landmark: <strong>{o.landmark}</strong></div>}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <a href={`tel:${o.customer_phone}`} style={{ flex: 1, textAlign: 'center', background: '#16A34A', color: '#fff', padding: 8, borderRadius: 8, textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>📞 Call</a>
            <a href={`https://wa.me{o.customer_phone}?text=Hello%20from%20Govind%20Delivery,%20please%20share%20your%20Live%20Location`} target="_blank" style={{ flex: 1, textAlign: 'center', background: '#25D366', color: '#fff', padding: 8, borderRadius: 8, textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>💬 Ask Location</a>
            {o.cust_lat && o.cust_lng && (
              <a href={`https://google.com{o.cust_lat},${o.cust_lng}`} target="_blank" style={{ width: '100%', textAlign: 'center', background: '#2563EB', color: '#fff', padding: 8, borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 'bold' }}>🗺️ Navigate in Google Maps</a>
            )}
          </div>

          {o.status !== 'Delivered' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="tel" maxLength={4} placeholder="4-Digit Customer PIN" value={pinInputs[o.id] || ''} onChange={(e) => setPinInputs({ ...pinInputs, [o.id]: e.target.value })} style={{ ...inp, flex: 1 }} />
              <button onClick={() => completeOrder(o)} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '10px 14px', borderRadius: 8, fontWeight: 'bold' }}>Verify & Deliver</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
