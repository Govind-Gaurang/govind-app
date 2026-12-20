'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { calcRequirement } from '../../lib/tiles/calc';
import { matrix3dFor } from '../../lib/tiles/homography';
import { C } from '../../lib/tiles/theme';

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
const inp = { width: '100%', padding: 10, borderRadius: 10, border: `1.5px solid ${C.line}`, fontSize: 14, marginTop: 4, boxSizing: 'border-box' };

export default function Visualizer({ product, location, profile, onProfileSaved, onClose }) {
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

  const isTile = product.product_group !== 'SANITARYWARE';
  const sku = product.sku || {};
  const faces = product.faces || (product.image_url ? [product.image_url] : []);
  const tileWmm = Number(product.size?.width_mm || 600);
  const tileHmm = Number(product.size?.height_mm || 600);

  const [manualBoxes, setManualBoxes] = useState(1);
  const [buyerName, setBuyerName] = useState(profile?.full_name || '');
  const [buyerPhone, setBuyerPhone] = useState(String(profile?.phone || '').slice(-10));
  const [dropAddr, setDropAddr] = useState(location?.address || profile?.default_address || '');
  const [ordering, setOrdering] = useState(false);
  const [orderDone, setOrderDone] = useState(null);
  const [orderErr, setOrderErr] = useState('');

  const calc = useMemo(() => {
    if (!isTile) {
      const b = Math.max(1, Number(manualBoxes) || 1);
      const wt = Math.round(b * Number(sku.kg_per_box || 18) * 10) / 10;
      return { cols: 1, rows: 1, pieces: b, boxes: b, weightKg: wt, tonnes: Math.round(wt) / 1000, surfaceSqft: 0, coverageSqft: 0 };
    }
    return calcRequirement({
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
    });
  }, [isTile, manualBoxes, wFt, hFt, tileWmm, tileHmm, grout, orient, wastage, sku]);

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
    if (!isTile || !c || !corners.length || !faces.length) return;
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
  }, [isTile, corners.length, faces.join('|'), orient, grout, groutColor, wFt, hFt, calc.rows, calc.cols, TH, tileWmm, tileHmm]);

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

  async function placeFactoryOrder(e) {
    e.preventDefault();
    const clean = String(buyerPhone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !buyerName.trim() || !dropAddr.trim()) {
      setOrderErr('Please enter your Name, 10-digit Mobile, and Delivery Site Address.');
      return;
    }
    setOrdering(true);
    setOrderErr('');
    try {
      const r = await fetch('/api/tiles/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_name: buyerName.trim(),
          buyer_phone: clean,
          buyer_type: profile?.buyer_type || 'HOMEOWNER',
          product_id: product.id,
          boxes: calc.boxes,
          drop_address: dropAddr.trim(),
          delivery_city: location?.city || '',
          delivery_pincode: location?.pincode || '',
          delivery_lat: location?.lat ?? null,
          delivery_lon: location?.lon ?? null
        })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not place order.');

      fetch('/api/tiles/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean,
          full_name: buyerName.trim(),
          buyer_type: profile?.buyer_type || 'HOMEOWNER',
          default_address: dropAddr.trim(),
          city: location?.city || '',
          pincode: location?.pincode || '',
          lat: location?.lat ?? null,
          lon: location?.lon ?? null
        })
      }).then((res) => res.json()).then((pData) => {
        if (pData?.profile) {
          localStorage.setItem('govind_tiles_profile', JSON.stringify(pData.profile));
          onProfileSaved?.(pData.profile);
        }
      }).catch(() => {});

      setOrderDone(d.order);
    } catch (e) {
      setOrderErr(e.message);
    } finally {
      setOrdering(false);
    }
  }
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: '#fff', overflowY: 'auto' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 20, background: C.ink, color: '#fff', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontSize: 15, color: C.gold }}>{product.name}</b>
          <div style={{ fontSize: 11.5, color: '#CBD5E1' }}>{product.size?.label || product.size_code} • {product.finish}</div>
        </div>
        <button type="button" onClick={onClose} style={{ padding: '7px 14px', borderRadius: 10, border: 0, background: '#334155', color: '#fff', fontWeight: 800 }}>✕ Close</button>
      </div>

      <div style={{ maxWidth: 700, margin: '0 auto', padding: 14 }}>
        {isTile && (
          <>
            <label style={{ display: 'block', padding: 14, border: `2px dashed ${C.red}`, borderRadius: 14, textAlign: 'center', background: C.soft, cursor: 'pointer', fontWeight: 800, fontSize: 14, color: C.red }}>
              📸 Upload Photo of Your Wall / Hall / Washroom / Floor
              <input type="file" accept="image/*" onChange={onFile} style={{ display: 'block', margin: '8px auto 0', fontSize: 13 }} />
            </label>

            {photo && (
              <div style={{ marginTop: 12 }}>
                <p style={{ fontSize: 12.5, color: C.sub, margin: '0 0 6px', fontWeight: 700 }}>👆 Drag the 4 red dots onto the 4 corners of your wall or floor:</p>
                <div ref={wrap} style={{ position: 'relative', margin: '0 auto', width: box.w, height: box.h, overflow: 'hidden', touchAction: 'none', borderRadius: 12, background: '#000' }}>
                  <img src={photo} alt="Your space" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <canvas ref={canvas} style={{ position: 'absolute', left: 0, top: 0, width: TW, height: TH, transformOrigin: '0 0', transform, opacity: 0.92, mixBlendMode: 'multiply', pointerEvents: 'none', willChange: 'transform' }} />
                  {corners.map((p, i) => (
                    <div key={i} onPointerDown={(e) => drag(i, e)}
                      style={{ position: 'absolute', left: p.x, top: p.y, width: 32, height: 32, transform: 'translate(-50%, -50%)', borderRadius: 99, border: '3px solid #fff', background: C.red, boxShadow: '0 2px 8px rgba(0,0,0,.5)', touchAction: 'none' }} />
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14, fontSize: 13 }}>
              <label style={{ fontWeight: 700 }}>Width (ft)<input type="number" min={1} step={0.5} value={wFt} onChange={(e) => setWFt(Math.max(1, Number(e.target.value) || 1))} style={inp} /></label>
              <label style={{ fontWeight: 700 }}>Height / Length (ft)<input type="number" min={1} step={0.5} value={hFt} onChange={(e) => setHFt(Math.max(1, Number(e.target.value) || 1))} style={inp} /></label>
              <label style={{ fontWeight: 700 }}>Cutting Extra %<input type="number" min={0} max={25} value={wastage} onChange={(e) => setWastage(Math.max(0, Number(e.target.value) || 0))} style={inp} /></label>
              <div>
                <b style={{ display: 'block', marginBottom: 4 }}>Direction</b>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {['horizontal', 'vertical'].map((o) => (
                    <button key={o} type="button" onClick={() => setOrient(o)}
                      style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (orient === o ? C.red : C.line), background: orient === o ? C.soft : '#fff', color: orient === o ? C.red : C.ink, fontWeight: 800, textTransform: 'capitalize' }}>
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
                    style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid ' + (grout === g ? C.ink : C.line), background: grout === g ? C.ink : '#fff', color: grout === g ? '#fff' : C.ink, fontWeight: 700, fontSize: 12 }}>
                    {g} mm
                  </button>
                ))}
                {GROUT_COLORS.map(([c, n]) => (
                  <button key={c} type="button" title={n} onClick={() => setGroutColor(c)}
                    style={{ width: 28, height: 28, borderRadius: 99, background: c, border: groutColor === c ? `3px solid ${C.red}` : '1.5px solid #94A3B8' }} />
                ))}
              </div>
            </div>
          </>
        )}

        {!isTile && (
          <div style={{ marginTop: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Quantity (Units / Boxes)<input type="number" min={1} value={manualBoxes} onChange={(e) => setManualBoxes(Math.max(1, Number(e.target.value) || 1))} style={inp} /></label>
          </div>
        )}

        <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: C.bg, border: `1px solid ${C.line}` }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><small style={{ color: C.sub }}>Required Quantity</small><div style={{ fontSize: 20, fontWeight: 900 }}>{calc.boxes} {isTile ? 'Boxes' : 'Units'}</div></div>
            <div><small style={{ color: C.sub }}>Total Weight</small><div style={{ fontSize: 18, fontWeight: 900, color: C.red }}>{calc.weightKg} kg ({calc.tonnes} Ton)</div></div>
            {isTile && <div><small style={{ color: C.sub }}>Total Tiles</small><div style={{ fontSize: 15, fontWeight: 800 }}>{calc.pieces} Pcs</div></div>}
            {isTile && <div><small style={{ color: C.sub }}>Coverage Area</small><div style={{ fontSize: 15, fontWeight: 800 }}>{calc.coverageSqft} sq.ft</div></div>}
          </div>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.line}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Estimated Factory Total:</span>
            <b style={{ fontSize: 21, color: C.green }}>₹{totalCost.toLocaleString('en-IN')}</b>
          </div>
        </div>

        {orderDone ? (
          <div style={{ marginTop: 14, padding: 16, borderRadius: 16, background: '#DCFCE7', border: '1.5px solid #16A34A', color: '#14532D' }}>
            <b style={{ fontSize: 16 }}>🎉 Direct Factory Order Placed!</b>
            <p style={{ margin: '6px 0', fontSize: 13.5 }}>
              Order ID: <b>{orderDone.id.slice(0, 8).toUpperCase()}</b> • {calc.boxes} {isTile ? 'Boxes' : 'Units'} ({calc.tonnes} Ton)
            </p>
            <p style={{ margin: 0, fontSize: 12.5 }}>
              Morbi factory ({product.factory?.business_name}) has received your order and delivery address. You can track status anytime in <b>👤 Profile</b>!
            </p>
          </div>
        ) : (
          <form onSubmit={placeFactoryOrder} style={{ marginTop: 14, padding: 14, borderRadius: 16, border: `1.5px solid ${C.line}`, display: 'grid', gap: 9 }}>
            <b style={{ fontSize: 15 }}>📦 Direct Factory Order &amp; Delivery Address</b>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input required placeholder="Your Name / Firm *" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} style={inp} />
              <input required type="tel" inputMode="numeric" placeholder="10-digit Mobile *" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} style={inp} />
            </div>
            <input required placeholder="Delivery Site / Home Full Address *" value={dropAddr} onChange={(e) => setDropAddr(e.target.value)} style={inp} />
            {orderErr && <p style={{ color: C.red, fontSize: 12.5, margin: 0 }}>{orderErr}</p>}
            <button type="submit" disabled={ordering}
              style={{ padding: 15, borderRadius: 14, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
              {ordering ? 'Sending Order to Morbi Factory…' : `🚀 Confirm Direct Order (${calc.boxes} ${isTile ? 'Boxes' : 'Units'})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
