'use client';
import { useState } from 'react';

export function Slide7BrandsBox() {
  const [brand, setBrand] = useState('💄 Govind Beauty & Cosmetics');
  const brands = [
    ['💄', 'Govind Beauty', 'Herbal Skincare, Makeup & Salon'],
    ['📱', 'Govind Mobile', 'Smartphones, Chargers & Covers'],
    ['🎓', 'Govind Education', 'Books, Bags & Smart Study Kits'],
    ['👗', 'Govind Fashion', 'Men, Women & Kids Apparel'],
    ['🛒', 'Govind Grocery', 'Pure Spices, Oil, Tea & Grains'],
    ['🧱', 'Govind Ceramic', 'Morbi Tiles, Sanitary & Granite']
  ];

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 14, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>👑 GOVIND IN-HOUSE BRANDS &amp; B2B STORE</b>
        <small style={{ color: '#CBD5E1', display: 'block', marginBottom: 8 }}>Direct Factory-to-Customer &amp; B2B Wholesale Rates:</small>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, marginBottom: 9 }}>
          {brands.map(([ic, nm, desc]) => (
            <div key={nm} onClick={() => setBrand(`${ic} ${nm}`)} style={{ background: brand.includes(nm) ? '#1E3A8A' : '#1E293B', border: brand.includes(nm) ? '1.5px solid #FACC15' : '1px solid #334155', padding: 8, borderRadius: 10 }}>
              <b style={{ color: '#FACC15', fontSize: 11.5 }}>{ic} {nm}</b><br />
              <small style={{ color: '#CBD5E1', fontSize: 9.5 }}>{desc}</small>
            </div>
          ))}
        </div>
        <a href={'https://wa.me' + encodeURIComponent(`👑 GOVIND BRAND ORDER / B2B:\nSelected Brand: ${brand}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Order / Become Dealer for {brand} →</a>
      </div>
    </section>
  );
}

export function Slide8TravelBox() {
  const [dept, setDept] = useState('🚌 Bus (Pink Ladies Seats)');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dt, setDt] = useState('');
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 11 }}>
        <b style={{ fontSize: 13.5, color: '#0369A1', display: 'block', marginBottom: 6 }}>✈️ GOVIND TRAVELS DESK (All Departments + API Ready)</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 7 }}>
          {['🚌 Bus (Pink Ladies)', '🚗 Outstation Car', '✈️ Flight', '🚆 Train', '🏨 Hotel', '🕌 Tour Package'].map((d) => (
            <span key={d} onClick={() => setDept(d)} style={{ padding: '6px 2px', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 9.5, background: dept === d ? '#0284C7' : '#F1F5F9', color: dept === d ? '#fff' : '#111' }}>{d}</span>
          ))}
        </div>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
          <input placeholder="From City *" value={from} onChange={(e) => setFrom(e.target.value)} style={inp} />
          <input placeholder="To City *" value={to} onChange={(e) => setTo(e.target.value)} style={inp} />
        </p>
        <input type="date" value={dt} onChange={(e) => setDt(e.target.value)} style={inp} />
        <a href={'https://wa.me' + encodeURIComponent(`✈️ GOVIND TRAVELS API DESK:\nDept: ${dept}\nRoute: ${from} → ${to}\nDate: ${dt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Search &amp; Book {dept} →</a>
      </div>
    </section>
  );
}
