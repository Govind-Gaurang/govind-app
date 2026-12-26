'use client';
import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { G, arr, imgOf, procDataUrl, tileMm, normSize, boxesFor, priceInfo } from './itemUtils';
import { trackActivity } from './track';
import { useHousePlan, ROOM_TEMPLATES, SURFACES, allowedSurfaces, snapshotItem, isWetSlipRisk } from './housePlanStore';

const ROOMS = ['bathroom', 'kitchen', 'hall', 'staircase'];
const btn = (on) => ({ flex: 1, padding: '11px 8px', minHeight: 42, fontSize: 13.5, fontWeight: 700, borderRadius: 8, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G });

function loadImg(url, fallback) {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => {
      const f = new Image();
      f.onload = () => resolve(f);
      f.src = fallback;
    };
    im.src = url || fallback;
  });
}

function buildPattern(img, cols, groutPx, bookmatch, ar) {
  const PW = 1024;
  const cellW = PW / cols;
  const cellH = cellW * ar;
  const rows = Math.max(2, Math.round(cols * 0.8));
  const c = document.createElement('canvas');
  c.width = PW; c.height = Math.max(64, Math.round(rows * cellH));
  const x = c.getContext('2d');
  x.fillStyle = '#9a9a96';
  x.fillRect(0, 0, c.width, c.height);
  const g = Math.max(0, groutPx);
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      x.save();
      const cx = k * cellW + g / 2, cy = r * cellH + g / 2;
      const cw = cellW - g, ch = cellH - g;
      x.beginPath(); x.rect(cx, cy, cw, ch); x.clip();
      x.translate(cx + cw / 2, cy + ch / 2);
      if (bookmatch) x.scale(k % 2 ? -1 : 1, r % 2 ? -1 : 1);
      x.drawImage(img, -cw / 2, -ch / 2, cw, ch);
      x.restore();
    }
  }
  return c;
}

function homography(p) {
  const x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) {
    if (Math.abs(den) < 1e-9) return null;
    g = (dx3 * dy2 - dx2 * dy3) / den;
    h = (dx1 * dy3 - dx3 * dy1) / den;
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]; };
}

