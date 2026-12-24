'use client';
import { useState } from 'react';
import { GOLD, T, faceUrl, money, orderLink } from './lib';

export function TileVisual({ p, layout }) {
  const face = faceUrl(p);
  const bm = (p.tile_media || []).filter((m) => String(m.kind || '').toLowerCase() === 'bookmatch').sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const box = { width: '100%', aspectRatio: '1 / 1', background: '#eee', borderRadius: 10, overflow: 'hidden' };
  if (layout === 'single') return <div style={{ ...box, backgroundImage: `url(${face})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />;
  if (layout === 'bookmatch') {
    const pos = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];
    return (
      <div style={{ ...box, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={bm.length >= 4
            ? { backgroundImage: `url(${bm[i].url || bm[i].image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { backgroundImage: `url(${bm[0]?.url || bm[0]?.image_url || face})`, backgroundSize: '200% 200%', backgroundPosition: pos[i] }} />
        ))}
      </div>
    );
  }
  return <div style={{ ...box, backgroundImage: `url(${face})`, backgroundSize: '25% 25%', backgroundRepeat: 'repeat' }} />;
}

export default function TileCard({ p, layout, lang, country, onTry }) {
  const t = T[lang] || T.en;
  const sku = (p.tile_skus || [])[0];
  const [qty, setQty] = useState(10);
  const sizeText = p.size_label || p.size_code;
  const info = [
    sizeText && `Size: ${sizeText}`,
    sku?.sqft_per_box && `${sku.sqft_per_box} sq.ft/box`,
    sku?.kg_per_box && `${sku.kg_per_box} kg/box`,
    p.thickness_mm && `${p.thickness_mm} mm`
  ].filter(Boolean);
  const btn = { border: 'none', width: 34, height: 34, fontSize: 18, fontWeight: 800, background: '#f0f0f0', cursor: 'pointer' };
  const factoryName = p.tile_factories?.name || p.tile_factories?.business_name || 'Morbi Ceramic';

  return (
    <article style={{ background: '#fff', borderRadius: 14, padding: 10, boxShadow: '0 2px 10px rgba(0,0,0,.07)' }}>
      <TileVisual p={p} layout={layout} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, gap: 6 }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>{p.name}</div>
        {p.body_type && (
          <span style={{ background: '#14110c', color: GOLD, fontSize: 11, padding: '3px 8px', borderRadius: 10, whiteSpace: 'nowrap', height: 'fit-content', fontWeight: 700 }}>
            {p.body_type}
          </span>
        )}
      </div>
      <div style={{ fontSize: 12, color: '#666' }}>{p.finish} · {factoryName}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
        {info.map((v) => <span key={v} style={{ fontSize: 11, background: '#f4f4f6', padding: '3px 8px', borderRadius: 8, fontWeight: 600 }}>{v}</span>)}
      </div>
      <div style={{ fontSize: 18, fontWeight: 800 }}>
        {money(sku, country)} <span style={{ fontSize: 11, fontWeight: 400, color: '#777' }}>/ box</span>
      </div>
      {country !== 'IN' && sku && (
        <div style={{ fontSize: 11, color: '#555' }}>20ft: {sku.boxes_20ft ?? 960} boxes · 40ft: {sku.boxes_40ft ?? 1920} boxes</div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', borderRadius: 8, overflow: 'hidden', border: '1px solid #ddd' }}>
          <button type="button" style={btn} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
          <span style={{ minWidth: 70, textAlign: 'center', fontSize: 13, fontWeight: 700 }}>{qty} {t.box}</span>
          <button type="button" style={btn} onClick={() => setQty(qty + 1)}>+</button>
        </div>
        <a href={orderLink(`Order: ${p.name} ${sizeText} × ${qty} boxes (${p.finish}) — ${money(sku, country, qty)}`)} target="_blank" rel="noreferrer"
          style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: 'linear-gradient(90deg,#ff9f00,#fb641b)', color: '#fff', fontWeight: 700, fontSize: 13, padding: '10px 6px', borderRadius: 8 }}>
          {t.order}
        </a>
      </div>
      <button type="button" onClick={onTry}
        style={{ width: '100%', marginTop: 8, padding: 9, border: `1px solid ${GOLD}`, background: '#fffaf0', borderRadius: 8, fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
        {t.tryon}
      </button>
    </article>
  );
}
