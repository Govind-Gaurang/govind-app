'use client';

import { C, tryBtn } from '../../lib/tiles/theme';

const chip = { fontSize: 11.5, fontWeight: 700, color: '#3A3A3A', background: '#F3F4F6', borderRadius: 8, padding: '4px 8px' };

export default function SanitaryCard({ s, onOrder }) {
  const sku = s.sku || {};
  return (
    <article style={{ background: C.white, borderRadius: 18, overflow: 'hidden', boxShadow: '0 3px 14px rgba(0,0,0,.07)', border: `1px solid ${C.line}` }}>
      {s.image_url && <img src={s.image_url} alt={s.name} style={{ width: '100%', aspectRatio: '1 / 1', maxHeight: 380, objectFit: 'cover', display: 'block' }} />}
      <div style={{ padding: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>{s.name}</h3>
          <div style={{ fontSize: 17, fontWeight: 900, whiteSpace: 'nowrap' }}>₹{Number(sku.price_per_box_inr || 0).toLocaleString('en-IN')}<span style={{ fontSize: 11, fontWeight: 500, color: C.sub }}>/unit</span></div>
        </div>
        <p style={{ margin: '3px 0 8px', fontSize: 12.5, color: C.sub }}>
          {String(s.sub_type || '').replace(/_/g, ' ')} • {s.factory?.business_name || 'Morbi Unit'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span style={chip}>{s.finish || 'Glossy'}</span>
          {s.color_family && <span style={chip}>{s.color_family}</span>}
          <span style={chip}>{Number(sku.kg_per_box || 15)} kg box</span>
        </div>
        {onOrder && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12 }}>
            <button type="button" onClick={onOrder} style={tryBtn}>ORDER UNIT +</button>
          </div>
        )}
      </div>
    </article>
  );
}
