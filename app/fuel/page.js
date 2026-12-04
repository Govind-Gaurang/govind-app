'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';

export default function GovindPetroleumPage() {
  const [fuel, setFuel] = useState('⛽ Petrol');
  const [ltr, setLtr] = useState('1 Litre');
  const [loc, setLoc] = useState('');
  const [ph, setPh] = useState('');

  function detectGps() {
    navigator.geolocation?.getCurrentPosition(async (p) => {
      const d = await (await fetch(`https://openstreetmap.org{p.coords.latitude}&lon=${p.coords.longitude}`)).json();
      if (d.display_name) setLoc(d.display_name.split(',').slice(0, 4).join(','));
    }, () => alert('📍 Please allow Location permission or type your address.'));
  }

  const rates = { '⛽ Petrol': 94.65, '🛢️ Diesel': 90.32, '🍃 CNG': 76.5 };
  const numLtr = parseInt(ltr) || 1;
  const estTotal = Math.round(rates[fuel] * numLtr + 30);
  const inp = { width: '100%', padding: 10, marginBottom: 8, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12.5, boxSizing: 'border-box' };
  const msg = encodeURIComponent(`⛽ GOVIND PETROLEUM ORDER:\nFuel: ${fuel}\nQuantity: ${ltr}\nEst. Total (inc. ₹30 delivery): ₹${estTotal}\nLocation: ${loc}\nMobile: ${ph}`);

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFF7ED', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#7C2D12,#EA580C)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div>
            <h3 style={{ margin: 0, fontSize: 16, color: '#FEF08A' }}>⛽ GOVIND PETROLEUM</h3>
            <small style={{ color: '#FFEDD5', fontSize: 10.5 }}>15-Min Emergency Fuel SOS • Doorstep Petrol &amp; Diesel</small>
          </div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10, textAlign: 'center', fontSize: 11 }}>
          {Object.entries(rates).map(([k, v]) => (
            <div key={k} onClick={() => setFuel(k)} style={{ background: fuel === k ? '#FEF08A' : '#fff', padding: 8, borderRadius: 10, border: fuel === k ? '2px solid #EA580C' : '1px solid #FDBA74' }}>
              <b>{k}</b><br /><span style={{ color: '#16A34A', fontWeight: 'bold' }}>₹{v}/L</span>
            </div>
          ))}
        </div>

        <div style={{ background: '#fff', border: '1.5px solid #EA580C', borderRadius: 14, padding: 12, fontSize: 12 }}>
          <b style={{ fontSize: 13.5, color: '#9A3412', display: 'block', marginBottom: 7 }}>Select Fuel &amp; Quantity:</b>
          <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
            <select value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ ...inp, fontWeight: 'bold', background: '#FFF7ED' }}>
              <option>⛽ Petrol</option>
              <option>🛢️ Diesel</option>
              <option>🍃 CNG</option>
            </select>
            <select value={ltr} onChange={(e) => setLtr(e.target.value)} style={{ ...inp, fontWeight: 'bold', background: '#FFF7ED' }}>
              {['1 Litre', '2 Litres', '5 Litres', '10 Litres', '15 Litres', '20 Litres', '30 Litres', '100 Litres (Bulk)'].map((q) => <option key={q}>{q}</option>)}
            </select>
          </p>

          <button type="button" onClick={detectGps} style={{ width: '100%', padding: 9, marginBottom: 7, background: '#EFF6FF', color: '#1D4ED8', border: '1.5px solid #3B82F6', borderRadius: 9, fontWeight: 'bold', fontSize: 12 }}>📍 Use My Current Location (Auto-Fill GPS)</button>
          <input placeholder="Exact Location / Highway / Landmark *" value={loc} onChange={(e) => setLoc(e.target.value)} style={inp} />
          <input type="tel" placeholder="10-Digit Mobile Number *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />

          <a href={'https://wa.me' + msg} target="_blank" style={{ display: 'block', padding: 11, background: '#111', color: '#FACC15', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13 }}>⚡ Order {ltr} {fuel} (Est. ₹{estTotal}) →</a>
        </div>
      </section>
    </main>
  );
}
