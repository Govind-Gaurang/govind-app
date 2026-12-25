'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { GOLD, faceUrl } from './lib';

const Room3D = dynamic(() => import('./Room3D'), { ssr: false });

const loadImg = (src) => new Promise((res, rej) => {
  const i = new Image();
  i.crossOrigin = 'anonymous';
  i.onload = () => res(i);
  i.onerror = rej;
  i.src = src;
});

function sq2quad(q) {
  const p0 = q.at(0), p1 = q.at(1), p2 = q.at(2), p3 = q.at(3);
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dy1 * dx2;
  const g = den ? (dx3 * dy2 - dy3 * dx2) / den : 0;
  const h = den ? (dx1 * dy3 - dy1 * dx3) / den : 0;
  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + h * p3.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + h * p3.y;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return { x: (a * u + b * v + p0.x) / w, y: (d * u + e * v + p0.y) / w };
  };
}

function tri(ctx, img, s, d) {
  const s0 = s.at(0), s1 = s.at(1), s2 = s.at(2);
  const d0 = d.at(0), d1 = d.at(1), d2 = d.at(2);
  const cx = (d0.x + d1.x + d2.x) / 3;
  const cy = (d0.y + d1.y + d2.y) / 3;
  const ex = (p) => ({ x: cx + (p.x - cx) * 1.03, y: cy + (p.y - cy) * 1.03 });
  const e0 = ex(d0), e1 = ex(d1), e2 = ex(d2);
  const det = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y);
  if (!det) return;
  const a = ((d1.x - d0.x) * (s2.y - s0.y) - (d2.x - d0.x) * (s1.y - s0.y)) / det;
  const b = ((d1.y - d0.y) * (s2.y - s0.y) - (d2.y - d0.y) * (s1.y - s0.y)) / det;
  const c = ((d2.x - d0.x) * (s1.x - s0.x) - (d1.x - d0.x) * (s2.x - s0.x)) / det;
  const dd = ((d2.y - d0.y) * (s1.x - s0.x) - (d1.y - d0.y) * (s2.x - s0.x)) / det;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(e0.x, e0.y);
  ctx.lineTo(e1.x, e1.y);
  ctx.lineTo(e2.x, e2.y);
  ctx.closePath();
  ctx.clip();
  ctx.setTransform(a, b, c, dd, d0.x - a * s0.x - c * s0.y, d0.y - b * s0.x - dd * s0.y);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function makePattern(tileImg, n, grout) {
  const S = 1400;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.fillStyle = '#cfcfcf';
  x.fillRect(0, 0, S, S);
  const cell = S / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      x.drawImage(tileImg, i * cell + grout / 2, j * cell + grout / 2, cell - grout, cell - grout);
    }
  }
  return c;
}

