'use client';
import { useState } from 'react';
import { GOLD, T, faceUrl, money } from './lib';
import TileBadges from './TileBadges';
import { ShoppingCart, Zap, ShieldCheck } from 'lucide-react';

const BM_POS = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];

export function TileVisual({ p, layout }) {
  const face = faceUrl(p);
  const bm = (p.tile_media || [])
    .filter((m) => String(m.kind || '').toLowerCase() === 'bookmatch')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const box = {
    width: '100%',
    aspectRatio: '4 / 3',
    background: '#eee',
    borderRadius: 10,
    overflow: 'hidden',
  };

  if (layout === 'single') {
    return (
      <div
        style={{
          ...box,
          backgroundImage: `url(${face})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
    );
  }

  if (layout === 'bookmatch') {
    return (
      <div style={{ ...box, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={
              bm.length >= 4
                ? {
                    backgroundImage: `url(${bm[i]?.url || bm[i]?.image_url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : {
                    backgroundImage: `url(${bm[0]?.url || bm[0]?.image_url || face})`,
                    backgroundSize: '200% 200%',
                    backgroundPosition: BM_POS[i],
                  }
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        ...box,
        backgroundImage: `url(${face})`,
        backgroundSize: '25% 25%',
        backgroundRepeat: 'repeat',
      }}
    />
  );
}

export default function TileCard({ p, layout, lang, country, onTry, onBuy, onAdd }) {
  const t = T[lang] || T.en;
  const sku = (p.tile_skus || [])[0];
  const [qty, setQty] = useState(10);

  const price = Number(sku?.price_inr ?? sku?.price_per_box_inr ?? 0);
  const mrp = Math.round(price * 1.28);
  const save = mrp - price;
  const sizeText = p.size_label || p.size_code || '';
  const factoryName =
    p.tile_factories?.business_name ||
    p.tile_factories?.name ||
    'Verified Morbi Factory';

  return (
    <article
      style={{
        background: '#fff',
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,.08)',
        border: '1px solid #ececec',
      }}
    >
      <div style={{ position: 'relative' }}>
        <TileVisual p={p} layout={layout} />

        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            background: 'rgba(20,17,12,.82)',
            color: GOLD,
            fontSize: 9,
            fontWeight: 900,
            padding: '4px 8px',
            borderRadius: 6,
          }}
        >
          MORBI DIRECT
        </div>

        {save > 0 ? (
          <div
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: '#16a34a',
              color: '#fff',
              fontSize: 10,
              fontWeight: 900,
              padding: '4px 8px',
              borderRadius: 6,
            }}
          >
            SAVE ₹{save.toLocaleString('en-IN')}
          </div>
        ) : null}
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 900, color: '#111' }}>{p.name}</div>

        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
          {p.design_code || '-'} · {sizeText} · {p.finish || '-'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5 }}>
          <ShieldCheck size={13} color="#16a34a" />
          <span
            style={{
              fontSize: 10.5,
              color: '#475569',
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {factoryName}
          </span>
        </div>

        <TileBadges product={p} />

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 7 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: '#111' }}>
            ₹{price.toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: 11, color: '#64748b' }}>/ box</span>
          {mrp > price ? (
            <span style={{ fontSize: 11, color: '#94a3b8', textDecoration: 'line-through' }}>
              ₹{mrp.toLocaleString('en-IN')}
            </span>
          ) : null}
        </div>

        <div style={{ fontSize: 10.5, color: '#64748b', marginBottom: 7 }}>
          {money(sku, country)} · {sku?.sqft_per_box || '-'} sq.ft/box
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#f8fafc',
            borderRadius: 8,
            padding: '4px 6px',
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700 }}>Boxes</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#fff',
                fontWeight: 900,
              }}
            >
              −
            </button>
            <b style={{ fontSize: 12, minWidth: 26, textAlign: 'center' }}>{qty}</b>
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#fff',
                fontWeight: 900,
              }}
            >
              +
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
          <button
            type="button"
            onClick={() => onAdd && onAdd(p, qty)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: '9px 4px',
              borderRadius: 8,
              border: '1.5px solid #14110c',
              background: '#fff',
              color: '#14110c',
              fontSize: 11.5,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            <ShoppingCart size={14} /> Add to Cart
          </button>

          <button
            type="button"
            onClick={() => onBuy && onBuy(p, qty)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: '9px 4px',
              borderRadius: 8,
              border: 0,
              background: 'linear-gradient(90deg,#ff9f00,#fb641b)',
              color: '#fff',
              fontSize: 11.5,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            <Zap size={14} /> Buy Now
          </button>
        </div>

        <button
          type="button"
          onClick={onTry}
          style={{
            width: '100%',
            marginTop: 7,
            padding: 7,
            border: `1px solid ${GOLD}`,
            background: '#fffaf0',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 11,
            cursor: 'pointer',
          }}
        >
          {t.tryon}
        </button>
      </div>
    </article>
  );
}
