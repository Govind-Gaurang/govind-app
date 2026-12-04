'use client';
import { useState } from 'react';

const BRANDS = [
  { name: 'Govind Shop', ic: '🛍️', live: true, href: '/' },
  { name: 'Govind Banking', ic: '🏦', live: true, href: '/bank' },
  { name: 'Govind Go Ride', ic: '⚡', live: true, href: '/ride' },
  { name: 'Govind 108 & Dr', ic: '🏥', live: true, href: '/ambulance' },
  { name: 'Govind Share Mkt', ic: '📈', live: true, href: '/stocks' },
  { name: 'Govind AI Astro', ic: '🔮', live: true, href: '/astro' },
  { name: 'Govind Petrol/Gas', ic: '⛽', live: true, href: '/fuel' },
  { name: 'Govind Pani (B2B)', ic: '💧', live: true, href: '/vendor' },
  { name: 'Govind Zudio Wear', ic: '👕', live: false },
  { name: 'Govind Mobile', ic: '📱', live: false },
  { name: 'Govind Cement', ic: '🏗️', live: false },
  { name: 'Govind Shoes', ic: '👟', live: false },
  { name: 'Govind Fast Food', ic: '🍔', live: false },
  { name: 'Govind Solar', ic: '☀️', live: false },
  { name: 'Govind Movies', ic: '🎬', live: false }
];

export default function Slide9BrandsLive() {
  const [q, setQ] = useState('');
  const list = BRANDS.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 10, borderRadius: 13, marginBottom: 8, textAlign: 'center', border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 13.5 }}>👑 GOVIND GROUP OF BRANDS (103+ Verticals)</b><br />
        <small style={{ color: '#CBD5E1', fontSize: 9.5 }}>Green = LIVE NOW • Faded = Coming Soon • Direct B2B Supply for Shopkeepers</small>
      </div>
      <input placeholder="🔍 Search Govind Pani, Zudio Wear, Mobile, Cement, Solar..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {list.map((b) => (
          <a key={b.name} href={b.live ? b.href : '#'} onClick={(e) => !b.live && (e.preventDefault(), alert(`🚀 ${b.name} — Launching Soon!`))} style={{ padding: 8, borderRadius: 10, textAlign: 'center', textDecoration: 'none', background: b.live ? '#F0FDF4' : '#F8FAFC', border: b.live ? '1.5px solid #16A34A' : '1px solid #E2E8F0', opacity: b.live ? 1 : 0.48 }}>
            <span style={{ fontSize: 20, display: 'block' }}>{b.ic}</span>
            <b style={{ fontSize: 10, color: '#111', display: 'block', margin: '2px 0' }}>{b.name}</b>
            <span style={{ background: b.live ? '#16A34A' : '#94A3B8', color: '#fff', padding: '1px 5px', borderRadius: 6, fontSize: 8, fontWeight: 'bold' }}>{b.live ? '🟢 LIVE NOW' : 'COMING SOON'}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
