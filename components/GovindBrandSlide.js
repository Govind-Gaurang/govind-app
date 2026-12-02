'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const BRANDS = [
  ['🛍️', 'Govind Shop'], ['🏦', 'Govind Banking'], ['🏫', 'Govind Online School'], ['📚', 'Govind Tuition'],
  ['📈', 'Govind Share Market'], ['🍔', 'Govind Fast Food'], ['📱', 'Govind Mobile Shopping'], ['⚡', 'Govind Electric Shop'],
  ['👟', 'Govind Shoes'], ['👕', 'Govind Clothes'], ['📸', 'Govind Studio'], ['🤝', 'Govind NGO'],
  ['🎬', 'Govind Production'], ['💄', 'Govind Beauty'], ['💇', 'Govind Parlour'], ['☀️', 'Govind Solar'],
  ['🏗️', 'Govind Cement'], ['🔩', 'Govind Steel'], ['🚗', 'Govind Car'], ['🌻', 'Govind Oil & Mill'],
  ['🌿', 'Govind Organic'], ['🧈', 'Govind Ghee'], ['🧱', 'Govind Ceramic'], ['💊', 'Govind Pharma'],
  ['🥛', 'Govind Dairy'], ['🏨', 'Govind Hotels'], ['✈️', 'Govind Airlines'], ['🔋', 'Govind EV Power'],
  ['🎓', 'Govind University'], ['🏥', 'Govind Hospitals'], ['💎', 'Govind Jewels'], ['💰', 'Govind Finance'],
  ['🚚', 'Govind Logistics'], ['🎮', 'Govind Gaming'], ['🌾', 'Govind Agro'], ['💧', 'Govind Water'],
  ['🛡️', 'Govind Insurance'], ['🏠', 'Govind Realty'], ['☕', 'Govind Cafe'], ['🛠️', 'Govind Hardware']
];

export default function GovindBrandSlide() {
  const [live, setLive] = useState('govind shop, govind banking');
  const [q, setQ] = useState('');

  useEffect(() => {
    supabase.from('app_settings').select('live_brands').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data && data.live_brands) setLive(data.live_brands.toLowerCase());
    });
  }, []);

  const list = BRANDS.filter((b) => !q || b[1].toLowerCase().includes(q.toLowerCase()));

  return (
    <section style={{ padding: 12 }}>
      <div style={{ background: 'linear-gradient(135deg,#111,#1E293B)', color: '#FACC15', padding: 14, borderRadius: 16, marginBottom: 10, textAlign: 'center', border: '2px solid #FACC15' }}>
        <b style={{ fontSize: 16, display: 'block' }}>👑 GOVIND GROUP OF BRANDS</b>
        <small style={{ color: '#E2E8F0', fontSize: 11 }}>40+ Verticals • Education, FinTech, Retail, Auto, Energy &amp; FMCG</small>
      </div>
      <input placeholder="🔍 Search School, Share Market, Shoes, Fast Food, Solar..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 10, fontSize: 12, boxSizing: 'border-box' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {list.map(([ic, name]) => {
          const isLive = live.includes(name.toLowerCase());
          return (
            <div key={name} style={{ background: isLive ? '#FEF9C3' : '#fff', border: isLive ? '2px solid #16A34A' : '1px dashed #CBD5E1', borderRadius: 12, padding: 9, textAlign: 'center', opacity: isLive ? 1 : 0.5, boxShadow: isLive ? '0 4px 10px rgba(22,163,74,0.18)' : 'none' }}>
              <span style={{ fontSize: 22, display: 'block' }}>{ic}</span>
              <b style={{ fontSize: 10, display: 'block', color: '#111', margin: '3px 0' }}>{name}</b>
              <span style={{ fontSize: 8.5, padding: '2px 6px', borderRadius: 6, fontWeight: 'bold', background: isLive ? '#16A34A' : '#E2E8F0', color: isLive ? '#fff' : '#475569' }}>
                {isLive ? '🟢 LIVE NOW' : 'COMING SOON'}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ background: '#fff', border: '2px solid #111', borderRadius: 12, padding: 11, marginTop: 12, textAlign: 'center', fontSize: 11 }}>
        <b>💼 Investor, Brand Partner &amp; Franchise Desk:</b><br />
        <a href="https://wa.me" target="_blank" style={{ display: 'inline-block', marginTop: 6, background: '#16A34A', color: '#fff', padding: '8px 14px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>💬 Connect Founder Desk: 8401426326 →</a>
      </div>
    </section>
  );
}
