'use client';

import { useState } from 'react';

const LAYOUTS = [
  { id: 'single', label: 'Single' },
  { id: 'grid4', label: '4-Tile Grid' },
  { id: 'bookmatch', label: 'Bookmatch' },
  { id: 'endless', label: 'Endless' }
];

const cell = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' };

export function LayoutView({ faces, layout }) {
  const f = (i) => faces[i % faces.length];
  if (layout === 'single') {
    return <img src={f(0)} alt="" style={cell} />;
  }
  if (layout === 'grid4') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', width: '100%', height: '100%' }}>
        {[0, 1, 2, 3].map((i) => <img key={i} src={f(0)} alt="" style={cell} />)}
      </div>
    );
  }
  if (layout === 'bookmatch') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', width: '100%', height: '100%' }}>
        <img src={f(0)} alt="" style={cell} />
        <img src={f(0)} alt="" style={{ ...cell, transform: 'scaleX(-1)' }} />
        <img src={f(0)} alt="" style={{ ...cell, transform: 'scaleY(-1)' }} />
        <img src={f(0)} alt="" style={{ ...cell, transform: 'scale(-1, -1)' }} />
      </div>
    );
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)', width: '100%', height: '100%' }}>
      {Array.from({ length: 9 }, (_, i) => <img key={i} src={f(i)} alt="" style={cell} />)}
    </div>
  );
}

export default function TileCard({ p, onVisualize }) {
  const [layout, setLayout] = useState('single');
  const faces = p.faces || [];
  const sku = p.sku || {};
  const w = Number(p.size?.width_mm || 600);
  const h = Number(p.size?.height_mm || 600);
  const ratio = w / h;

  return (
    <article style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 4px 18px rgba(15,23,42,.08)', border: '1px solid #E2E8F0' }}>
      <div style={{ width: '100%', overflow: 'hidden', background: '#0F172A', aspectRatio: layout === 'single' ? `${ratio}` : '1 / 1', maxHeight: 420 }}>
        <LayoutView faces={faces} layout={layout} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid #E2E8F0' }}>
        {LAYOUTS.map((l) => {
          const active = layout === l.id;
          return (
            <button key={l.id} type="button" onClick={() => setLayout(l.id)}
              style={{ padding: '10px 4px', border: 0, background: active ? '#D97706' : '#F8FAFC', color: active ? '#fff' : '#334155', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              {l.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{p.name}</h3>
            <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#475569' }}>
              {p.size?.label || p.size_code} • <b>{p.finish}</b> • {p.zoneKey}
            </p>
          </div>
          {p.factory?.verify_status === 'VERIFIED' && (
            <span style={{ background: '#DCFCE7', color: '#15803D', fontSize: 10.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, flexShrink: 0 }}>✓ VERIFIED</span>
          )}
        </div>

        <p style={{ margin: '6px 0', fontSize: 12, color: '#64748B' }}>
          🏭 {p.factory?.business_name || 'Morbi Unit'} ({p.factory?.cluster || 'Morbi'})
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0', fontSize: 11.5 }}>
          <span style={{ background: '#F1F5F9', padding: '4px 8px', borderRadius: 6, fontWeight: 700 }}>{sku.pcs_per_box} pcs/box</span>
          <span style={{ background: '#F1F5F9', padding: '4px 8px', borderRadius: 6, fontWeight: 700 }}>{sku.sqft_per_box} sq.ft</span>
          <span style={{ background: '#F1F5F9', padding: '4px 8px', borderRadius: 6, fontWeight: 700 }}>{sku.kg_per_box} kg/box</span>
          {sku.shade_code && <span style={{ background: '#FEF3C7', color: '#92400E', padding: '4px 8px', borderRadius: 6, fontWeight: 700 }}>Shade: {sku.shade_code}</span>}
          {sku.batch_no && <span style={{ background: '#F1F5F9', padding: '4px 8px', borderRadius: 6 }}>Batch: {sku.batch_no}</span>}
        </div>

        {p.stats && (
          <p style={{ margin: '6px 0', fontSize: 12, color: '#0F172A' }}>
            ★ <b>{p.stats.avg_rating}</b> • Shade {p.stats.avg_shade}/5 •{' '}
            <span style={{ background: '#E2E8F0', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>Breakage {p.stats.breakage_pct}%</span> ({p.stats.reviews} verified)
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 10, borderTop: '1px solid #F1F5F9' }}>
          <div>
            <b style={{ fontSize: 19, color: '#0F172A' }}>₹{Number(sku.price_per_box_inr || 0).toLocaleString('en-IN')}</b>
            <span style={{ fontSize: 12, color: '#64748B' }}>/box</span>
            {sku.price_per_sqft_inr && (
              <div style={{ fontSize: 11, color: '#15803D', fontWeight: 700 }}>₹{sku.price_per_sqft_inr}/sq.ft</div>
            )}
          </div>
          <button type="button" onClick={onVisualize}
            style={{ padding: '10px 14px', borderRadius: 12, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
            🏠 Try on Wall &amp; Calc
          </button>
        </div>
      </div>
    </article>
  );
}
