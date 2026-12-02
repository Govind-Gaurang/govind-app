'use client';
import { useState } from 'react';
import BankHub from './BankHub';
import FuelGoldBox from './FuelGoldBox';

export default function HomeHub({ cat, setCat, bank, setBank, fCats, fShops, onAllCats, onGps }) {
  const [gps, setGps] = useState('');
  const [wait, setWait] = useState(false);

  function findMe() {
    if (!navigator.geolocation) return alert('GPS not supported');
    setWait(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const d = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
      const a = d.address || {};
      const pin = a.postcode || '';
      const area = a.suburb || a.neighbourhood || a.village || a.city || '';
      setWait(false);
      if (pin) { setGps((area ? area + ' • ' : '') + pin); if (onGps) onGps(pin); }
    }, () => { setWait(false); alert('Allow Location permission'); });
  }

  return (
    <section style={{ padding: 12 }}>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 8px' }}>
        <a href="/vendor" style={{ background: '#FEF9C3', padding: 8, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🏪 Add Shop / Pump →</a>
        <a href="/delivery" style={{ background: '#FEF9C3', padding: 8, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🛵 Delivery Partner →</a>
      </p>
      <div onClick={() => { setCat(cat === 'BANK' ? '' : 'BANK'); setBank(''); }} style={{ background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#fff', padding: '13px 10px', borderRadius: 14, border: '2px solid #FACC15', marginBottom: 10, textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>🏦 BANKING SECTOR (ALL INDIA)</b>
        <span style={{ fontSize: 10, color: '#FEF08A' }}>HDFC • SBI • BOB • ICICI • Kotak Home Visit →</span>
      </div>
      {cat === 'BANK' ? <BankHub selBank={bank} setSelBank={setBank} onClose={() => { setCat(''); setBank(''); }} /> : null}
      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services</b><span onClick={onAllCats} style={{ fontSize: 12, color: '#16A34A' }}>All →</span></p>
      <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, margin: '0 0 8px' }}>
        {fCats.slice(0, 6).map((c) => <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff', textAlign: 'center' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></div>)}
      </p>
      <b>🏪 Stores &amp; Agents ({fShops.length})</b>
      {fShops.map((s) => <a key={s.id} href={'/shop/' + (s.slug || s.id)} style={{ background: '#fff', padding: 10, borderRadius: 10, border: '1px solid #ddd', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span><b>{s.shop_name_en}</b><br /><small>{s.category_name} • {s.area_text} ({s.pincode})</small></span><span style={{ background: '#16A34A', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 11 }}>Open</span></a>)}
      <div onClick={findMe} style={{ marginTop: 12, background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', border: '1.5px solid #2563EB', borderRadius: 14, padding: 11, textAlign: 'center' }}>
        <b style={{ color: '#1E3A8A', fontSize: 13, display: 'block' }}>{wait ? '⏳ Detecting Location...' : gps ? '📍 Location: ' + gps : '📍 Use My Current Location'}</b>
        <small style={{ color: '#2563EB', fontSize: 11 }}>{gps ? 'Tap to refresh GPS' : 'Tap to auto-detect Pincode & find nearby Milk, Petrol & Shops'}</small>
      </div>
      <FuelGoldBox onSelectFuel={(c) => setCat(c)} />
    </section>
  );
}
