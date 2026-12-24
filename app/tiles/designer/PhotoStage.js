'use client';

import { useEffect, useRef, useState } from 'react';
import { makeCell, loadFaces } from '../../../lib/tiles/texture';
import { orientTile, MM_FT } from '../../../lib/tiles/designer-calc';
import { matrix3dFor } from '../../../lib/tiles/homography';
import { C } from '../../../lib/tiles/theme';

const TW = 1024;

function Surface({ id, product, orientation, grout, groutColor, wFt, hFt, corners }) {
  const ref = useRef(null);
  const TH = Math.max(64, Math.round(TW * (hFt / wFt)));
  useEffect(() => {
    const c = ref.current;
    if (!c || !product) return;
    let off = false;
    c.width = TW;
    c.height = TH;
    loadFaces(product).then((imgs) => {
      if (off) return;
      const t = orientTile(product.size, orientation);
      const cell = makeCell(imgs, t, grout, groutColor, orientation);
      const ctx = c.getContext('2d');
      const pxPerMm = TW / (wFt * MM_FT);
      const k = pxPerMm / cell.scale;
      ctx.fillStyle = groutColor;
      ctx.fillRect(0, 0, TW, TH);
      ctx.save();
      ctx.scale(k, k);
      ctx.fillStyle = ctx.createPattern(cell.canvas, 'repeat');
      ctx.fillRect(0, 0, TW / k + 1, TH / k + 1);
      ctx.restore();
    }).catch(() => {});
    return () => { off = true; };
  }, [product, orientation, grout, groutColor, wFt, hFt, TH]);

  if (!product || !corners.length) return null;
  return (
    <canvas
      ref={ref}
      data-surface={id}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: TW,
        height: TH,
        opacity: 0.92,
        mixBlendMode: 'multiply',
        transformOrigin: '0 0',
        willChange: 'transform',
        transform: matrix3dFor(TW, TH, corners)
      }}
    />
  );
}

export default function PhotoStage({ sel, orient, grout, groutColor, dims }) {
  const wrap = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [quads, setQuads] = useState({ wall: [], floor: [] });
  const [active, setActive] = useState('wall');

  function onFile(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setPhoto(url);
    const im = new Image();
    im.onload = () => {
      const w = Math.min(window.innerWidth - 24, 720);
      const h = (im.height / im.width) * w;
      setBox({ w, h });
      const q = (x0, y0, x1, y1) => [
        { x: w * x0, y: h * y0 },
        { x: w * x1, y: h * y0 },
        { x: w * x1, y: h * y1 },
        { x: w * x0, y: h * y1 }
      ];
      setQuads({ wall: q(0.1, 0.06, 0.9, 0.55), floor: q(0.1, 0.6, 0.9, 0.96) });
    };
    im.src = url;
  }

  function drag(i, e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = wrap.current.getBoundingClientRect();
    const key = active;
    const move = (ev) => setQuads((qs) => ({
      ...qs,
      [key]: qs[key].map((p, j) => (j === i
        ? { x: Math.max(0, Math.min(box.w, ev.clientX - rect.left)), y: Math.max(0, Math.min(box.h, ev.clientY - rect.top)) }
        : p))
    }));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', background: '#eceff1' }}>
      {!photo && (
        <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, height: '100%', cursor: 'pointer', color: C.sub, textAlign: 'center', padding: 16 }}>
          <b style={{ fontSize: 16, color: C.ink }}>Upload a photo of your room</b>
          <span style={{ fontSize: 13 }}>Then drag the 4 corner dots onto your wall and floor.</span>
          <span style={{ background: C.red, color: '#fff', padding: '12px 22px', borderRadius: 12, fontWeight: 800 }}>Choose Photo / Camera</span>
          <input type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
        </label>
      )}
      {photo && (
        <div style={{ padding: 8 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 6, justifyContent: 'center' }}>
            {[['wall', 'Adjust Wall'], ['floor', 'Adjust Floor']].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setActive(k)}
                style={{ padding: '7px 12px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 12.5, border: `1px solid ${active === k ? C.red : C.line}`, background: active === k ? C.soft : '#fff', color: active === k ? C.red : C.ink }}>
                {l}
              </button>
            ))}
            <label style={{ padding: '7px 12px', borderRadius: 10, border: `1px solid ${C.line}`, background: '#fff', fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}>
              Change Photo<input type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
            </label>
          </div>
          <div ref={wrap} style={{ position: 'relative', margin: '0 auto', overflow: 'hidden', touchAction: 'none', width: box.w, height: box.h }}>
            <img src={photo} alt="Your room" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <Surface id="wall" product={sel.wall} orientation={orient.wall} grout={grout} groutColor={groutColor} wFt={dims.wall.w} hFt={dims.wall.h} corners={quads.wall} />
            <Surface id="floor" product={sel.floor} orientation={orient.floor} grout={grout} groutColor={groutColor} wFt={dims.floor.w} hFt={dims.floor.l} corners={quads.floor} />
            {quads[active].map((p, i) => (
              <div key={i} onPointerDown={(e) => drag(i, e)}
                style={{ position: 'absolute', left: p.x, top: p.y, width: 32, height: 32, marginLeft: -16, marginTop: -16, borderRadius: 16, border: '3px solid #fff', background: active === 'wall' ? 'rgba(226,55,68,.9)' : 'rgba(36,150,63,.9)', boxShadow: '0 1px 6px rgba(0,0,0,.4)' }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