function drawTri(ctx, img, s0, s1, s2, d0, d1, d2) {
  const det = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (Math.abs(det) < 1e-9) return;
  const a = ((d1[0] - d0[0]) * (s2[1] - s0[1]) - (d2[0] - d0[0]) * (s1[1] - s0[1])) / det;
  const c = ((d2[0] - d0[0]) * (s1[0] - s0[0]) - (d1[0] - d0[0]) * (s2[0] - s0[0])) / det;
  const b = ((d1[1] - d0[1]) * (s2[1] - s0[1]) - (d2[1] - d0[1]) * (s1[1] - s0[1])) / det;
  const d = ((d2[1] - d0[1]) * (s1[0] - s0[0]) - (d1[1] - d0[1]) * (s2[0] - s0[0])) / det;
  const e = d0[0] - a * s0[0] - c * s0[1];
  const f = d0[1] - b * s0[0] - d * s0[1];
  const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;
  const ex = (p) => [cx + (p[0] - cx) * 1.04, cy + (p[1] - cy) * 1.04];
  const q0 = ex(d0), q1 = ex(d1), q2 = ex(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
  ctx.setTransform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function warp(ctx, pat, pts) {
  const H = homography(pts);
  if (!H) return;
  const N = 14;
  const W = pat.width, Hh = pat.height;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const u0 = i / N, u1 = (i + 1) / N, v0 = j / N, v1 = (j + 1) / N;
      const s = [[u0 * W, v0 * Hh], [u1 * W, v0 * Hh], [u1 * W, v1 * Hh], [u0 * W, v1 * Hh]];
      const d = [H(u0, v0), H(u1, v0), H(u1, v1), H(u0, v1)];
      drawTri(ctx, pat, s[0], s[1], s[2], d[0], d[1], d[2]);
      drawTri(ctx, pat, s[0], s[2], s[3], d[0], d[2], d[3]);
    }
  }
}
export default function RoomModal({ item, product, factory, onClose, initialBookmatch }) {
  const hp = useHousePlan();
  const [curItem, setCurItem] = useState(item || product || {});
  const [tab, setTab] = useState('photo');
  const [photo, setPhoto] = useState('');
  const [photoImg, setPhotoImg] = useState(null);
  const [tileImg, setTileImg] = useState(null);
  const [across, setAcross] = useState(6);
  const [grout, setGrout] = useState(3);
  const [book, setBook] = useState(!!initialBookmatch);
  const [pins, setPins] = useState([[0.15, 0.55], [0.85, 0.55], [0.98, 0.95], [0.02, 0.95]]);
  const [room, setRoom] = useState('kitchen');
  const [L, setL] = useState(12);
  const [Wd, setWd] = useState(10);
  const [lockRoomId, setLockRoomId] = useState('kitchen');
  const [lockSurface, setLockSurface] = useState('wall');
  const [lockedMsg, setLockedMsg] = useState('');
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const glRef = useRef(null);
  const camRef = useRef({ yaw: 0.6, pitch: 0.45, dist: 24 });
  const dragPin = useRef(-1);
  const [cw, setCw] = useState(320);

  useEffect(() => { setCurItem(item || product || {}); }, [item, product]);

  const [wmm, hmm] = tileMm(curItem);
  const ar = hmm / wmm;
  const info = priceInfo(curItem);
  const area = (Number(L) || 0) * (Number(Wd) || 0);
  const boxes = boxesFor(area, info.sqft, 10);

  const targetTmpl = ROOM_TEMPLATES.find((t) => t.roomId === lockRoomId) || ROOM_TEMPLATES[0];
  const validSurfaces = allowedSurfaces(targetTmpl);
  const slipWarn = isWetSlipRisk(curItem, targetTmpl.roomCategory, lockSurface);

  useEffect(() => {
    if (validSurfaces.indexOf(lockSurface) < 0) setLockSurface(validSurfaces[0]);
  }, [lockRoomId]);

  useEffect(() => {
    let dead = false;
    const snap = snapshotItem(curItem, factory);
    const fb = snap.texture_url || procDataUrl(curItem, 512, 512);
    loadImg(imgOf(curItem) || snap.texture_url, fb).then((im) => { if (!dead) setTileImg(im); });
    return () => { dead = true; };
  }, [curItem, factory]);

  useEffect(() => { trackActivity(factory, curItem, 'room_test', { roomType: room, area, boxes }); }, [room]);
  useEffect(() => { if (book) trackActivity(factory, curItem, 'bookmatch'); }, [book]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const set = () => setCw(Math.max(240, Math.min(720, el.clientWidth)));
    set();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(set); ro.observe(el); }
    return () => { if (ro) ro.disconnect(); };
  }, [tab]);

  function onFile(e) {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      const url = String(fr.result || '');
      const im = new Image();
      im.onload = () => { setPhotoImg(im); setPhoto(url); };
      im.src = url;
    };
    fr.readAsDataURL(f);
  }

  const ph = photoImg ? Math.round(cw * (photoImg.height / photoImg.width)) : Math.round(cw * 0.75);

  useEffect(() => {
    if (tab !== 'photo') return;
    const cv = canvasRef.current;
    if (!cv) return;
    cv.width = cw; cv.height = ph;
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#222'; ctx.fillRect(0, 0, cw, ph);
    if (photoImg) ctx.drawImage(photoImg, 0, 0, cw, ph);
    if (tileImg) {
      const pat = buildPattern(tileImg, Math.round(across), grout, book, ar);
      ctx.globalAlpha = 0.93;
      warp(ctx, pat, arr(pins).map((p) => [p[0] * cw, p[1] * ph]));
      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.strokeStyle = G; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath();
    arr(pins).forEach((p, i) => { if (i === 0) ctx.moveTo(p[0] * cw, p[1] * ph); else ctx.lineTo(p[0] * cw, p[1] * ph); });
    ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  }, [tab, photoImg, tileImg, across, grout, book, pins, cw, ph, ar]);

  function pinMove(e) {
    const i = dragPin.current;
    if (i < 0) return;
    const r = canvasRef.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setPins((old) => arr(old).map((p, k) => (k === i ? [x, y] : p)));
  }
  useEffect(() => {
    if (tab !== 'room3d' || !tileImg) return undefined;
    const host = glRef.current;
    if (!host) return undefined;
    const disposables = [];
    const reg = (o) => { disposables.push(o); return o; };
    const width = host.clientWidth || 320, height = 300;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.display = 'block';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b1b1b);
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 400);
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(8, 14, 10); scene.add(dl);

    const base = new THREE.Texture(tileImg);
    base.colorSpace = THREE.SRGBColorSpace; base.needsUpdate = true;
    base.wrapS = base.wrapT = book ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
    reg(base);
    const tw = wmm / 304.8, th = hmm / 304.8;
    const texFor = (w, h) => {
      const t = base.clone(); t.needsUpdate = true;
      t.wrapS = t.wrapT = base.wrapS;
      t.repeat.set(Math.max(0.1, w / tw), Math.max(0.1, h / th));
      return reg(t);
    };
    const plain = reg(new THREE.MeshStandardMaterial({ color: 0xcfcfca, roughness: 0.9 }));
    const tiled = (w, h) => reg(new THREE.MeshStandardMaterial({ map: texFor(w, h), roughness: 0.35, metalness: 0.05 }));
    const addMesh = (geo, mat, x, y, z, rx, ry) => {
      reg(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      scene.add(m); return m;
    };
    const len = Math.max(4, Math.min(60, Number(L) || 15));
    const wid = Math.max(4, Math.min(60, Number(Wd) || 12));
    let extent = Math.max(len, wid);

    if (room === 'staircase') {
      const steps = 10, riser = 0.58, tread = 1.0, sw = Math.min(6, wid);
      const depth = steps * tread + 3;
      addMesh(new THREE.PlaneGeometry(sw + 8, depth + 6), plain, 0, 0, -(depth / 2) + 3, -Math.PI / 2);
      addMesh(new THREE.PlaneGeometry(sw + 8, steps * riser + 4), plain, 0, (steps * riser + 4) / 2, -(steps * tread) - 0.5);
      for (let i = 0; i < steps; i++) {
        const hgt = (i + 1) * riser;
        const mats = [plain, plain, tiled(sw, tread), plain, tiled(sw, riser), plain];
        const g = reg(new THREE.BoxGeometry(sw, hgt, tread));
        const m = new THREE.Mesh(g, mats);
        m.position.set(0, hgt / 2, -(i * tread) - tread / 2);
        scene.add(m);
      }
      extent = 14;
    } else {
      const H = room === 'bathroom' ? 9 : 10;
      addMesh(new THREE.PlaneGeometry(len, wid), tiled(len, wid), 0, 0, 0, -Math.PI / 2);
      if (room === 'bathroom') {
        addMesh(new THREE.PlaneGeometry(len, H), tiled(len, H), 0, H / 2, -wid / 2);
        addMesh(new THREE.PlaneGeometry(wid, H), tiled(wid, H), -len / 2, H / 2, 0, 0, Math.PI / 2);
      } else if (room === 'kitchen') {
        addMesh(new THREE.PlaneGeometry(len, H), plain, 0, H / 2, -wid / 2);
        addMesh(new THREE.PlaneGeometry(wid, H), plain, -len / 2, H / 2, 0, 0, Math.PI / 2);
        addMesh(new THREE.PlaneGeometry(len, 2.5), tiled(len, 2.5), 0, 3 + 1.25, -wid / 2 + 0.02);
        const cg = reg(new THREE.BoxGeometry(len, 2.9, 2));
        const cm = new THREE.Mesh(cg, plain); cm.position.set(0, 1.45, -wid / 2 + 1.05); scene.add(cm);
      } else {
        addMesh(new THREE.PlaneGeometry(len, H), plain, 0, H / 2, -wid / 2);
        addMesh(new THREE.PlaneGeometry(wid, H), plain, -len / 2, H / 2, 0, 0, Math.PI / 2);
      }
    }
    camRef.current.dist = Math.max(camRef.current.dist, extent * 1.3);
    const target = new THREE.Vector3(0, 2, room === 'staircase' ? -5 : 0);
    let raf = 0, dead = false;
    const render = () => {
      if (dead) return;
      const c = camRef.current;
      camera.position.set(target.x + c.dist * Math.sin(c.yaw) * Math.cos(c.pitch), target.y + c.dist * Math.sin(c.pitch), target.z + c.dist * Math.cos(c.yaw) * Math.cos(c.pitch));
      camera.lookAt(target);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    render();

    const el = renderer.domElement;
    let sx = 0, sy = 0, lx = 0, ly = 0, dragging = false, down = false;
    const pd = (e) => { down = true; dragging = false; sx = lx = e.clientX; sy = ly = e.clientY; };
    const pm = (e) => {
      if (!down) return;
      if (!dragging && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
      dragging = true;
      const c = camRef.current;
      c.yaw -= (e.clientX - lx) * 0.008;
      c.pitch = Math.min(1.4, Math.max(0.1, c.pitch + (e.clientY - ly) * 0.006));
      lx = e.clientX; ly = e.clientY;
    };
    const pu = () => { down = false; };
    const wh = (e) => { e.preventDefault(); const c = camRef.current; c.dist = Math.min(120, Math.max(6, c.dist + e.deltaY * 0.02)); };
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu); el.addEventListener('wheel', wh, { passive: false });
    return () => {
      dead = true; cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu); el.removeEventListener('wheel', wh);
      scene.traverse((o) => {
        if (o.geometry && o.geometry.dispose) o.geometry.dispose();
        const ms = arr(o.material).length ? o.material : (o.material ? [o.material] : []);
        arr(ms).forEach((m) => { if (m && m.map && m.map.dispose) m.map.dispose(); if (m && m.dispose) m.dispose(); });
      });
      arr(disposables).forEach((d) => { if (d && d.dispose) d.dispose(); });
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, [tab, tileImg, room, L, Wd, book, wmm, hmm]);
  function confirmTileForRoom() {
    const snap = snapshotItem(curItem, factory);
    hp.addSample(curItem, factory);
    const roomObj = { ...targetTmpl, lengthFt: Number(L) || targetTmpl.lengthFt, widthFt: Number(Wd) || targetTmpl.widthFt };
    hp.saveEntry({ room: roomObj, surface: lockSurface, wallScope: 'all', bookmatch: book, locked: true, item: snap });
    setLockedMsg(`Locked ${snap.design_code || snap.name} for ${targetTmpl.roomName} (${SURFACES[lockSurface]})!`);
    setTimeout(() => setLockedMsg(''), 4000);
  }

  const lab = { fontSize: 12, color: '#bbb', display: 'block', marginBottom: 4 };
  const num = { width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.92)', display: 'flex', justifyContent: 'center', overflowY: 'auto' }}>
      <div style={{ width: '100%', maxWidth: 760, background: '#161616', color: '#fff', minHeight: '100%', padding: 12, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div>
            <strong style={{ color: G, fontSize: 16 }}>Fit in Room / Wall</strong>
            <div style={{ fontSize: 12, color: '#aaa' }}>{(curItem && (curItem.design_code || curItem.name)) || ''} - {normSize(curItem)} mm</div>
          </div>
          <button onClick={onClose} style={{ padding: '8px 12px', fontSize: 13.5, background: 'none', color: '#fff', border: '1px solid #666', borderRadius: 8 }}>Close</button>
        </div>

        {arr(hp.samples).length > 0 && (
          <div style={{ marginBottom: 10, background: '#111', padding: '8px 10px', borderRadius: 10, border: '1px solid #333' }}>
            <div style={{ fontSize: 11.5, color: G, fontWeight: 700, marginBottom: 6 }}>My Shortlisted Samples ({arr(hp.samples).length}) - Tap to compare live:</div>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
              {arr(hp.samples).map((s, idx) => {
                const active = String(s.design_code || s.name) === String(curItem.design_code || curItem.name);
                return (
                  <button key={idx} type="button" onClick={() => setCurItem(s)} style={{ flex: '0 0 auto', padding: '6px 10px', borderRadius: 8, border: active ? `2px solid ${G}` : '1px solid #444', background: active ? '#2a2314' : '#1b1b1b', color: '#fff', fontSize: 11.5, fontWeight: 700 }}>
                    #{idx + 1} {s.design_code || s.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <button style={btn(tab === 'photo')} onClick={() => setTab('photo')}>My Photo (Wall/Floor)</button>
          <button style={btn(tab === 'room3d')} onClick={() => setTab('room3d')}>3D Room Preview</button>
          <button style={btn(book)} onClick={() => setBook(!book)}>Bookmatch: {book ? 'ON' : 'OFF'}</button>
        </div>

        {tab === 'photo' ? (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <label style={{ ...btn(false), display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', cursor: 'pointer' }}>
                Take Live Photo (Camera)
                <input type="file" accept="image/*" capture="environment" onChange={onFile} style={{ display: 'none' }} />
              </label>
              <label style={{ ...btn(false), display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', cursor: 'pointer' }}>
                Choose From Gallery
                <input type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
              </label>
            </div>
            <div style={{ fontSize: 12.5, marginBottom: 6, color: photo ? '#6fdc8c' : '#aaa', fontWeight: photo ? 700 : 400 }}>
              {photo ? 'Photo Ready - Drag 4 gold pins to corners' : 'Take or choose a photo of your wall or floor, then drag the 4 gold pins.'}
            </div>
            <div ref={wrapRef} style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: 10, border: '1px solid #333', touchAction: 'none' }}>
              <canvas ref={canvasRef} style={{ display: 'block', width: cw, height: ph }} />
              {arr(pins).map((p, i) => (
                <div
                  key={i}
                  onPointerDown={(e) => { dragPin.current = i; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} }}
                  onPointerMove={pinMove}
                  onPointerUp={() => { dragPin.current = -1; }}
                  onPointerCancel={() => { dragPin.current = -1; }}
                  style={{ position: 'absolute', left: p[0] * cw - 18, top: p[1] * ph - 18, width: 36, height: 36, borderRadius: 18, background: G, border: '3px solid #000', boxSizing: 'border-box', touchAction: 'none', cursor: 'grab', zIndex: 2 }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
              <div style={{ flex: 1 }}>
                <span style={lab}>Tiles across: {across}</span>
                <input type="range" min="1" max="20" value={across} onChange={(e) => setAcross(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div style={{ flex: 1 }}>
                <span style={lab}>Grout px: {grout}</span>
                <input type="range" min="0" max="12" value={grout} onChange={(e) => setGrout(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {ROOMS.map((r) => (
                <button key={r} onClick={() => setRoom(r)} style={{ ...btn(room === r), flex: '1 1 22%', textTransform: 'capitalize' }}>{r}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              <div style={{ flex: 1 }}><span style={lab}>Room Size: L (ft)</span><input style={num} inputMode="decimal" value={L} onChange={(e) => setL(e.target.value)} /></div>
              <div style={{ flex: 1 }}><span style={lab}>W (ft)</span><input style={num} inputMode="decimal" value={Wd} onChange={(e) => setWd(e.target.value)} /></div>
            </div>
            <div ref={glRef} style={{ width: '100%', height: 300, overflow: 'hidden', position: 'relative', zIndex: 1, borderRadius: 10, border: '1px solid #333' }} />
            <div style={{ marginTop: 8, fontSize: 13.5, color: '#ddd' }}>
              Area {Math.round(area * 10) / 10} sq.ft - about {boxes} boxes with 10% wastage ({info.sqft} sq.ft per box).
            </div>
          </div>
        )}

        <div style={{ marginTop: 12, padding: 10, background: '#111', borderRadius: 10, border: `1px solid ${G}` }}>
          <div style={{ fontSize: 12, color: G, fontWeight: 700, marginBottom: 6 }}>Lock / Confirm This Tile for Your House Plan:</div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <select value={lockRoomId} onChange={(e) => setLockRoomId(e.target.value)} style={{ flex: 1, padding: 9, borderRadius: 8, background: '#1c1c1c', color: '#fff', border: '1px solid #444', fontSize: 13 }}>
              {ROOM_TEMPLATES.map((t) => <option key={t.roomId} value={t.roomId}>{t.roomName}</option>)}
            </select>
            <select value={lockSurface} onChange={(e) => setLockSurface(e.target.value)} style={{ flex: 1, padding: 9, borderRadius: 8, background: '#1c1c1c', color: '#fff', border: '1px solid #444', fontSize: 13 }}>
              {validSurfaces.map((s) => <option key={s} value={s}>{SURFACES[s]}</option>)}
            </select>
          </div>
          {slipWarn ? <div style={{ fontSize: 12, color: '#fca5a5', marginBottom: 6 }}>Safety Note: Glossy tiles are slippery when wet (Matt/Anti-skid recommended for Bath Floor &amp; Parking).</div> : null}
          <button type="button" onClick={confirmTileForRoom} style={{ width: '100%', padding: 12, borderRadius: 8, border: 0, background: '#1f8f4a', color: '#fff', fontWeight: 800, fontSize: 14 }}>
            Lock / Confirm This Tile for {targetTmpl.roomName} ({SURFACES[lockSurface]})
          </button>
          {lockedMsg ? <div style={{ marginTop: 6, fontSize: 12.5, color: '#6fdc8c', fontWeight: 700 }}>{lockedMsg}</div> : null}
        </div>
      </div>
    </div>
  );
}
