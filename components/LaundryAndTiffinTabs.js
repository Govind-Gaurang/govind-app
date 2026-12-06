'use client';
import { useState } from 'react';

export function LaundryPanel({ pickup }) {
  const [pack, setPack] = useState('Wash & Steam Iron (10 Clothes) - ₹149');
  const [clothes, setClothes] = useState('10');
  const [booked, setBooked] = useState(null);
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  function bookLaundry() {
    const order = { id: 'LND' + Date.now().toString().slice(-5), pack, clothes, pickup: pickup || 'Doorstep', status: 'Dhobi Pickup Agent Assigned' };
    localStorage.setItem('govind_active_laundry', JSON.stringify(order));
    setBooked(order);
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11 }}>
      <b style={{ color: '#1E3A8A', fontSize: 13.5 }}>👕 Laundry &amp; Dry Clean (Doorstep Pickup)</b>
      <small style={{ display: 'block', color: '#475569', fontSize: 10.5, margin: '3px 0 8px' }}>Zero charge from rider • Commission from laundry partner + ₹20 pickup fee</small>
      <select value={pack} onChange={(e) => setPack(e.target.value)} style={inp}>
        <option>Wash &amp; Steam Iron (10 Clothes) - ₹149</option>
        <option>Heavy Dry Clean (Suit / Saree / Jacket) - ₹199</option>
        <option>Blanket / Curtain Deep Wash - ₹249</option>
      </select>
      <input type="number" placeholder="Number of Clothes *" value={clothes} onChange={(e) => setClothes(e.target.value)} style={inp} />
      <button onClick={bookLaundry} style={{ width: '100%', padding: 11, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🧺 Book Laundry Pickup Now →</button>
      {booked && <p style={{ marginTop: 8, padding: 8, background: '#EFF6FF', borderRadius: 8, fontSize: 11, color: '#1E3A8A' }}>✅ Order <b>{booked.id}</b>: {booked.pack} ({booked.clothes} pcs) • {booked.status}</p>}
    </div>
  );
}

export function TiffinPanel({ pickup }) {
  const [meal, setMeal] = useState('Full Gujarati Thali (Lunch/Dinner) - ₹85');
  const [planType, setPlanType] = useState('Single Trial Tiffin (Today)');
  const [booked, setBooked] = useState(null);
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  function bookTiffin() {
    const order = { id: 'TFN' + Date.now().toString().slice(-5), meal, planType, pickup: pickup || 'Doorstep', status: 'Assigned to Recharge Delivery Rider' };
    localStorage.setItem('govind_active_tiffin', JSON.stringify(order));
    setBooked(order);
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #D97706', borderRadius: 12, padding: 11 }}>
      <b style={{ color: '#92400E', fontSize: 13.5 }}>🍱 Ghar-Nu Tiffin (Hot Homemade Dabba)</b>
      <small style={{ display: 'block', color: '#475569', fontSize: 10.5, margin: '3px 0 8px' }}>Delivered by Ride Apna Govind Recharge Fleet • Lunch 12 PM &amp; Dinner 8 PM</small>
      <select value={meal} onChange={(e) => setMeal(e.target.value)} style={inp}>
        <option>Full Gujarati Thali (4 Roti, 2 Sabji, Dal-Rice) - ₹85</option>
        <option>Student / Diet Mini Tiffin (4 Roti, 1 Sabji, Khichdi) - ₹65</option>
        <option>Monthly Pass (60 Tiffins Lunch + Dinner) - ₹3,999</option>
      </select>
      <select value={planType} onChange={(e) => setPlanType(e.target.value)} style={inp}>
        <option>Single Trial Tiffin (Today)</option>
        <option>7-Day Weekly Subscription</option>
        <option>30-Day Monthly Subscription</option>
      </select>
      <button onClick={bookTiffin} style={{ width: '100%', padding: 11, background: '#D97706', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🛵 Order Ghar-Nu Tiffin Now →</button>
      {booked && <p style={{ marginTop: 8, padding: 8, background: '#FEF3C7', borderRadius: 8, fontSize: 11, color: '#92400E' }}>✅ Order <b>{booked.id}</b>: {booked.meal} • {booked.status}</p>}
    </div>
  );
}
