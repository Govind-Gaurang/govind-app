'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Slide2Shop({ shops = [], city = '' }) {
  const [q, setQ] = useState('');
  const [openShop, setOpenShop] = useState(null);
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [addr, setAddr] = useState('');

  useEffect(() => {
    if (!openShop) return;
    supabase.from('products').select('*').eq('shop_id', openShop.id).then(({ data }) => {
      setItems(data && data.length ? data : [
        { id: 'd1', name: 'Store Item / Special Pack', price: 50, mrp: 60 },
        { id: 'd2', name: 'Mineral Water Bottle 1L', price: 20, mrp: 20 },
        { id: 'd3', name: 'Light Snacks / Mamra Pack', price: 10, mrp: 10 }
      ]);
    });
  }, [openShop]);

  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = shops.filter((s) => {
    const h = `${s.shop_name_en || ''} ${s.category_name || ''} ${s.area_text || ''} ${s.pincode || ''}`.toLowerCase();
    if (wds.length) return wds.every((w) => h.includes(w));
    return !city || h.includes(city.toLowerCase());
  });

  const cartList = items.filter((it) => (cart[it.id] || 0) > 0);
  const total = cartList.reduce((sum, it) => sum + it.price * cart[it.id], 0);

  if (openShop) {
    return (
      <section style={{ padding: 12, fontSize: 12 }}>
        <button onClick={() => { setOpenShop(null); setCart({}); }} style={{ padding: '6px 12px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 8 }}>← All Shops</button>
        <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, marginBottom: 9 }}>
          <b style={{ fontSize: 15, color: '#0F172A' }}>🏪 {openShop.shop_name_en}</b><br />
          <small style={{ color: '#475569' }}>{openShop.category_name} • 📍 {openShop.area_text} ({openShop.pincode})</small>
        </div>

        {items.map((it) => (
          <div key={it.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 9, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b>{it.name}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>₹{it.price}</small></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={() => setCart((c) => ({ ...c, [it.id]: Math.max(0, (c[it.id] || 0) - 1) }))} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #CBD5E1' }}>-</button>
              <b>{cart[it.id] || 0}</b>
              <button onClick={() => setCart((c) => ({ ...c, [it.id]: (c[it.id] || 0) + 1 }))} style={{ padding: '4px 9px', borderRadius: 6, background: '#16A34A', color: '#fff', border: 'none', fontWeight: 'bold' }}>+</button>
            </div>
          </div>
        ))}

        {total > 0 ? (
          <div style={{ background: '#F0FDF4', border: '1.5px solid #16A34A', borderRadius: 12, padding: 10, marginTop: 8 }}>
            <input placeholder="Your Delivery Address / Landmark *" value={addr} onChange={(e) => setAddr(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 7, border: '1px solid #86EFAC', boxSizing: 'border-box' }} />
            <a href={'https://wa.me' + encodeURIComponent(`🛒 GOVIND SHOP ORDER:\nShop: ${openShop.shop_name_en} (${openShop.pincode})\nItems: ${cartList.map((i) => `${i.name} x${cart[i.id]}`).join(', ')}\nTotal: ₹${total}\nDelivery: ${addr}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Confirm Order via Govind (₹{total}) →</a>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 8, textAlign: 'center' }}>
        <a href="/gujari" style={{ background: '#0F172A', color: '#FACC15', padding: 11, borderRadius: 12, border: '2px solid #38BDF8', textDecoration: 'none' }}><b>🛒 GUJARI BAZAAR</b><br /><small style={{ color: '#BAE6FD', fontSize: 10 }}>No-GST Cart ₹199 →</small></a>
        <a href="/vendor" style={{ background: '#fff', color: '#111', padding: 11, borderRadius: 12, border: '2px solid #EAB308', textDecoration: 'none' }}><b>🏪 ADD YOUR SHOP</b><br /><small style={{ color: '#16A34A', fontSize: 10, fontWeight: 'bold' }}>Store Plan ₹499 →</small></a>
      </div>

      <input placeholder="🔍 Search Shop or City (e.g. Deluxe Pan, Ahuja Ahmedabad...)" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 9, borderRadius: 10, border: '1.5px solid #1E3A8A', fontSize: 12, boxSizing: 'border-box' }} />

      {filtered.length === 0 ? (
        <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 14, textAlign: 'center', color: '#475569' }}>
          <b>🏪 No Approved Shops Found Yet in This Search</b><br />
          <small>Tap &quot;ADD YOUR SHOP&quot; above to register your shop on Govind!</small>
        </div>
      ) : filtered.map((s) => (
        <div key={s.id} onClick={() => setOpenShop(s)} style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 12, padding: 10, marginBottom: 7, display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer' }}>
          <div style={{ width: 52, height: 52, borderRadius: 10, background: '#EFF6FF', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
            {s.shop_photo_url ? <img src={s.shop_photo_url} alt={s.shop_name_en} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏪'}
          </div>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 13.5, color: '#0F172A' }}>{s.shop_name_en}</b><br />
            <small style={{ color: '#16A34A', fontWeight: 'bold' }}>{s.category_name}</small><br />
            <small style={{ color: '#475569' }}>📍 {s.area_text} • <b>{s.pincode}</b></small>
          </div>
          <span style={{ background: '#111', color: '#FACC15', padding: '5px 8px', borderRadius: 8, fontSize: 10, fontWeight: 'bold' }}>Open →</span>
        </div>
      ))}
    </section>
  );
}
