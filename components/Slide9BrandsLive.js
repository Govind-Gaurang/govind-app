'use client';
import { useState } from 'react';
import GovtExamModal from './GovtExamModal';

const BRANDS = [
  { name: 'Govind Shop', ic: '🛍️', live: true, href: '/' },
  { name: 'Govind Banking', ic: '🏦', live: true, href: '/bank' },
  { name: 'Govind Go Ride', ic: '⚡', live: true, href: '/ride' },
  { name: 'Govind 108 & Dr', ic: '🏥', live: true, href: '/ambulance' },
  { name: 'Govind Share Mkt', ic: '📈', live: true, href: '/stocks' },
  { name: 'Govind AI Astro', ic: '🔮', live: true, href: '/astro' },
  { name: 'Govind Petrol/Gas', ic: '⛽', live: true, href: '/fuel' },
  { name: 'Govind Pani (B2B)', ic: '💧', live: true, bulk: true },
  { name: 'Govind Jeans (B2B)', ic: '👖', live: false, bulk: true },
  { name: 'Govind Baby Wear', ic: '👶', live: false, bulk: true },
  { name: 'Govind Zudio Wear', ic: '👕', live: false, bulk: true },
  { name: 'Govind Corian', ic: '🪨', live: false, bulk: true },
  { name: 'Govind Mobile', ic: '📱', live: false, bulk: true },
  { name: 'Govind Cement', ic: '🏗️', live: false, bulk: true },
  { name: 'Govind Shoes', ic: '👟', live: false, bulk: true }
];

export default function Slide9BrandsLive() {
  const [q, setQ] = useState('');
  const [examOpen, setExamOpen] = useState(false);
  const [bulkItem, setBulkItem] = useState('');
  const [shopName, setShopName] = useState('');
  const [qty, setQty] = useState('');

  if (examOpen) return <GovtExamModal onClose={() => setExamOpen(false)} />;
  const list = BRANDS.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 10, borderRadius: 13, marginBottom: 7, textAlign: 'center', border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 13.5 }}>👑 GOVIND GROUP OF BRANDS (103+ Verticals)</b>
        <p style={{ margin: '4px 0 0', color: '#FEF08A', fontSize: 9.5, lineHeight: 1.35 }}>🏭 <b>B2B Vepari Notice:</b> Govind Jeans, Clothes, Baby Wear, Pani &amp; Corian are supplied <b>ONLY in BULK to Registered Shopkeepers</b>. Customers can buy directly from nearby Govind Shops!</p>
      </div>

      <input placeholder="🔍 Search Govind Jeans, Baby Wear, Pani, Corian, Cement..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />

      {bulkItem ? (
        <div style={{ background: '#F0FDF4', border: '1.5px solid #16A34A', borderRadius: 11, padding: 10, marginBottom: 8 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b style={{ color: '#14532D' }}>🏭 Vepari Bulk Order: {bulkItem}</b><button onClick={() => setBulkItem('')} style={{ padding: '2px 7px', borderRadius: 6, border: '1px solid #86EFAC' }}>✕</button></p>
          <input placeholder="Registered Shop Name & City *" value={shopName} onChange={(e) => setShopName(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 5, borderRadius: 7, border: '1px solid #86EFAC', boxSizing: 'border-box' }} />
          <input placeholder="Bulk Quantity (e.g. 50 Pcs / 20 Boxes) *" value={qty} onChange={(e) => setQty(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 6, borderRadius: 7, border: '1px solid #86EFAC', boxSizing: 'border-box' }} />
          <a href={'https://wa.me' + encodeURIComponent(`🏭 GOVIND B2B BULK ORDER:\nBrand: ${bulkItem}\nShop: ${shopName}\nQuantity: ${qty}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Send Vepari Bulk Inquiry →</a>
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {list.map((b) => (
          <div key={b.name} onClick={() => (b.bulk ? setBulkItem(b.name) : b.href ? (window.location.href = b.href) : alert(`🚀 ${b.name} — Launching Soon!`))} style={{ padding: 8, borderRadius: 10, textAlign: 'center', background: b.live ? '#F0FDF4' : '#F8FAFC', border: b.live ? '1.5px solid #16A34A' : '1px solid #E2E8F0', opacity: b.live ? 1 : 0.58, cursor: 'pointer' }}>
            <span style={{ fontSize: 20, display: 'block' }}>{b.ic}</span>
            <b style={{ fontSize: 9.5, color: '#111', display: 'block', margin: '2px 0' }}>{b.name}</b>
            <span style={{ background: b.live ? '#16A34A' : '#64748B', color: '#fff', padding: '1px 5px', borderRadius: 6, fontSize: 7.5, fontWeight: 'bold' }}>{b.live ? '🟢 LIVE' : b.bulk ? 'B2B BULK' : 'SOON'}</span>
          </div>
        ))}
      </div>

      <div onClick={() => setExamOpen(true)} style={{ position: 'fixed', bottom: 102, right: 10, width: 58, height: 58, borderRadius: '50%', background: '#1E3A8A', border: '2.5px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', zIndex: 50, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.35)' }}>
        <span style={{ fontSize: 15 }}>🏛️</span>
        <b style={{ fontSize: 7, lineHeight: 1.1 }}>GOVT EXAM<br />₹5 TEST</b>
      </div>
    </section>
  );
}