export default function RoomModal({ product, onClose }) {
  const [tab, setTab] = useState('photo');
  const [bg, setBg] = useState(null);
  const [tileImg, setTileImg] = useState(null);
  const [n, setN] = useState(6);
  const [grout, setGrout] = useState(4);
  const [quad, setQuad] = useState(null);
  const cv = useRef(null);
  const drag = useRef(-1);

  useEffect(() => {
    loadImg(faceUrl(product)).then(setTileImg).catch(() => {});
  }, [product]);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = await loadImg(URL.createObjectURL(f));
    setBg(img);
    const W = img.width;
    const H = img.height;
    setQuad(new Array(
      { x: W * 0.22, y: H * 0.58 },
      { x: W * 0.78, y: H * 0.58 },
      { x: W * 0.97, y: H * 0.95 },
      { x: W * 0.03, y: H * 0.95 }
    ));
  };

  useEffect(() => {
    if (!bg || !tileImg || !quad || !cv.current) return;
    const c = cv.current;
    const ctx = c.getContext('2d');
    c.width = bg.width;
    c.height = bg.height;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bg, 0, 0);
    const pat = makePattern(tileImg, n, grout);
    const S = pat.width;
    const N = 24;
    const f = sq2quad(quad);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const u0 = i / N, u1 = (i + 1) / N, v0 = j / N, v1 = (j + 1) / N;
        const d00 = f(u0, v0), d10 = f(u1, v0), d11 = f(u1, v1), d01 = f(u0, v1);
        const s00 = { x: u0 * S, y: v0 * S }, s10 = { x: u1 * S, y: v0 * S }, s11 = { x: u1 * S, y: v1 * S }, s01 = { x: u0 * S, y: v1 * S };
        tri(ctx, pat, new Array(s00, s10, s11), new Array(d00, d10, d11));
        tri(ctx, pat, new Array(s00, s11, s01), new Array(d00, d11, d01));
      }
    }
    const r = Math.max(10, c.width / 45);
    ctx.lineWidth = r / 5;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    quad.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
    quad.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 7);
      ctx.fill();
      ctx.stroke();
    });
  }, [bg, tileImg, quad, n, grout]);

  const pt = (e) => {
    const c = cv.current;
    const b = c.getBoundingClientRect();
    return { x: ((e.clientX - b.left) * c.width) / b.width, y: ((e.clientY - b.top) * c.height) / b.height };
  };
  const down = (e) => {
    const p = pt(e);
    const r = cv.current.width / 12;
    const i = quad.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < r);
    drag.current = i;
    if (i >= 0) e.target.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (drag.current < 0) return;
    const p = pt(e);
    setQuad((q) => q.map((v, i) => (i === drag.current ? p : v)));
  };
  const save = () => {
    const a = document.createElement('a');
    a.download = 'my-room-tiles.jpg';
    a.href = cv.current.toDataURL('image/jpeg', 0.95);
    a.click();
  };

  const tabBtn = (k, l) => (
    <button key={k} type="button" onClick={() => setTab(k)}
      style={{ flex: 1, padding: 10, border: 'none', fontWeight: 700, background: tab === k ? GOLD : '#222', color: tab === k ? '#111' : '#ccc', cursor: 'pointer' }}>
      {l}
    </button>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#111', color: '#fff', width: 'min(960px,100%)', height: '100dvh', maxHeight: 900, display: 'flex', flexDirection: 'column', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'flex' }}>
          {tabBtn('photo', 'My Room Photo')}
          {tabBtn('3d', '3D Room')}
          <button type="button" onClick={onClose} style={{ width: 50, border: 'none', background: '#400', color: '#fff', fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>
        {tab === 'photo' ? (
          <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
            <label style={{ display: 'block', padding: 14, textAlign: 'center', border: `2px dashed ${GOLD}`, borderRadius: 10, cursor: 'pointer', marginBottom: 10, fontWeight: 700 }}>
              Snap / Upload Floor or Wall Photo
              <input type="file" accept="image/*" capture="environment" onChange={onFile} style={{ display: 'none' }} />
            </label>
            {bg && (
              <>
                <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = -1)}
                  style={{ width: '100%', borderRadius: 8, touchAction: 'none', background: '#000' }} />
                <p style={{ fontSize: 12, opacity: 0.75 }}>Drag the 4 gold pins to the corners of your floor or wall.</p>
                <label style={{ fontSize: 12 }}>Tiles across: {n}<input type="range" min="2" max="14" value={n} onChange={(e) => setN(+e.target.value)} style={{ width: '100%' }} /></label>
                <label style={{ fontSize: 12 }}>Grout: {grout}px<input type="range" min="0" max="12" value={grout} onChange={(e) => setGrout(+e.target.value)} style={{ width: '100%' }} /></label>
                <button type="button" onClick={save} style={{ width: '100%', padding: 12, border: 'none', borderRadius: 8, background: GOLD, color: '#111', fontWeight: 800, marginTop: 6 }}>Save Preview</button>
              </>
            )}
          </div>
        ) : <Room3D product={product} />}
      </div>
    </div>
  );
}
