'use client';
import { useState, useEffect } from 'react';
import InstantQrPay from '../../components/InstantQrPay';

const CITY_LIST = ['Bhavnagar', 'Ahmedabad', 'Surat', 'Rajkot', 'Vadodara', 'Mumbai', 'Delhi', 'Kolkata', 'Bengaluru', 'Jaipur'];

export default function FuelPage() {
  const [city, setCity] = useState('Bhavnagar');
  const [rates, setRates] = useState({ petrol: 96.18, diesel: 91.92, cng: 76.25, lpg: 810, updated: 'Today 06:00 AM' });
  const [mode, setMode] = useState('fuel');
  const [fuelType, setFuelType] = useState('Petrol');
  const [litres, setLitres] = useState(2);
  const [gasBrand, setGasBrand] = useState('Indane Gas (14.2 Kg)');
  const [addr, setAddr] = useState('');
  const [pay, setPay] = useState(false);

  useEffect(() => {
    fetch(`/api/fuel?city=${encodeURIComponent(city)}`).then((r) => r.json()).then((d) => d?.petrol && setRates(d));
  }, [city]);

  const unitPrice = fuelType === 'Petrol' ? rates.petrol : rates.diesel;
  const totalAmt = mode === 'fuel' ? Math.round(unitPrice * litres + 39) : Math.round(rates.lpg + 49);
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', padding: 12, fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ background: '#111827', color: '#FACC15', padding: 11, borderRadius: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
        <a href="/" style={{ background: '#FACC15', color: '#111', padding: '5px 9px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11.5 }}>← Home</a>
        <b style={{ fontSize: 14 }}>⛽ GOVIND PETROL &amp; LPG GAS</b>
        <select value={city} onChange={(e) => setCity(e.target.value)} style={{ padding: '4px 6px', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>{CITY_LIST.map((c) => <option key={c}>{c}</option>)}</select>
      </header>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 10, marginBottom: 9, border: '1.5px solid #FACC15' }}>
        <small style={{ color: '#94A3B8', fontSize: 9.5, display: 'block', marginBottom: 5 }}>● LIVE DAILY RATES ({city.toUpperCase()} • {rates.updated})</small>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, textAlign: 'center' }}>
          {[['Petrol', `₹${rates.petrol}/L`, '#4ADE80'], ['Diesel', `₹${rates.diesel}/L`, '#38BDF8'], ['CNG', `₹${rates.cng}/Kg`, '#FACC15'], ['LPG 14.2kg', `₹${rates.lpg}`, '#FB923C']].map(([k, v, col]) => (
            <div key={k} style={{ background: '#1E293B', padding: 6, borderRadius: 8 }}><small style={{ fontSize: 9, color: '#CBD5E1', display: 'block' }}>{k}</small><b style={{ fontSize: 11, color: col }}>{v}</b></div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 9 }}>
        <span onClick={() => { setMode('fuel'); setPay(false); }} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: mode === 'fuel' ? '#DC2626' : '#fff', color: mode === 'fuel' ? '#fff' : '#111', border: '1px solid #CBD5E1' }}>🚗 15-Min Emergency Fuel</span>
        <span onClick={() => { setMode('lpg'); setPay(false); }} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: mode === 'lpg' ? '#16A34A' : '#fff', color: mode === 'lpg' ? '#fff' : '#111', border: '1px solid #CBD5E1' }}>🔥 30-Min LPG Cylinder</span>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 11, fontSize: 12, marginBottom: 9 }}>
        {mode === 'fuel' ? (
          <>
            <b style={{ display: 'block', marginBottom: 6 }}>⛽ Emergency Jerry-Can Delivery (PESO Safe • ₹39 Delivery):</b>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
              {['Petrol', 'Diesel'].map((t) => <span key={t} onClick={() => setFuelType(t)} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', background: fuelType === t ? '#111' : '#F1F5F9', color: fuelType === t ? '#FACC15' : '#111' }}>{t} (₹{t === 'Petrol' ? rates.petrol : rates.diesel}/L)</span>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 6 }}>
              {[1, 2, 5].map((l) => <span key={l} onClick={() => setLitres(l)} style={{ padding: 7, borderRadius: 7, textAlign: 'center', fontWeight: 'bold', background: litres === l ? '#16A34A' : '#F8FAFC', color: litres === l ? '#fff' : '#111', border: '1px solid #CBD5E1' }}>{l} Litre</span>)}
            </div>
          </>
        ) : (
          <>
            <b style={{ display: 'block', marginBottom: 6 }}>🔥 Fast Home LPG Cylinder Refill (₹49 Express Delivery):</b>
            <select value={gasBrand} onChange={(e) => setGasBrand(e.target.value)} style={inp}><option>Indane Gas (14.2 Kg Domestic)</option><option>HP Gas (14.2 Kg Domestic)</option><option>Bharat Gas (14.2 Kg Domestic)</option><option>Commercial 19 Kg Cylinder</option></select>
          </>
        )}

        <input placeholder="Enter Live Road / Landmark / Home Address *" value={addr} onChange={(e) => setAddr(e.target.value)} style={inp} />

        {!pay ? (
          <button onClick={() => setPay(true)} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Pay ₹{totalAmt} &amp; Dispatch Rider →</button>
        ) : (
          <InstantQrPay amount={totalAmt} title={mode === 'fuel' ? `${litres}L ${fuelType} Emergency` : gasBrand} onPaid={() => window.open('https://wa.me' + encodeURIComponent(`⛽ GOVIND FUEL/GAS PAID (₹${totalAmt}):\nOrder: ${mode === 'fuel' ? `${litres}L ${fuelType}` : gasBrand}\nCity: ${city}\nAddress: ${addr}`), '_blank')} />
        )}
      </div>

      <a href={`https://google.com{encodeURIComponent(city)}`} target="_blank" style={{ display: 'block', padding: 10, background: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: 10, textAlign: 'center', color: '#1D4ED8', fontWeight: 'bold', textDecoration: 'none', fontSize: 11.5 }}>🗺️ Find Nearest 24×7 Petrol Pump &amp; CNG Station on Map ↗</a>
    </main>
  );
}
