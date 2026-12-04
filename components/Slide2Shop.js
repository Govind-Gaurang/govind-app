'use client';
import { useState } from 'react';

const ITEMS = [
  { id: 1, name: 'Men Premium Cotton Hoodie', shop: 'Surat Fashion Hub', price: 699, comm: 12 },
  { id: 2, name: 'Pure Gir Cow Bilona Ghee 1L', shop: 'Bhavnagar Dairy', price: 850, comm: 8 },
  { id: 3, name: 'Wireless Fast Earbuds Pro', shop: 'Govind Mobile Zone', price: 999, comm: 15 }
];

export default function Slide2Shop({ shops = [] }) {
  const [affId, setAffId] = useState('');
  const [copied, setCopied] = useState('');

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 9, textAlign: 'center' }}>
        <a href="/gujari" style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 12, border: '2px solid #38BDF8', textDecoration: 'none' }}><b>🛒 GUJARI BAZAAR</b><br /><small style={{ color: '#BAE6FD', fontSize: 10 }}>No-GST Cart ₹199 →</small></a>
        <a href="/vendor" style={{ background: '#fff', color: '#111', padding: 12, borderRadius: 12, border: '2px solid #EAB308', textDecoration: 'none' }}><b>🏪 ADD YOUR SHOP</b><br /><small style={{ color: '#16A34A', fontSize: 10, fontWeight: 'bold' }}>Store Plan ₹499 →</small></a>
      </div>

      <div style={{ background: '#F0FDF4', border: '1px solid #16A34A', borderRadius: 10, padding: 8, marginBottom: 9 }}>
        <b style={{ fontSize: 11, color: '#14532D' }}>🔗 Affiliate Creator Mode (Enter Mobile to Copy Custom % Product Links):</b>
        <input type="tel" maxLength={10} placeholder="Your 10-Digit Affiliate Mobile *" value={affId} onChange={(e) => setAffId(e.target.value)} style={{ width: '100%', padding: 7, marginTop: 5, borderRadius: 7, border: '1px solid #86EFAC', fontSize: 11.5, boxSizing: 'border-box' }} />
      </div>

      {ITEMS.map((it) => {
        const link = `https://govind.shop{it.id}?ref=${affId || 'CREATOR'}`;
        return (
          <div key={it.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 11, padding: 10, marginBottom: 7 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 4px' }}>
              <b style={{ fontSize: 12.5 }}>{it.name}</b>
              <span style={{ background: '#16A34A', color: '#fff', padding: '2px 7px', borderRadius: 10, fontSize: 9.5, fontWeight: 'bold' }}>🟢 {it.comm}% Affiliate</span>
            </p>
            <small style={{ color: '#475569' }}>🏪 {it.shop} • <b>₹{it.price}</b> (Seller-Set {it.comm}% Commission = ₹{Math.round((it.price * it.comm) / 100)}/order)</small>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(link); setCopied(it.name); }} style={{ padding: 7, background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>{copied === it.name ? '✅ Link Copied!' : `🔗 Copy ${it.comm}% Link`}</button>
              <a href={'https://wa.me' + encodeURIComponent(`🛒 Order: ${it.name} (₹${it.price})`)} target="_blank" style={{ padding: 7, background: '#111', color: '#FACC15', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 10.5 }}>Buy Now →</a>
            </div>
          </div>
        );
      })}
      <small style={{ color: '#475569' }}>Active Registered Shops across India: {shops.length}</small>
    </section>
  );
}
