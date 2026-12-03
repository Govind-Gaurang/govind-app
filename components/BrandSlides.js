'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function BrandLogosSlide({ shops = [], city = '' }) {
  const [sq, setSq] = useState('');
  const [stalls, setStalls] = useState([]);

  useEffect(() => {
    supabase.from('gujari_stalls').select('*').eq('status', 'approved').then(({ data }) => data && setStalls(data));
  }, []);

  const allItems = [
    ...shops.map((s) => ({ id: s.id, name: s.shop_name_en, sub: s.category_name + ' • ' + (s.area_text || ''), ph: s.owner_phone, tag: '🏪 Verified Shop' })),
    ...stalls.map((g) => ({ id: g.id, name: g.stall_name, sub: g.items_list + ' • ' + g.city_area, ph: g.phone, tag: '🛒 Gujari Stall' }))
  ];

  const list = allItems.filter((x) => {
    const t = (x.name + ' ' + x.sub).toLowerCase();
    return (!sq || t.includes(sq.toLowerCase())) && (!city || t.includes(city.toLowerCase()));
  });

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <style>{`@keyframes blueGlow { 0% { box-shadow: 0 0 6px #2563EB; border-color: #2563EB; } 50% { box-shadow: 0 0 18px #38BDF8; border-color: #0284C7; } 100% { box-shadow: 0 0 6px #2563EB; border-color: #2563EB; } }`}</style>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
        <a href="/gujari" style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', borderRadius: 16, padding: 12, textDecoration: 'none', textAlign: 'center', border: '3px solid #2563EB', animation: 'blueGlow 1.6s infinite' }}>
          <span style={{ fontSize: 28, display: 'block' }}>🛒</span>
          <b style={{ fontSize: 13, display: 'block', marginTop: 3 }}>GUJARI BAZAAR</b>
          <small style={{ fontSize: 9.5, color: '#BAE6FD' }}>Street Cart &amp; No-GST (₹199) →</small>
        </a>
        <a href="/vendor" style={{ background: '#fff', color: '#111', borderRadius: 16, padding: 12, textDecoration: 'none', textAlign: 'center', border: '2px solid #FACC15' }}>
          <span style={{ fontSize: 28, display: 'block' }}>🏪</span>
          <b style={{ fontSize: 13, display: 'block', marginTop: 3 }}>ADD YOUR SHOP</b>
          <small style={{ fontSize: 9.5, color: '#16A34A', fontWeight: 'bold' }}>Store Partner Plan (₹499) →</small>
        </a>
      </div>

      <input placeholder="🔍 Search shop or item (Mahalaxmi, Banana, Balaji...)" value={sq} onChange={(e) => setSq(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: '1.5px solid #2563EB', marginBottom: 10, fontSize: 12, boxSizing: 'border-box' }} />

      {list.map((s) => (
        <div key={s.id} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10, marginBottom: 7, fontSize: 12 }}>
          <b style={{ fontSize: 13 }}>{s.name}</b> <span style={{ background: '#FEF9C3', padding: '2px 6px', borderRadius: 6, fontSize: 10 }}>{s.tag}</span><br />
          <small style={{ color: '#475569' }}>{s.sub}</small>
          <a href={'https://wa.me' + (s.ph || '8401426326') + '?text=' + encodeURIComponent(`Hello ${s.name}, I want to place an order from Govind.shop:`)} target="_blank" style={{ display: 'block', marginTop: 6, padding: 7, background: '#16A34A', color: '#fff', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>📲 Order Now →</a>
        </div>
      ))}
    </section>
  );
}
