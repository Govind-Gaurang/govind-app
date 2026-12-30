'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { C } from '../../../lib/tiles/theme';
import { SIZES, shortSize, mmKeyOf } from '../../../lib/tiles/specs';

const inp = { width: '100%', padding: 10, minHeight: 42, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4, background: '#fff' };
const btn = { width: '100%', padding: 13, minHeight: 44, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box', textDecoration: 'none' };
const card = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid ' + C.line, marginBottom: 10 };
const miniLb = { fontSize: 10.5, color: C.sub, display: 'block', fontWeight: 700 };

export function matchSizeLabel(p) {
  const list = Array.isArray(SIZES) ? SIZES : [];
  if (p.size_label && list.indexOf(p.size_label) >= 0) return p.size_label;
  const code = String(p.size_code || '').trim();
  const byShort = list.find((s) => shortSize(s) === code);
  return byShort || p.size_label || code || list[0] || '';
}

const STUDIO_ROOMS = [['bathroom', 'Bathroom'], ['hall', 'Living Hall'], ['elevation', 'Elevation Wall']];
const STUDIO_LIGHTS = {
  daylight: { label: 'Daylight', bg: 0xcfd8e0, amb: 0.95, dir: 0.9, color: 0xffffff },
  warm: { label: 'Warm 3000K', bg: 0xe8d8c2, amb: 0.8, dir: 0.85, color: 0xffd9a8 },
};

function tileFt(sizeLabel) {
  const k = mmKeyOf(sizeLabel);
  const p = k ? k.split('x').map(Number) :[];
  return [(p[0] || 600) / 304.8, (p[1] || 1200) / 304.8];
}

function productImage(p) {
  const m = p && Array.isArray(p.tile_media) ? p.tile_media : [];
  for (let i = 0; i < m.length; i++) {
    const u = m[i] && (m[i].image_url || m[i].url);
    if (u) return u;
  }
  return '';
}
export default function DesignStudio({ products, factoryName }) {
  const list = (Array.isArray(products) ? products : []).filter((p) => productImage(p));
  const [srcKind, setSrcKind] = useState('catalog');
  const [prodId, setProdId] = useState('');
  const [upload, setUpload] = useState(null);
  const [sizeLabel, setSizeLabel] = useState(SIZES.find((s) => /600x1200/.test(s)) || SIZES[0]);
  const [room, setRoom] = useState('bathroom');
  const [lightKey, setLightKey] = useState('daylight');
  const [book, setBook] = useState(true);
  const [img, setImg] = useState(null);
  const [err, setErr] = useState('');
  const [hostEl, setHostEl] = useState(null);
  const [ver, setVer] = useState(0);
  const slabRef = useRef(null);
  const S3 = useRef({});
  const uploadRef = useRef(null);

  const prod = list.find((p) => String(p.id) === String(prodId)) || null;
  const designName = srcKind === 'catalog' ? (prod ? (prod.design_code || prod.name || '') : '') : (upload ? upload.name : '');

  useEffect(() => { if (!prodId && list.length) setProdId(String(list[0].id)); }, [list.length]);
  useEffect(() => { if (srcKind === 'catalog' && prod) setSizeLabel(matchSizeLabel(prod)); }, [prodId, srcKind]);
  useEffect(() => () => { if (uploadRef.current) URL.revokeObjectURL(uploadRef.current); }, []);

  function onFile(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
    const url = URL.createObjectURL(f);
    uploadRef.current = url;
    setUpload({ url, name: f.name.replace(/\.[^.]+$/, '') });
    setSrcKind('upload');
  }

  useEffect(() => {
    let dead = false;
    setErr('');
    const url = srcKind === 'catalog' ? (prod ? productImage(prod) : '') : (upload ? upload.url : '');
    if (!url) { setImg(null); return undefined; }
    const im = new Image();
    if (srcKind === 'catalog') im.crossOrigin = 'anonymous';
    im.onload = () => { if (!dead) setImg(im); };
    im.onerror = () => { if (!dead) { setImg(null); setErr('Could not load this tile image. Try uploading the tile file from your phone or PC.'); } };
    im.src = url;
    return () => { dead = true; };
  }, [srcKind, prodId, upload]);

  useEffect(() => {
    const c = slabRef.current;
    if (!c) return;
    const x = c.getContext('2d');
    if (!img) { c.width = 320; c.height = 160; x.fillStyle = '#e5e7eb'; x.fillRect(0, 0, 320, 160); x.fillStyle = '#64748b'; x.font = '14px sans-serif'; x.fillText('Choose or upload a tile', 80, 84); return; }
    const t = tileFt(sizeLabel);
    let pw = 280, ph = (pw * t[1]) / t[0];
    if (ph * 2 > 640) { ph = 320; pw = (ph * t[0]) / t[1]; }
    c.width = Math.round(pw * 2); c.height = Math.round(ph * 2);
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 2; k++) {
        const fx = book && k === 1, fy = book && r === 1;
        x.save();
        x.translate(k * pw + (fx ? pw : 0), r * ph + (fy ? ph : 0));
        x.scale(fx ? -1 : 1, fy ? -1 : 1);
        x.drawImage(img, 0, 0, pw, ph);
        x.restore();
      }
    }
    x.strokeStyle = 'rgba(255,255,255,0.9)';
    x.lineWidth = 3;
    x.beginPath(); x.moveTo(pw, 0); x.lineTo(pw, ph * 2); x.moveTo(0, ph); x.lineTo(pw * 2, ph); x.stroke();
  }, [img, sizeLabel, book]);
  useEffect(() => {
    const host = hostEl;
    if (!host) return undefined;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { setErr('3D preview is not supported on this device.'); return undefined; }
    const st = S3.current;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const el = renderer.domElement;
    el.style.display = 'block'; el.style.width = '100%'; el.style.height = '100%'; el.style.touchAction = 'none';
    host.appendChild(el);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(10, 20, 14);
    const group = new THREE.Group();
    scene.add(amb, dir, group);
    st.renderer = renderer; st.scene = scene; st.camera = camera; st.group = group; st.amb = amb; st.dir = dir; st.host = host;
    st.cur = { tx: 0, ty: 3.8, tz: 0, yaw: 0, pitch: 0.3, dist: 12 };

    const size = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (w < 2 || h < 2) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    size();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(size); ro.observe(host); }

    let drag = false, lx = 0, ly = 0;
    const pd = (e) => { drag = true; lx = e.clientX; ly = e.clientY; };
    const pm = (e) => {
      if (!drag) return;
      const c = st.cur;
      c.yaw -= (e.clientX - lx) * 0.006;
      c.pitch = Math.max(0.05, Math.min(1.3, c.pitch + (e.clientY - ly) * 0.005));
      lx = e.clientX; ly = e.clientY;
    };
    const pu = () => { drag = false; };
    const wh = (e) => { e.preventDefault(); st.cur.dist = Math.max(4, Math.min(60, st.cur.dist + e.deltaY * 0.03)); };
    el.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    el.addEventListener('wheel', wh, { passive: false });

    let raf = 0, dead = false;
    const loop = () => {
      if (dead) return;
      raf = requestAnimationFrame(loop);
      if (host.clientWidth < 2) return;
      const c = st.cur;
      camera.position.set(c.tx + c.dist * Math.sin(c.yaw) * Math.cos(c.pitch), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * Math.cos(c.yaw) * Math.cos(c.pitch));
      camera.lookAt(c.tx, c.ty, c.tz);
      renderer.render(scene, camera);
    };
    loop();
    setVer((n) => n + 1);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      el.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      el.removeEventListener('wheel', wh);
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      if (el.parentNode) el.parentNode.removeChild(el);
      st.renderer = null; st.scene = null; st.group = null;
    };
  }, [hostEl]);
  useEffect(() => {
    const st = S3.current;
    if (!st.group) return undefined;
    const disp = [];
    const reg = (o) => { disp.push(o); return o; };
    const t = tileFt(sizeLabel);
    const L = STUDIO_LIGHTS[lightKey] || STUDIO_LIGHTS.daylight;
    st.scene.background = new THREE.Color(L.bg);
    st.amb.intensity = L.amb; st.amb.color.set(L.color);
    st.dir.intensity = L.dir; st.dir.color.set(L.color);

    const tileMat = (wFt, hFt) => {
      const m = reg(new THREE.MeshStandardMaterial({ color: img ? 0xffffff : 0xbbbbbb, roughness: 0.35, metalness: 0.05 }));
      if (img) {
        const tx = reg(new THREE.Texture(img));
        tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
        tx.wrapS = tx.wrapT = book ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
        tx.repeat.set(Math.max(0.1, wFt / t[0]), Math.max(0.1, hFt / t[1]));
        tx.needsUpdate = true;
        m.map = tx;
      }
      return m;
    };
    const solid = (hex, rough) => reg(new THREE.MeshStandardMaterial({ color: hex, roughness: rough || 0.8 }));
    const add = (geo, mat, x, y, z, rx, ry) => {
      reg(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      st.group.add(m);
      return m;
    };
    const wallC = solid(0xece7dc, 0.9), white = solid(0xf8fafc, 0.25), dark = solid(0x20242a, 0.5), glass = solid(0xbcd7e8, 0.1);
    const c = st.cur;
    c.yaw = 0;

    if (room === 'bathroom') {
      const w = 8, d = 7, h = 9;
      add(new THREE.PlaneGeometry(w, d), tileMat(w, d), 0, 0, 0, -Math.PI / 2);
      add(new THREE.PlaneGeometry(w, h), tileMat(w, h), 0, h / 2, -d / 2);
      add(new THREE.PlaneGeometry(d, h), tileMat(d, h), -w / 2, h / 2, 0, 0, Math.PI / 2);
      add(new THREE.PlaneGeometry(d, h), tileMat(d, h), w / 2, h / 2, 0, 0, -Math.PI / 2);
      add(new THREE.BoxGeometry(1.4, 1.5, 2.1), white, -2.2, 0.75, -2.3);
      add(new THREE.BoxGeometry(1.4, 1.3, 0.6), white, -2.2, 2.0, -3.1);
      add(new THREE.BoxGeometry(2, 0.6, 1.3), white, 2.2, 2.9, -2.8);
      add(new THREE.PlaneGeometry(2, 2.6), glass, 2.2, 5.2, -3.45);
      c.tx = 0; c.ty = 3.6; c.tz = -0.5; c.dist = 11.5; c.pitch = 0.35;
    } else if (room === 'hall') {
      const w = 16, d = 13, h = 10;
      add(new THREE.PlaneGeometry(w, d), tileMat(w, d), 0, 0, 0, -Math.PI / 2);
      add(new THREE.PlaneGeometry(w, h), wallC, 0, h / 2, -d / 2);
      add(new THREE.PlaneGeometry(9, 7.5), tileMat(9, 7.5), 0, 4.6, -d / 2 + 0.03);
      add(new THREE.PlaneGeometry(d, h), wallC, -w / 2, h / 2, 0, 0, Math.PI / 2);
      add(new THREE.PlaneGeometry(d, h), wallC, w / 2, h / 2, 0, 0, -Math.PI / 2);
      add(new THREE.BoxGeometry(7, 1.4, 2.6), solid(0x475569, 0.8), 0, 0.7, 2.6);
      add(new THREE.BoxGeometry(5.5, 1, 1.2), solid(0x6b5a48, 0.7), 0, 0.5, -d / 2 + 0.8);
      add(new THREE.BoxGeometry(4.2, 2.4, 0.2), dark, 0, 3.6, -d / 2 + 0.2);
      c.tx = 0; c.ty = 3.4; c.tz = -1; c.dist = 17; c.pitch = 0.3;
    } else {
      add(new THREE.PlaneGeometry(70, 50), solid(0x4b5563, 0.95), 0, -0.02, 6, -Math.PI / 2);
      add(new THREE.BoxGeometry(30, 12, 1), [wallC, wallC, wallC, wallC, tileMat(30, 12), wallC], 0, 6, 0);
      add(new THREE.BoxGeometry(31.2, 0.6, 1.8), dark, 0, 12.3, 0.2);
      add(new THREE.BoxGeometry(30.6, 0.7, 1.4), dark, 0, 0.35, 0.2);
      add(new THREE.PlaneGeometry(4, 8), solid(0x1a1410, 0.6), 0, 4, 0.52);
      add(new THREE.PlaneGeometry(4, 5), glass, -9, 6.5, 0.52);
      add(new THREE.PlaneGeometry(4, 5), glass, 9, 6.5, 0.52);
      c.tx = 0; c.ty = 6; c.tz = 0; c.dist = 30; c.pitch = 0.12;
    }

    return () => {
      while (st.group && st.group.children.length) st.group.remove(st.group.children[0]);
      disp.forEach((o) => { if (o && o.dispose) o.dispose(); });
    };
  }, [img, room, lightKey, book, sizeLabel, ver]);

  function save(url, name) {
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  function downloadHD() {
    const st = S3.current;
    if (!st.renderer) return;
    const renderer = st.renderer, camera = st.camera, host = st.host;
    const pr = renderer.getPixelRatio();
    const w0 = host.clientWidth, h0 = host.clientHeight;
    try {
      renderer.setPixelRatio(1);
      renderer.setSize(1920, 1080, false);
      camera.aspect = 1920 / 1080;
      camera.updateProjectionMatrix();
      renderer.render(st.scene, camera);
      const out = document.createElement('canvas');
      out.width = 1920; out.height = 1080;
      const x = out.getContext('2d');
      x.drawImage(renderer.domElement, 0, 0, 1920, 1080);
      x.fillStyle = 'rgba(0,0,0,0.6)';
      x.fillRect(0, 1080 - 70, 1920, 70);
      x.fillStyle = '#ffffff';
      x.font = 'bold 30px sans-serif';
      const roomName = (STUDIO_ROOMS.find((r) => r[0] === room) || ['', ''])[1];
      x.fillText((factoryName || 'Morbi Tiles') + '  |  ' + (designName || 'Tile') + '  |  ' + roomName + '  |  ' + shortSize(sizeLabel), 28, 1080 - 26);
      save(out.toDataURL('image/png'), 'mockup-' + (designName || 'tile').replace(/[^A-Za-z0-9_-]+/g, '-') + '-' + room + '.png');
      setErr('');
    } catch (e) {
      setErr('The browser blocked the export because of image security. Upload the tile file directly from your phone or PC and try again.');
    } finally {
      renderer.setPixelRatio(pr);
      renderer.setSize(w0, h0, false);
      camera.aspect = w0 / Math.max(1, h0);
      camera.updateProjectionMatrix();
    }
  }

  function downloadSlab() {
    const c = slabRef.current;
    if (!c || !img) return;
    try {
      save(c.toDataURL('image/png'), 'bookmatch-slab-' + (designName || 'tile').replace(/[^A-Za-z0-9_-]+/g, '-') + '.png');
      setErr('');
    } catch (e) {
      setErr('The browser blocked the export because of image security. Upload the tile file directly and try again.');
    }
  }

  const chipS = (on) => ({ padding: '8px 12px', minHeight: 38, borderRadius: 18, border: '1.5px solid ' + (on ? C.red : '#CBD5E1'), background: on ? C.red : '#fff', color: on ? '#fff' : C.ink, fontSize: 12.5, fontWeight: 800, cursor: 'pointer' });

  return (
    <div>
      <div style={card}>
        <div style={{ fontWeight: 900, fontSize: 14.5, marginBottom: 2 }}>3D Design Studio</div>
        <p style={{ margin: '0 0 8px', fontSize: 11.5, color: C.sub }}>Pick a tile from your catalog or upload a raw JPG/PNG. See a 4-tile bookmatch slab and a 3D room mockup, then download an HD image for your customers.</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          <button type="button" style={chipS(srcKind === 'catalog')} onClick={() => setSrcKind('catalog')}>My Catalog Tile</button>
          <button type="button" style={chipS(srcKind === 'upload')} onClick={() => setSrcKind('upload')}>Upload Tile Photo</button>
        </div>
        {srcKind === 'catalog' ? (
          list.length === 0 ? <p style={{ margin: 0, fontSize: 12.5, color: C.sub }}>No catalog tile with a photo yet. Use the PDF Importer or upload a photo.</p> : (
            <select style={inp} value={prodId} onChange={(e) => setProdId(e.target.value)}>
              {list.map((p) => <option key={p.id} value={String(p.id)}>{(p.design_code || p.name || 'Tile') + ' - ' + shortSize(matchSizeLabel(p)) + ' - ' + (p.finish || '')}</option>)}
            </select>
          )
        ) : (
          <div>
            <input type="file" accept="image/png,image/jpeg" onChange={onFile} style={{ fontSize: 13 }} />
            {upload ? <div style={{ fontSize: 12, color: C.sub, marginTop: 4 }}>Loaded: {upload.name}</div> : null}
          </div>
        )}
        <div style={{ marginTop: 8 }}>
          <span style={miniLb}>Tile size (sets the real tile scale in the mockup)</span>
          <select style={inp} value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)}>
            {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {STUDIO_ROOMS.map((r) => <button key={r[0]} type="button" style={chipS(room === r[0])} onClick={() => setRoom(r[0])}>{r[1]}</button>)}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
          {Object.keys(STUDIO_LIGHTS).map((k) => <button key={k} type="button" style={chipS(lightKey === k)} onClick={() => setLightKey(k)}>{STUDIO_LIGHTS[k].label}</button>)}
          <label style={{ fontSize: 12.5, fontWeight: 800, marginLeft: 6 }}>
            <input type="checkbox" checked={book} onChange={(e) => setBook(e.target.checked)} /> Bookmatch mirror
          </label>
        </div>
        {err ? <p style={{ margin: '8px 0 0', fontSize: 12.5, fontWeight: 700, color: C.red }}>{err}</p> : null}
      </div>

      <div style={card}>
        <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>4-Tile Bookmatch Slab Preview</div>
        <canvas ref={slabRef} style={{ width: '100%', borderRadius: 8, background: '#e5e7eb', display: 'block' }} />
        <button type="button" onClick={downloadSlab} disabled={!img} style={{ ...btn, marginTop: 8, padding: 10, background: img ? C.ink : '#94a3b8', color: '#FACC15' }}>Download Slab Preview</button>
      </div>

      <div style={card}>
        <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>3D Room Mockup (drag to rotate)</div>
        <div ref={setHostEl} style={{ width: '100%', height: 320, borderRadius: 8, overflow: 'hidden', background: '#cfd8e0' }} />
        <button type="button" onClick={downloadHD} disabled={!img} style={{ ...btn, marginTop: 8, background: img ? C.red : '#94a3b8' }}>Download HD Mockup Image</button>
      </div>
    </div>
  );
}
