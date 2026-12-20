'use client';

import { useState } from 'react';
import { C, tryBtn } from '../../lib/tiles/theme';

const LAYOUTS = [
  ['single', 'Single'],
  ['grid4', '4-Tile Grid'],
  ['bookmatch', 'Bookmatch'],
  ['endless', 'Endless']
];
const imgStyle = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' };

function LayoutView({ faces, layout }) {
  const f = (i) => faces[i % faces.length];
  if (layout === 'single') return <img src={f(0)} alt="" style={imgStyle} />;
  const grid = (n, cells) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n},1fr)`, gridTemplateRows: `repeat(${n},1fr)`, width: '100%', height: '100%' }}>
      {cells}
    </div>
  );
  if (layout === 'grid4') {
    return grid(2, [0, 1, 2, 3].map((i) => <img key={i} src={f(0)} alt="" style={imgStyle} />));
  }
  if (layout === 'bookmatch') {
    const t = ['none', 'scaleX(-1)', 'scaleY(-1)', 'scale(-1,-1)'];
    return grid(2, t.map((x, i) => (
      <div key={i} style={{ overflow: 'hidden' }}>
        <img src={f(0)} alt="" style={{ ...imgStyle, transform: x }} />
      </div>
    )));
  }
  return grid(3, Array.from({ length: 9 }, (_, i) => <img key={i} src={f(i)} alt="" style={imgStyle} />));
}

const chip = { fontSize: 11.5, fontWeight: 700, color: '#3A3A3A', background: '#F3F4F6', borderRadius: 8, padding: '4px 8px' };

export default function TileCard({ p, onTry }) {
  const [layout, setLayout] = useState('single');
  const faces = p.faces || [];
  const sku = p.sku || {};
  const w = Number(p.size?.width_mm || 600);
  const h = Number(p.size?.height_mm || 600);
  const ratio = w / h;
  const st = p.stats;
  const out = Number(sku.stock_boxes || 0) <= 0;

  return (
    <article style={{ background: C.white, borderRadius: 18, overflow: 'hidden', boxShadow: '0 3px 14px rgba(0,0,0,.07)', border: `1px solid ${C.line}` }}>
      <div style={{ position: 'relative', width: '100%', background: '#0F172A', aspectRatio: layout === 'single' ? String(ratio) : '1 / 1', maxHeight: 420, overflow: 'hidden' }}>
        <LayoutView faces={faces} layout={layout} />
        {p.thickness_mm && (
          <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(28,28,28,.88)', color: '#fff', fontSize: 12, fontWeight: 800, padding: '5px 9px', borderRadius: 8 }}>
            📏 {Number(p.thickness_mm)} mm
          </span>
        )}
        {out ? (
          <span style={{ position: 'absolute', top: 10, right: 10, background: C.red, color: '#fff', fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8 }}>OUT OF STOCK</span>
        ) : p.factory?.verify_status === 'VERIFIED' ? (
          <span style={{ position: 'absolute', top: 10, right: 10, background: C.green, color: '#fff', fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8 }}>✓ VERIFIED</span>
        ) : null}
        <span style={{ position: 'absolute', left: 10, bottom: 10, background: st ? C.green : 'rgba(255,255,255,.94)', color: st ? '#fff' : C.ink, fontSize: 11.5, fontWeight: 800, padding: '4px 9px', borderRadius: 8 }}>
          {st ? `★ ${st.avg_rating} • Breakage ${st.breakage_pct}%` : '⚡ Ready Morbi Stock'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderBottom: `1px solid ${C.line}` }}>
        {LAYOUTS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setLayout(k)}
            style={{ padding: '10px 2px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11.5, fontWeight: 800, background: layout === k ? C.ink : '#fff', color: layout === k ? '#fff' : C.ink }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, color: C.ink }}>{p.name}</h3>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 900, color: C.ink }}>₹{Number(sku.price_per_box_inr || 0).toLocaleString('en-IN')}<span style={{ fontSize: 11, fontWeight: 500, color: C.sub }}>/box</span></div>
            {sku.price_per_sqft_inr && <div style={{ fontSize: 11, fontWeight: 800, color: C.green }}>₹{sku.price_per_sqft_inr}/sq.ft</div>}
          </div>
        </div>
        <p style={{ margin: '3px 0 8px', fontSize: 12.5, color: C.sub }}>
          {p.size?.label || p.size_code} • <b>{p.finish}</b> • {p.factory?.business_name || 'Morbi Unit'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span style={{ ...chip, background: C.soft, color: C.red }}>{p.zoneKey}</span>
          <span style={chip}>{sku.kg_per_box} kg/box</span>
          <span style={chip}>{sku.sqft_per_box} sq.ft/box</span>
          <span style={chip}>{sku.pcs_per_box} pcs/box</span>
          {sku.shade_code && <span style={chip}>Shade {sku.shade_code}</span>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 }}>
          <span style={{ fontSize: 11.5, color: C.sub }}>🏭 {p.factory?.cluster || 'Morbi'}</span>
          <button type="button" onClick={onTry} style={tryBtn}>TRY ON WALL +</button>
        </div>
      </div>
    </article>
  );
}
