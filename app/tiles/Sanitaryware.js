'use client';

import { useEffect, useState } from 'react';

const CATS = [
  { key: '', label: 'All Sanitaryware' },
  { key: 'ONE_PIECE_CLOSET', label: 'One-Piece Closets' },
  { key: 'WALL_HUNG', label: 'Wall Hung' },
  { key: 'WASH_BASIN_TABLE', label: 'Basin – Table Top' },
  { key: 'WASH_BASIN_PEDESTAL', label: 'Basin – Pedestal' },
  { key: 'URINAL', label: 'Urinals' },
  { key: 'CISTERN', label: 'Cisterns' }
];

export default function Sanitaryware() {
  const [cat, setCat] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/tiles/sanitaryware?category=${encodeURIComponent(cat)}`)
      .then((r) => r.json())
      .then((j) => setItems(j.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [cat]);

  return (
    <main style={{ padding: 14 }}>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10 }}>
        {CATS.map((c) => {
          const active = cat === c.key;
          return (
            <button key={c.key} type="button" onClick={() => setCat(c.key)}
              style={{ flexShrink: 0, padding: '8px 14px', borderRadius: 99, border: active ? '1.5px solid #D97706' : '1px solid #CBD5E1', background: active ? '#D97706' : '#fff', color: active ? '#fff' : '#0F172A', fontWeight: 700, fontSize: 13 }}>
              {c.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: 32, color: '#64748B' }}>Loading Sanitaryware…</p>
      ) : items.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, textAlign: 'center', border: '1px solid #E2E8F0', marginTop: 8 }}>
          <b style={{ fontSize: 15 }}>No Sanitaryware uploaded in this category yet</b>
          <p style={{ fontSize: 13, color: '#64748B', margin: '6px 0 0' }}>Morbi &amp; Thangadh factories can list Closets, Wash Basins, and Urinals from the Partner Portal.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16, marginTop: 8 }}>
          {items.map((s) => (
            <article key={s.id} style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 4px 18px rgba(15,23,42,.08)', border: '1px solid #E2E8F0' }}>
              {s.image_url && <img src={s.image_url} alt={s.name} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }} />}
              <div style={{ padding: 14 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{s.name}</h3>
                <p style={{ margin: '4px 0', fontSize: 12.5, color: '#475569' }}>
                  {s.finish || 'Glossy Ceramic'} • {s.color_family || 'Star White'} • Box: {s.sku?.kg_per_box || 0} kg
                </p>
                <p style={{ margin: '4px 0 10px', fontSize: 12, color: '#64748B' }}>
                  🏭 {s.factory?.business_name || 'Morbi Unit'} ({s.factory?.cluster || 'Morbi'})
                </p>
                <b style={{ fontSize: 19, color: '#0F172A' }}>₹{Number(s.sku?.price_per_box_inr || 0).toLocaleString('en-IN')}</b>
                <span style={{ fontSize: 12, color: '#64748B' }}>/unit</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
