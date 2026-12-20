'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { calcRequirement } from '../../lib/tiles/calc';
import { matrix3dFor } from '../../lib/tiles/homography';

const GROUTS = new Array(2, 3, 5);
const GROUT_COLORS = [
  ['#FFFFFF', 'White'],
  ['#D4D4D4', 'Light Grey'],
  ['#808080', 'Grey'],
  ['#3A3A3A', 'Charcoal'],
  ['#C8B08A', 'Beige'],
  ['#6B4A2F', 'Brown']
];
const TW = 1024;

export default function Visualizer({ product, onClose }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [corners, setCorners] = useState([]);
  const [orient, setOrient] = useState('vertical');
  const [grout, setGrout] = useState(3);
  const [groutColor, setGroutColor] = useState('#D4D4D4');
  const [wFt, setWFt] = useState(10);
  const [hFt, setHFt] = useState(10);
  const [wastage, setWastage] = useState(7);

  const sku = product.sku || {};
  const faces = product.faces || [];
  const tileWmm = Number(product.size?.width_mm || 600);
  const tileHmm = Number(product.size?.height_mm || 600);

  const calc = useMemo(() => calcRequirement({
    surfaceWidthFt: wFt,
    surfaceHeightFt: hFt,
    tileWmm,
    tileHmm,
    groutMm: grout,
    orientation: orient,
    pcsPerBox: Number(sku.pcs_per_box || 4),
    kgPerBox: Number(sku.kg_per_box || 28),
    sqftPerBox: Number(sku.sqft_per_box || 15.5),
    wastagePct: wastage,
    moqBoxes: Number(sku.moq_boxes || 1)
  }), [wFt, hFt, tileWmm, tileHmm, grout, orient, wastage, sku]);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setPhoto((old) => { if (old) URL.revokeObjectURL(old); return url; });
    const im = new Image();
    im.onload = () => {
      const maxW = Math.min(window.innerWidth - 28, 680);
      const w = maxW;
      const h = Math.round((im.height / im.width) * w);
      setBox({ w, h });
      const m = 0.2;
      setCorners([
        { x: w * m, y: h * m },
        { x: w * (1 - m), y: h * m },
        { x: w * (1 - m), y: h * (1 - m) },
        { x: w * m, y: h * (1 - m) }
      ]);
    };
    im.src = url;
  }
  const TH = Math.max(64, Math.round(TW * (hFt / Math.max(0.5, wFt))));

  useEffect(() => {
    const c = canvas.current;
    if (!c || !corners.length || !faces.length) return;
    c.width = TW;
    c.height = TH;
    const ctx = c.getContext('2d');
    let cancelled = false;

    Promise.all(faces.map((src) => new Promise((res) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    }))).then((imgs) => {
      const valid = imgs.filter(Boolean);
      if (cancelled || !valid.length) return;
      ctx.fillStyle = groutColor;
      ctx.fillRect(0, 0, TW, TH);
      const pxPerMm = TW / (wFt * 304.8);
      const [tw, th] = orient === 'horizontal'
        ? [Math.max(tileWmm, tileHmm), Math.min(tileWmm, tileHmm)]
        : [Math.min(tileWmm, tileHmm), Math.max(tileWmm, tileHmm)];
      const stepX = (tw + grout) * pxPerMm;
      const stepY = (th + grout) * pxPerMm;
      const cols = Math.min(120, calc.cols);
      const rows = Math.min(120, calc.rows);
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < cols; k++) {
          const im = valid[(r * cols + k) % valid.length];
          ctx.drawImage(im, k * stepX, r * stepY, tw * pxPerMm, th * pxPerMm);
        }
      }
    });
    return () => { cancelled = true; };
  }, [corners.length, faces.join('|'), orient, grout, groutColor, wFt, hFt, calc.rows, calc.cols, TH, tileWmm, tileHmm]);

  const transform = corners.length === 4 ? matrix3dFor(TW, TH, corners) : 'none';

  function drag(i, e) {
    e.preventDefault();
    (e.target).setPointerCapture(e.pointerId);
    const rect = wrap.current.getBoundingClientRect();
    const move = (ev) => {
      setCorners((cs) => cs.map((p, j) => (j === i ? {
        x: Math.max(0, Math.min(box.w, ev.clientX - rect.left)),
        y: Math.max(0, Math.min(box.h, ev.clientY - rect.top))
      } : p)));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  const totalCost = Math.round(calc.boxes * Number(sku.price_per_box_inr || 0));

  function bookTransport() {
    const qs = new URLSearchParams({
      source: 'tiles',
      product_id: product.id,
      boxes: String(calc.boxes),
      weight_kg: String(calc.weightKg)
    });
    window.location.href = `/rider?${qs}`;
  }
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: '#fff', overflowY: 'auto' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 20, background: '#0F172A', color: '#fff', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontSize: 15, color: '#FACC15' }}>{product.name}</b>
          <div style={{ fontSize: 11.5, color: '#CBD5E1' }}>{product.size?.label || product.size_code} • {product.finish}</div>
        </div>
        <button type="button" onClick={onClose} style={{ padding: '7px 14px', borderRadius: 10, border: 0, background: '#334155', color: '#fff', fontWeight: 800 }}>✕ Close</button>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: 14 }}>
        <label style={{ display: 'block', padding: 14, border: '2px dashed #D97706', borderRadius: 14, textAlign: 'center', background: '#FFFBEB', cursor: 'pointer', fontWeight: 800, fontSize: 14, color: '#92400E' }}>
          📸 Upload Photo of Your Wall / Hall / Washroom / Floor
          <input type="file" accept="image/*" onChange={onFile} style={{ display: 'block', margin: '8px auto 0', fontSize: 13 }} />
        </label>

        {photo && (
          <div style={{ marginTop: 12 }}>
            <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 6px', fontWeight: 700 }}>👆 Drag the 4 orange dots onto the 4 corners of your wall or floor:</p>
            <div ref={wrap} style={{ position: 'relative', margin: '0 auto', width: box.w, height: box.h, overflow: 'hidden', touchAction: 'none', borderRadius: 12, background: '#000' }}>
              <img src={photo} alt="Your space" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <canvas ref={canvas} style={{ position: 'absolute', left: 0, top: 0, width: TW, height: TH, transformOrigin: '0 0', transform, opacity: 0.92, mixBlendMode: 'multiply', pointerEvents: 'none', willChange: 'transform' }} />
              {corners.map((p, i) => (
                <div key={i} onPointerDown={(e) => drag(i, e)}
                  style={{ position: 'absolute', left: p.x, top: p.y, width: 32, height: 32, transform: 'translate(-50%, -50%)', borderRadius: 99, border: '3px solid #fff', background: '#D97706', boxShadow: '0 2px 8px rgba(0,0,0,.5)', touchAction: 'none' }} />
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14, fontSize: 13 }}>
          <label style={{ fontWeight: 700 }}>
            Width (ft)
            <input type="number" min={1} step={0.5} value={wFt} onChange={(e) => setWFt(Math.max(1, Number(e.target.value) || 1))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', marginTop: 4, boxSizing: 'border-box' }} />
          </label>
          <label style={{ fontWeight: 700 }}>
            Height / Length (ft)
            <input type="number" min={1} step={0.5} value={hFt} onChange={(e) => setHFt(Math.max(1, Number(e.target.value) || 1))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', marginTop: 4, boxSizing: 'border-box' }} />
          </label>
          <label style={{ fontWeight: 700 }}>
            Cutting / Breakage Extra %
            <input type="number" min={0} max={25} value={wastage} onChange={(e) => setWastage(Math.max(0, Number(e.target.value) || 0))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', marginTop: 4, boxSizing: 'border-box' }} />
          </label>
          <div>
            <b style={{ display: 'block', marginBottom: 4 }}>Tile Direction</b>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {['horizontal', 'vertical'].map((o) => (
                <button key={o} type="button" onClick={() => setOrient(o)}
                  style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (orient === o ? '#D97706' : '#CBD5E1'), background: orient === o ? '#D97706' : '#fff', color: orient === o ? '#fff' : '#0F172A', fontWeight: 800, textTransform: 'capitalize' }}>
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <b style={{ fontSize: 13 }}>Grout Joint &amp; Color</b>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
            {GROUTS.map((g) => (
              <button key={g} type="button" onClick={() => setGrout(g)}
                style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid ' + (grout === g ? '#0F172A' : '#CBD5E1'), background: grout === g ? '#0F172A' : '#fff', color: grout === g ? '#fff' : '#0F172A', fontWeight: 700, fontSize: 12 }}>
                {g} mm
              </button>
            ))}
            {GROUT_COLORS.map(([c, n]) => (
              <button key={c} type="button" title={n} onClick={() => setGroutColor(c)}
                style={{ width: 30, height: 30, borderRadius: 99, background: c, border: groutColor === c ? '3px solid #D97706' : '1.5px solid #94A3B8' }} />
            ))}
          </div>
        </div>

        <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: '#F1F5F9', border: '1px solid #CBD5E1' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><small style={{ color: '#64748B' }}>Boxes Required</small><div style={{ fontSize: 20, fontWeight: 900 }}>{calc.boxes} Boxes</div></div>
            <div><small style={{ color: '#64748B' }}>Total Tiles</small><div style={{ fontSize: 20, fontWeight: 900 }}>{calc.pieces} Pcs</div></div>
            <div><small style={{ color: '#64748B' }}>Coverage Area</small><div style={{ fontSize: 16, fontWeight: 800 }}>{calc.coverageSqft} sq.ft</div></div>
            <div><small style={{ color: '#64748B' }}>Total Cargo Weight</small><div style={{ fontSize: 16, fontWeight: 800, color: '#B45309' }}>{calc.weightKg} kg ({calc.tonnes} Ton)</div></div>
          </div>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #CBD5E1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Estimated Material Cost:</span>
            <b style={{ fontSize: 20, color: '#15803D' }}>₹{totalCost.toLocaleString('en-IN')}</b>
          </div>
        </div>

        <button type="button" onClick={bookTransport}
          style={{ marginTop: 14, width: '100%', padding: 15, borderRadius: 14, border: 0, background: '#15803D', color: '#fff', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
          🚛 Book Morbi Truck / Bolero ({calc.tonnes} Ton) →
        </button>
      </div>
    </div>
  );
}
