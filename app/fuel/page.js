'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';

export default function GovindPetroleumPage() {
  const [fuelType, setFuelType] = useState('⛽ Emergency 1–2 Litre Petrol / Diesel SOS (15-Min Rescue)');
  const [loc, setLoc] = useState('');
  const [qty, setQty] = useState('');
  const [ph, setPh] = useState('');

  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12.5, boxSizing: 'border-box' };
  const msg = encodeURIComponent(`⛽ GOVIND PETROLEUM ORDER:\nType: ${fuelType}\nLocation: ${loc}\nQuantity: ${qty}\nMobile: ${ph}`);

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFF7ED', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#7C2D12,#EA580C)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div>
            <h3 style={{ margin: 0, fontSize: 16, color: '#FEF08A' }}>⛽ GOVIND PETROLEUM</h3>
            <small style={{ color: '#FFEDD5', fontSize: 10.5 }}>24×7 Doorstep Fuel SOS • Bulk Site Diesel • CNG &amp; EV Pass</small>
          </div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10, textAlign: 'center', fontSize: 11 }}>
          <div style={{ background: '#fff', padding: 8, borderRadius: 10, border: '1px solid #FDBA74' }}><b>⛽ Petrol</b><br /><span style={{ color: '#16A34A', fontWeight: 'bold' }}>₹94.65/L</span></div>
          <div style={{ background: '#fff', padding: 8, borderRadius: 10, border: '1px solid #FDBA74' }}><b>🛢️ Diesel</b><br /><span style={{ color: '#16A34A', fontWeight: 'bold' }}>₹90.32/L</span></div>
          <div style={{ background: '#fff', padding: 8, borderRadius: 10, border: '1px solid #FDBA74' }}><b>🍃 CNG</b><br /><span style={{ color: '#16A34A', fontWeight: 'bold' }}>₹76.50/Kg</span></div>
        </div>

        <div style={{ background: '#fff', border: '1.5px solid #EA580C', borderRadius: 14, padding: 12, fontSize: 12 }}>
          <b style={{ fontSize: 13.5, color: '#9A3412', display: 'block', marginBottom: 7 }}>🚨 Order Doorstep Petrol / Diesel Delivery:</b>
          <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} style={{ ...inp, fontWeight: 'bold', background: '#FFF7ED' }}>
            <option>⛽ Emergency 1–2 Litre Petrol / Diesel SOS (Roadside/Home)</option>
            <option>🛢️ Bulk Site Diesel Delivery (100L – 5,000L Bowser)</option>
            <option>💳 Govind Fuel Cashback QR / Fleet Pass</option>
          </select>
          <input placeholder="Exact Location / Highway / Landmark *" value={loc} onChange={(e) => setLoc(e.target.value)} style={inp} />
          <input placeholder="Litres Needed (e.g. 2 Litre Petrol / 500L Diesel) *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
          <input type="tel" placeholder="10-Digit Mobile Number *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
          <a href={'https://wa.me' + msg} target="_blank" style={{ display: 'block', padding: 11, background: '#111', color: '#FACC15', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>⚡ Dispatch Govind Fuel Rider Now →</a>
        </div>
      </section>
    </main>
  );
}
