'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function DeliveryPage() {
  const [tab, setTab] = useState('login');
  const [cfg, setCfg] = useState({ upi_id: '9327335649@ybl', delivery_fee_join: 199, boy_cash_limit: 2500 });
  const [phone, setPhone] = useState('');
  const [boy, setBoy] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [pool, setPool] = useState([]);
  const [reg, setReg] = useState({ name: '', phone: '', email: '', pin: '', area: '', vehicle: 'Bike', aadhaar: '', pan: '', utr: '' });
  const [otps, setOtps] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data)); }, []);

  async function login(e) {
    if (e) e.preventDefault();
    const { data: b } = await supabase.from('delivery_boys').select('*').eq('phone', phone).maybeSingle();
    if (!b) return setMsg('❌ Number not registered. Click "New Partner Register" above.');
    if (b.status !== 'approved') return setMsg('⏳ Account Pending Approval by Admin.');
    setBoy(b); setMsg('');
    const { data: mo } = await supabase.from('orders').select('*').eq('delivery_boy_phone', phone).order('created_at', { ascending: false });
    const { data: po } = await supabase.from('orders').select('*').eq('status', 'Order Placed').is('delivery_boy_phone', null).order('created_at', { ascending: false });
    setMyOrders(mo || []); setPool(po || []);
  }

  async function registerBoy(e) {
    e.preventDefault();
    const { error } = await supabase.from('delivery_boys').insert([{ name: reg.name, phone: reg.phone, email: reg.email, pincode: reg.pin, area_text: reg.area, vehicle: reg.vehicle, aadhaar_no: reg.aadhaar, pan_no: reg.pan, payment_utr: reg.utr, status: 'pending' }]);
    if (error) setMsg(error.message);
    else { setMsg('✅ Application Submitted! Admin will approve after KYC & UTR check.'); setTab('login'); }
  }

  const cashInHand = myOrders.filter((o) => o.status === 'Delivered' && o.payment_mode !== 'UPI').reduce((a, b) => a + Number(b.price || 0), 0);
  const limitReached = cashInHand >= Number(cfg.boy_cash_limit || 2500);
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#EFF6FF', padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><a href="/" style={{ color: '#1D4ED8', fontWeight: 'bold', textDecoration: 'none' }}>← Home</a><strong>🛵 Delivery Partner</strong></div>
      {msg && <div style={{ background: '#FEF3C7', color: '#92400E', padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 13, fontWeight: 'bold' }}>{msg}</div>}
      {!boy ? (
        <div style={{ background: '#fff', padding: 16, borderRadius: 14 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button onClick={() => setTab('login')} style={{ flex: 1, padding: 8, background: tab === 'login' ? '#2563EB' : '#E5E7EB', color: tab === 'login' ? '#fff' : '#000', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Partner Login</button>
            <button onClick={() => setTab('reg')} style={{ flex: 1, padding: 8, background: tab === 'reg' ? '#16A34A' : '#E5E7EB', color: tab === 'reg' ? '#fff' : '#000', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>New Partner Register</button>
          </div>
          {tab === 'login' ? (
            <form onSubmit={login}><input type="tel" placeholder="Registered Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inp} /><button type="submit" style={{ width: '100%', padding: 11, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Login</button></form>
          ) : (
            <form onSubmit={registerBoy}>
              <input placeholder="Full Name *" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} required style={inp} />
              <input type="tel" placeholder="Mobile Number *" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} required style={inp} />
              <input type="email" placeholder="Gmail Address *" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} required style={inp} />
              <input placeholder="Pincode *" value={reg.pin} onChange={(e) => setReg({ ...reg, pin: e.target.value })} required style={inp} />
              <input placeholder="Area, City *" value={reg.area} onChange={(e) => setReg({ ...reg, area: e.target.value })} required style={inp} />
              <select value={reg.vehicle} onChange={(e) => setReg({ ...reg, vehicle: e.target.value })} style={inp}><option value="Bike">🏍️ Bike</option><option value="Scooter">🛵 Scooter</option><option value="Cycle">🚲 Cycle</option></select>
              <input placeholder="12-Digit Aadhaar No *" value={reg.aadhaar} onChange={(e) => setReg({ ...reg, aadhaar: e.target.value })} required style={inp} />
              <input placeholder="10-Digit PAN No *" value={reg.pan} onChange={(e) => setReg({ ...reg, pan: e.target.value })} required style={inp} />
              <div style={{ background: '#FEF3C7', padding: 10, borderRadius: 8, marginBottom: 8, fontSize: 12 }}><strong>💳 Kit & Security Fee: ₹{cfg.delivery_fee_join}</strong> • UPI: <b>{cfg.upi_id}</b><br /><a href={`upi://pay?pa=${cfg.upi_id}&pn=GovindApp&am=${cfg.delivery_fee_join}&cu=INR`} style={{ display: 'inline-block', marginTop: 6, background: '#2563EB', color: '#fff', padding: '5px 10px', borderRadius: 6, textDecoration: 'none', fontWeight: 'bold' }}>📲 Pay ₹{cfg.delivery_fee_join} Now</a></div>
              <input placeholder="Payment UTR / Ref No *" value={reg.utr} onChange={(e) => setReg({ ...reg, utr: e.target.value })} required style={inp} />
              <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit KYC & Join</button>
            </form>
          )}
        </div>
      ) : (
        <div>
          <div style={{ background: limitReached ? '#FEE2E2' : '#fff', padding: 12, borderRadius: 12, marginBottom: 12, border: '1px solid #93C5FD', fontSize: 13 }}>
            <strong>👋 {boy.name}</strong> ({boy.area_text})<br />💰 Cash in Hand: <b>₹{cashInHand}</b> / Limit: ₹{cfg.boy_cash_limit} {limitReached && <span style={{ color: 'red', fontWeight: 'bold' }}>(⚠️ Limit Full! Deposit Cash to Admin UPI)</span>}
          </div>
          {!limitReached && pool.length > 0 && (
            <div style={{ background: '#DCFCE7', padding: 12, borderRadius: 12, marginBottom: 12 }}>
              <h4 style={{ margin: '0 0 8px' }}>🔔 Available New Orders ({pool.length})</h4>
              {pool.map((o) => <div key={o.id} style={{ background: '#fff', padding: 8, borderRadius: 8, marginBottom: 6, fontSize: 12 }}><strong>{o.item_title}</strong> • ₹{o.price} ({o.pincode})<button onClick={async () => { await supabase.from('orders').update({ delivery_boy_name: boy.name, delivery_boy_phone: boy.phone, status: 'Out for Delivery' }).eq('id', o.id); login(); }} style={{ width: '100%', marginTop: 6, padding: 7, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 'bold' }}>⚡ Accept Order</button></div>)}
            </div>
          )}
          <h4 style={{ margin: '0 0 8px' }}>📦 My Deliveries ({myOrders.length})</h4>
          {myOrders.map((o) => (
            <div key={o.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, fontSize: 12 }}>
              <strong>{o.item_title}</strong> • <b>{o.status}</b><br />{o.payment_mode === 'UPI' ? '✅ PAID ONLINE (Do NOT collect cash)' : `💵 Collect Cash: ₹${o.price}`}<br />👤 {o.customer_name} • 📍 {o.customer_address} ({o.landmark})
              <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}><a href={`tel:${o.customer_phone}`} style={{ flex: 1, textAlign: 'center', background: '#16A34A', color: '#fff', padding: 6, borderRadius: 6, textDecoration: 'none' }}>📞 Call</a>{o.cust_lat && <a href={`https://google.com{o.cust_lat},${o.cust_lng}`} target="_blank" style={{ flex: 1, textAlign: 'center', background: '#2563EB', color: '#fff', padding: 6, borderRadius: 6, textDecoration: 'none' }}>🗺️ Maps</a>}</div>
              {o.status !== 'Delivered' && <div style={{ display: 'flex', gap: 6 }}><input maxLength={4} placeholder="4-Digit PIN" value={otps[o.id] || ''} onChange={(e) => setOtps({ ...otps, [o.id]: e.target.value })} style={{ ...inp, flex: 1, marginBottom: 0 }} /><button onClick={async () => { if (o.delivery_pin && otps[o.id] !== o.delivery_pin) return alert('Wrong PIN'); await supabase.from('orders').update({ status: 'Delivered' }).eq('id', o.id); login(); }} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 6, fontWeight: 'bold' }}>Deliver</button></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
