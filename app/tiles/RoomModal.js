'use client';
import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { G, arr, imgOf, procDataUrl, tileMm, skuOf, normSize, boxesFor, priceInfo } from './itemUtils';
import { trackActivity } from './track';
import { useHousePlan, snapshotItem, shortlistKey, lookDataUrl, isSlippery, needsAntiSlip, SAFETY_NOTE, ROOM_TEMPLATES, SURFACES, allowedSurfaces, nextSlot, readPlan } from './housePlanStore';

const ROOMS = new Array('bathroom', 'kitchen', 'hall', 'staircase');
const btn = (on) => ({ flex: 1, padding: '12px 8px', minHeight: 44, fontSize: 14, fontWeight: 700, borderRadius: 8, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G });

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
  return (u, v) => { const w = g * u + h * v + 1; return new Array((a * u + b * v + x0) / w, (d * u + e * v + y0) / w); };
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
  const ex = (p) => new Array(cx + (p[0] - cx) * 1.04, cy + (p[1] - cy) * 1.04);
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
      const s = new Array(new Array(u0 * W, v0 * Hh), new Array(u1 * W, v0 * Hh), new Array(u1 * W, v1 * Hh), new Array(u0 * W, v1 * Hh));
      const d = new Array(H(u0, v0), H(u1, v0), H(u1, v1), H(u0, v1));
      drawTri(ctx, pat, s[0], s[1], s[2], d[0], d[1], d[2]);
      drawTri(ctx, pat, s[0], s[2], s[3], d[0], d[2], d[3]);
    }
  }
}
export default function RoomModal({ item: itemProp, product, factory, onClose, initialBookmatch }) {
  const hp = useHousePlan();
  const [origin] = useState(() => snapshotItem(itemProp || product, factory));
  const [item, setItem] = useState(origin);
  const [lockRoomId, setLockRoomId] = useState('hall');
  const [lockSurface, setLockSurface] = useState('floor');
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState('photo');
  const [photo, setPhoto] = useState('');
  const [photoImg, setPhotoImg] = useState(null);
  const [tileImg, setTileImg] = useState(null);
  const [across, setAcross] = useState(6);
  const [grout, setGrout] = useState(3);
  const [book, setBook] = useState(!!initialBookmatch);
  const [pins, setPins] = useState(new Array(new Array(0.15, 0.55), new Array(0.85, 0.55), new Array(0.98, 0.95), new Array(0.02, 0.95)));
  const [room, setRoom] = useState('hall');
  const [L, setL] = useState(15);
  const [Wd, setWd] = useState(12);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const glRef = useRef(null);
  const camRef = useRef({ yaw: 0.6, pitch: 0.45, dist: 24 });
  const dragPin = useRef(-1);
  const [cw, setCw] = useState(320);

  const [wmm, hmm] = tileMm(item);
  const ar = hmm / wmm;
  const info = { inr: item.price_inr, usd: item.price_usd, sqft: item.sqft_per_box || 16 };
  const area = (Number(L) || 0) * (Number(Wd) || 0);
  const boxes = boxesFor(area, info.sqft, 10);

  useEffect(() => {
    let dead = false;
    const fb = lookDataUrl(item) || procDataUrl(item, 512, 512);
    loadImg(item.texture_url || imgOf(item), fb).then((im) => { if (!dead) setTileImg(im); });
    return () => { dead = true; };
  }, new Array(item));

  useEffect(() => { trackActivity(factory, item, 'room_test', { roomType: room, area, boxes }); }, new Array(room));
  useEffect(() => { if (book) trackActivity(factory, item, 'bookmatch'); }, new Array(book));

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const set = () => setCw(Math.max(240, Math.min(720, el.clientWidth)));
    set();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(set); ro.observe(el); }
    return () => { if (ro) ro.disconnect(); };
  }, new Array(tab));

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
      warp(ctx, pat, arr(pins).map((p) => new Array(p[0] * cw, p[1] * ph)));
      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.strokeStyle = G; ctx.lineWidth = 2; ctx.setLineDash(new Array(6, 4));
    ctx.beginPath();
    arr(pins).forEach((p, i) => { if (i === 0) ctx.moveTo(p[0] * cw, p[1] * ph); else ctx.lineTo(p[0] * cw, p[1] * ph); });
    ctx.closePath(); ctx.stroke(); ctx.setLineDash(new Array());
  }, new Array(tab, photoImg, tileImg, across, grout, book, pins, cw, ph, ar));

  function pinMove(e) {
    const i = dragPin.current;
    if (i < 0) return;
    const r = canvasRef.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setPins((old) => arr(old).map((p, k) => (k === i ? new Array(x, y) : p)));
  }
  useEffect(() => {
    if (tab !== 'room3d' || !tileImg) return undefined;
    const host = glRef.current;
    if (!host) return undefined;
    const disposables = new Array();
    const reg = (o) => { disposables.push(o); return o; };
    const width = host.clientWidth || 320, height = 320;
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
        const mats = new Array(plain, plain, tiled(sw, tread), plain, tiled(sw, riser), plain);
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
        const ms = arr(o.material).length ? o.material : (o.material ? new Array(o.material) : new Array());
        arr(ms).forEach((m) => { if (m && m.map && m.map.dispose) m.map.dispose(); if (m && m.dispose) m.dispose(); });
      });
      arr(disposables).forEach((d) => { if (d && d.dispose) d.dispose(); });
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, new Array(tab, tileImg, room, L, Wd, book, wmm, hmm));
  const strip = (() => {
    const seen = {}; const out = new Array();
    new Array(origin).concat(arr(hp.shortlist)).forEach((sm) => {
      const k = String(sm.id) + '|' + sm.design_code;
      if (!seen[k]) { seen[k] = true; out.push(sm); }
    });
    return out.slice(0, 21);
  })();

  const slotRooms = (() => {
    const have = {}; const out = new Array();
    arr(hp.rooms).forEach((r) => { have[r.roomId] = true; out.push(r); });
    arr(ROOM_TEMPLATES).forEach((t) => { if (!have[t.roomId]) out.push(t); });
    return out;
  })();
  const roomDef = slotRooms.find((r) => r.roomId === lockRoomId) || ROOM_TEMPLATES[0];
  const allowedHere = allowedSurfaces(roomDef);
  const existing = arr(hp.entries).find((e) => e.roomId === roomDef.roomId && e.surface === lockSurface) || null;
  const isLocked = !!(existing && existing.status === 'confirmed' && existing.item && existing.item.design_code === item.design_code && String(existing.item.id) === String(item.id));
  const warn = isSlippery(item) && (needsAntiSlip(roomDef.roomCategory, lockSurface) || (tab === 'room3d' && room === 'bathroom'));

  useEffect(() => {
    const a = allowedSurfaces(roomDef);
    if (a.indexOf(lockSurface) < 0) setLockSurface(roomDef.defaultSurface || a[0]);
  }, new Array(lockRoomId));

  function lockTile() {
    const entry = hp.saveEntry({ room: roomDef, surface: lockSurface, wallScope: 'all', bookmatch: book, item, status: 'confirmed' });
    trackActivity(factory, item, 'lock_tile', { boxes: entry.boxes, roomType: roomDef.roomCategory, area: entry.areaSqft });
    const p = readPlan();
    const nxt = nextSlot(p.rooms, p.entries, { roomId: entry.roomId, surface: entry.surface });
    if (nxt) {
      setLockRoomId(nxt.roomId); setLockSurface(nxt.surface);
      setToast('Locked for ' + entry.roomName + ' - ' + SURFACES[entry.surface] + '. Now choose a tile for ' + nxt.roomName + ' - ' + SURFACES[nxt.surface] + '.');
    } else {
      setToast('Locked for ' + entry.roomName + ' - ' + SURFACES[entry.surface] + '. All rooms in your plan are confirmed. Open My 3D House to see everything.');
    }
  }

  const lab = { fontSize: 12, color: '#bbb', display: 'block', marginBottom: 4 };
  const num = { width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 75, background: 'rgba(0,0,0,0.88)', display: 'flex', justifyContent: 'center', overflowY: 'auto' }}>
      <div style={{ width: '100%', maxWidth: 760, background: '#161616', color: '#fff', minHeight: '100%', padding: 14, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <strong style={{ color: G, fontSize: 17 }}>Fit in Room / Wall</strong>
            <div style={{ fontSize: 12, color: '#aaa' }}>{(item && (item.design_code || item.name)) || ''} - {normSize(item)} mm</div>
          </div>
          <button onClick={onClose} style={{ padding: '10px 14px', fontSize: 14, background: 'none', color: '#fff', border: '1px solid #666', borderRadius: 8 }}>Close</button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <button style={btn(tab === 'photo')} onClick={() => setTab('photo')}>My Photo (Wall/Floor)</button>
          <button style={btn(tab === 'room3d')} onClick={() => setTab('room3d')}>3D Room Preview</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <button style={btn(book)} onClick={() => setBook(!book)}>Bookmatch View: {book ? 'ON' : 'OFF'}</button>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: G, fontWeight: 700, marginBottom: 6 }}>My Shortlisted Samples ({strip.length})</div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '8px 0 6px', WebkitOverflowScrolling: 'touch' }}>
            {arr(strip).map((sm, i) => {
              const on = String(sm.id) === String(item.id) && sm.design_code === item.design_code;
              const inList = arr(hp.shortlist).some((x) => shortlistKey(x) === shortlistKey(sm));
              return (
                <div key={String(sm.id) + sm.design_code + i} style={{ position: 'relative', flex: '0 0 auto', width: 64 }}>
                  <button onClick={() => { setItem(sm); setToast(''); trackActivity(factory, sm, 'room_test', { roomType: room }); }} style={{ width: '100%', padding: 0, background: 'none', border: 'none', color: '#ddd', textAlign: 'center' }}>
                    <div style={{ width: 60, height: 60, margin: '0 auto', borderRadius: 8, border: on ? '3px solid ' + G : '1px solid #444', boxSizing: 'border-box', backgroundColor: '#222', backgroundImage: sm.texture_url ? 'url(' + sm.texture_url + ')' : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    <div style={{ fontSize: 10, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{(i + 1) + '. ' + (sm.design_code || sm.name)}</div>
                  </button>
                  {inList ? (
                    <button
                      aria-label="Remove sample"
                      onClick={() => { hp.removeFromShortlist(sm); if (on) setItem(origin); setToast('Removed ' + (sm.design_code || sm.name) + ' from your samples.'); }}
                      style={{ position: 'absolute', top: -6, right: -2, width: 22, height: 22, borderRadius: 11, border: '1px solid #000', background: '#e5e7eb', color: '#000', fontSize: 14, lineHeight: '18px', fontWeight: 700, padding: 0, cursor: 'pointer' }}
                    >&times;</button>
                  ) : null}
                </div>
              );
            })}
          </div>
          {strip.length < 2 ? <div style={{ fontSize: 11, color: '#888' }}>Tap + Shortlist Sample in the showroom to add more tiles here and compare them on your wall or floor.</div> : null}
        </div>

        {warn ? <div style={{ padding: 10, marginBottom: 10, background: '#3a2a08', border: '1px solid #e0a030', borderRadius: 8, color: '#ffd98a', fontSize: 13 }}>{SAFETY_NOTE}</div> : null}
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
            <div style={{ fontSize: 13, marginBottom: 8, color: photo ? '#6fdc8c' : '#aaa', fontWeight: photo ? 700 : 400 }}>
              {photo ? 'Photo Ready' : 'Take or choose a photo of your wall or floor, then drag the 4 gold pins to its corners.'}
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
            <div style={{ display: 'flex', gap: 14, marginTop: 12 }}>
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
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {ROOMS.map((r) => (
                <button key={r} onClick={() => setRoom(r)} style={{ ...btn(room === r), flex: '1 1 22%', textTransform: 'capitalize' }}>{r}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <div style={{ flex: 1 }}><span style={lab}>Room Size: L (ft)</span><input style={num} inputMode="decimal" value={L} onChange={(e) => setL(e.target.value)} /></div>
              <div style={{ flex: 1 }}><span style={lab}>W (ft)</span><input style={num} inputMode="decimal" value={Wd} onChange={(e) => setWd(e.target.value)} /></div>
            </div>
            <div ref={glRef} style={{ width: '100%', height: 320, overflow: 'hidden', position: 'relative', zIndex: 1, borderRadius: 10, border: '1px solid #333' }} />
            <div style={{ marginTop: 10, fontSize: 14, color: '#ddd' }}>
              Area {Math.round(area * 10) / 10} sq.ft - about {boxes} boxes with 10% wastage ({info.sqft} sq.ft per box).
              {room === 'staircase' ? ' Only the steps and risers carry the tile; wall and floor stay plain.' : ''}
            </div>
          </div>
        )}

        <div style={{ position: 'sticky', bottom: 0, zIndex: 5, background: '#161616', borderTop: '1px solid #333', padding: '10px 0 calc(10px + env(safe-area-inset-bottom, 0px))', marginTop: 14 }}>
          {toast ? <div style={{ fontSize: 13, color: '#9fe0ae', marginBottom: 8 }}>{toast}</div> : null}
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <select value={lockRoomId} onChange={(e) => { setLockRoomId(e.target.value); setToast(''); }} style={{ flex: 1, minWidth: 0, padding: 10, fontSize: 14, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' }}>
              {arr(slotRooms).map((r) => <option key={r.roomId} value={r.roomId}>{r.roomName}</option>)}
            </select>
            <select value={lockSurface} onChange={(e) => { setLockSurface(e.target.value); setToast(''); }} style={{ flex: 1, minWidth: 0, padding: 10, fontSize: 14, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' }}>
              {arr(allowedHere).map((sf) => <option key={sf} value={sf}>{SURFACES[sf]}</option>)}
            </select>
          </div>
          {isLocked ? <div style={{ fontSize: 12, color: '#6fdc8c', fontWeight: 700, marginBottom: 6 }}>Locked / Confirmed for this surface</div> : null}
          <button onClick={lockTile} style={{ width: '100%', minHeight: 50, padding: 12, fontSize: 15, fontWeight: 700, background: '#25D366', color: '#000', border: 'none', borderRadius: 10 }}>
            Lock / Confirm This Tile for {roomDef.roomName} - {SURFACES[lockSurface]}
          </button>
        </div>
      </div>
    </div>
  );
}
