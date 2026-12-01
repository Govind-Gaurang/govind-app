'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function ShopReviews({ shopId, orderCount }) {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [stars, setStars] = useState(5);
  const [txt, setTxt] = useState('');

  useEffect(() => {
    if (shopId) supabase.from('reviews').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }).then(({ data }) => data && setList(data));
  }, [shopId]);

  async function add(e) {
    e.preventDefault();
    if (!txt.trim()) return;
    await supabase.from('reviews').insert([{ shop_id: shopId, customer_name: name || 'Verified Buyer', rating: stars, comment: txt }]);
    setTxt('');
    const { data } = await supabase.from('reviews').select('*').eq('shop_id', shopId).order('created_at', { ascending: false });
    if (data) setList(data);
  }

  const avg = list.length ? (list.reduce((a, b) => a + Number(b.rating || 5), 0) / list.length).toFixed(1) : '5.0';

  return (
    <section style={{ background: '#fff', padding: 12, borderRadius: 12, marginTop: 12, border: '1px solid #E5E7EB' }}>
      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 8px', fontSize: 12 }}>
        <b>⭐ {avg} ({list.length} Reviews)</b>
        <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: 8, fontWeight: 'bold' }}>📦 {orderCount} Total Orders</span>
      </p>
      <form onSubmit={add} style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6, margin: 0 }}>
          <input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 7, borderRadius: 6, border: '1px solid #ccc', fontSize: 12 }} />
          <select value={stars} onChange={(e) => setStars(Number(e.target.value))} style={{ padding: 7, borderRadius: 6, border: '1px solid #ccc', fontSize: 12 }}><option value={5}>⭐⭐⭐⭐⭐ (5)</option><option value={4}>⭐⭐⭐⭐ (4)</option><option value={3}>⭐⭐⭐ (3)</option><option value={2}>⭐⭐ (2)</option><option value={1}>⭐ (1)</option></select>
        </p>
        <input placeholder="Write your review about quality & delivery *" value={txt} onChange={(e) => setTxt(e.target.value)} required style={{ padding: 7, borderRadius: 6, border: '1px solid #ccc', fontSize: 12 }} />
        <button type="submit" style={{ padding: 8, background: '#111', color: '#FACC15', border: 'none', borderRadius: 6, fontWeight: 'bold', fontSize: 12 }}>Post Review</button>
      </form>
      {list.map((r) => <p key={r.id} style={{ borderTop: '1px solid #F1F5F9', paddingTop: 6, margin: '6px 0 0', fontSize: 12 }}><b>{r.customer_name}</b> • {'⭐'.repeat(r.rating)}<br /><span style={{ color: '#475569' }}>{r.comment}</span></p>)}
    </section>
  );
}
