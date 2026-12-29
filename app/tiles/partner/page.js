'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { SIZES, FINISHES, SHADES, shortSize, packingFor, mmKeyOf } from '../../../lib/tiles/specs';
import { jitsiUrl } from '../LiveVideoHelpModal';
import PdfImporter from './PdfImporter';

const CLUSTERS = new Array(
  { id: 'NH_8A', label: '8A National Highway, Morbi' },
  { id: 'JETPAR_ROAD', label: 'Jetpar Road, Morbi' },
  { id: 'LAKHDHIRPUR_ROAD', label: 'Lakhdhirpur Road, Morbi' },
  { id: 'RAFALESHWAR', label: 'Rafaleshwar, Morbi' },
  { id: 'THANGADH', label: 'Thangadh Sanitaryware Hub' },
  { id: 'OTHER', label: 'Other city (outside Morbi)' }
);

const CATEGORIES = new Array(
  { id: 'BOTH', label: 'Tiles + Sanitaryware' },
  { id: 'TILES', label: 'Tiles Only' },
  { id: 'SANITARYWARE', label: 'Sanitaryware Only' },
  { id: 'CIVIL', label: 'Civil and Building Materials (Cement, Steel, Sand, Bricks, Aggregate)' },
  { id: 'COLOUR', label: 'Colour and Paint Store (Asian Paints, Berger, Putty, Primer)' },
  { id: 'FURNITURE', label: 'Furniture, Doors, Windows and Plywood' }
);

const KIND_OPTIONS = new Array(
  { id: 'FACTORY', label: 'Manufacturing Factory' },
  { id: 'SHOWROOM', label: 'Display Showroom' },
  { id: 'SHOP', label: 'Retail Shop / Dealer' }
);

const TABS = new Array(
  new Array('pdf', 'PDF Importer'),
  new Array('catalog', 'Catalog & Rates'),
  new Array('leads', 'Dealer Leads & Live Video'),
  new Array('orders', 'Direct Orders'),
  new Array('studio', '3D Design Studio')
);

const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 13.5, boxSizing: 'border-box', marginTop: 4 };
const btn = { width: '100%', padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer' };
const mini = { padding: 6, marginTop: 1, width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 };
const miniLb = { fontSize: 10, color: C.sub, display: 'block' };

function listOf(x) { return Array.isArray(x) ? x : new Array(); }
function isTileCategory(c) { return !c || c === 'BOTH' || c === 'TILES' || c === 'SANITARYWARE'; }

function shrinkImage(file) {
  return new Promise((resolve) => {
    if (!file || !/^image\//.test(file.type)) { resolve(file); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      try {
        const sc = Math.min(1, 1400 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * sc);
        cv.height = Math.round(im.height * sc);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        cv.toBlob((b) => { URL.revokeObjectURL(url); resolve(b || file); }, 'image/jpeg', 0.82);
      } catch (e) { URL.revokeObjectURL(url); resolve(file); }
    };
    im.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    im.src = url;
  });
}

async function uploadDoc(phone, kindName, file) {
  const blob = await shrinkImage(file);
  if (blob && blob.size > 4 * 1024 * 1024) throw new Error('File is too large. Maximum size is 4 MB.');
  const fd = new FormData();
  fd.append('phone', phone);
  fd.append('kind', kindName);
  fd.append('file', blob, (file && file.name) || (kindName + '.jpg'));
  const r = await fetch('/api/tiles/partner/factory', { method: 'POST', body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Upload failed.');
  return d.factory;
}
function captureGps(onDone, onMsg) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) { onMsg('Location is not available on this device.'); return; }
  onMsg('Getting location...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onDone(Number(pos.coords.latitude).toFixed(6), Number(pos.coords.longitude).toFixed(6));
      onMsg('Location captured (accuracy about ' + Math.round(pos.coords.accuracy || 0) + ' m).');
    },
    () => onMsg('Location permission was denied.'),
    { enableHighAccuracy: true, timeout: 12000 }
  );
}

function VerifyBadge({ factory }) {
  const s = String((factory && factory.verify_status) || 'PENDING').toUpperCase();
  const map = { VERIFIED: new Array('#dcfce7', '#16a34a', '#166534'), PENDING: new Array('#fef3c7', '#d97706', '#92400e'), REJECTED: new Array('#fee2e2', '#dc2626', '#991b1b') };
  const m = map[s] || map.PENDING;
  return (
    <div style={{ padding: 10, marginBottom: 10, borderRadius: 12, background: m[0], border: '1.5px solid ' + m[1], color: m[2], fontSize: 12.5, fontWeight: 700 }}>
      <span style={{ fontWeight: 900 }}>{s}</span>
      {s === 'VERIFIED' ? (factory.is_live ? ' - Your shop is live for customers.' : ' - Verified, but currently offline.') : null}
      {s === 'PENDING' ? ' - Govind team is checking your GST, phone and shop photo.' : null}
      {s === 'REJECTED' ? ' - Reason: ' + (factory.reject_reason || 'Not specified') + '. Update your details and save to resubmit.' : null}
    </div>
  );
}

function ProfileCard({ factory, onFactory }) {
  const [open, setOpen] = useState(false);
  const [pf, setPf] = useState({ business_name: '', kind: 'FACTORY', category_focus: 'BOTH', cluster: 'NH_8A', address: '', gstin: '', lat: '', lon: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [gstFile, setGstFile] = useState(null);
  const [gpsMsg, setGpsMsg] = useState('');
  const [note, setNote] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPf({
      business_name: factory.business_name || '',
      kind: factory.kind || 'FACTORY',
      category_focus: factory.category_focus || 'BOTH',
      cluster: factory.cluster || 'NH_8A',
      address: factory.address || '',
      gstin: factory.gstin || '',
      lat: factory.lat !== null && factory.lat !== undefined ? String(factory.lat) : '',
      lon: factory.lon !== null && factory.lon !== undefined ? String(factory.lon) : '',
    });
  }, [factory.id]);

  const setF = (k, v) => setPf((p) => ({ ...p, [k]: v }));
  const phone = String(factory.owner_phone || '').replace(/\D/g, '').slice(-10);

  async function save() {
    setBusy(true);
    setNote('');
    try {
      const r = await fetch('/api/tiles/partner/factory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_phone: phone, ...pf }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not save profile.');
      let fac = d.factory;
      if (photoFile) { fac = (await uploadDoc(phone, 'photo', photoFile)) || fac; setPhotoFile(null); }
      if (gstFile) { fac = (await uploadDoc(phone, 'gst', gstFile)) || fac; setGstFile(null); }
      onFactory(fac);
      setBad(false);
      setNote('Profile saved.');
    } catch (e) {
      setBad(true);
      setNote(e.message);
    }
    setBusy(false);
  }
  return (
    <div style={{ background: '#fff', borderRadius: 14, border: '1px solid ' + C.line, marginBottom: 10 }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: '100%', padding: 12, border: 0, background: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, fontSize: 13.5, cursor: 'pointer', color: C.ink }}>
        <span>Profile and Verification</span>
        <span style={{ fontSize: 12, color: C.sub }}>{open ? 'Hide' : 'Edit'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 12px 12px', display: 'grid', gap: 8 }}>
          <input placeholder="Shop / Factory Name *" value={pf.business_name} onChange={(e) => setF('business_name', e.target.value)} style={inp} />
          <select value={pf.category_focus} onChange={(e) => setF('category_focus', e.target.value)} style={inp}>
            {listOf(CATEGORIES).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select value={pf.kind} onChange={(e) => setF('kind', e.target.value)} style={inp}>
              {listOf(KIND_OPTIONS).map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
            <select value={pf.cluster} onChange={(e) => setF('cluster', e.target.value)} style={inp}>
              {listOf(CLUSTERS).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <input placeholder="Full Address *" value={pf.address} onChange={(e) => setF('address', e.target.value)} style={inp} />
          <input placeholder="GST Number (optional)" value={pf.gstin} onChange={(e) => setF('gstin', e.target.value.toUpperCase())} maxLength={15} style={inp} />
          <div>
            <span style={miniLb}>GST certificate (JPG, PNG or PDF, optional)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setGstFile((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            {factory.gst_url ? <a href={factory.gst_url} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: 12, marginTop: 3, color: '#2563EB', fontWeight: 700 }}>View uploaded GST document</a> : null}
          </div>
          <div>
            <span style={miniLb}>Shop front board photo (optional)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            {factory.photo_url ? <img src={factory.photo_url} alt="Shop board" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 8, marginTop: 4, border: '1px solid #CBD5E1' }} /> : null}
          </div>
          <div>
            <button type="button" onClick={() => captureGps((la, lo) => setPf((p) => ({ ...p, lat: la, lon: lo })), setGpsMsg)}
              style={{ padding: '10px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              Capture Shop GPS Location
            </button>
            <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
              {pf.lat && pf.lon ? 'Saved position: ' + pf.lat + ', ' + pf.lon : 'No location captured yet.'}{gpsMsg ? ' ' + gpsMsg : ''}
            </div>
          </div>
          <button type="button" onClick={save} disabled={busy} style={{ ...btn, opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving...' : 'Save Profile'}</button>
          {note ? <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: bad ? C.red : '#166534' }}>{note}</p> : null}
        </div>
      )}
    </div>
  );
}

function matchSizeLabel(p) {
  const list = Array.isArray(SIZES) ? SIZES : new Array();
  if (p.size_label && list.indexOf(p.size_label) >= 0) return p.size_label;
  const code = String(p.size_code || '').trim();
  const byShort = list.find((s) => shortSize(s) === code);
  return byShort || p.size_label || code || list[0] || '';
}

const STUDIO_ROOMS = new Array(new Array('bathroom', 'Bathroom'), new Array('hall', 'Living Hall'), new Array('elevation', 'Elevation Wall'));
const STUDIO_LIGHTS = {
  daylight: { label: 'Daylight', bg: 0xcfd8e0, amb: 0.95, dir: 0.9, color: 0xffffff },
  warm: { label: 'Warm 3000K', bg: 0xe8d8c2, amb: 0.8, dir: 0.85, color: 0xffd9a8 },
};

function tileFt(sizeLabel) {
  const k = mmKeyOf(sizeLabel);
  const p = k ? k.split('x').map(Number) : new Array(600, 1200);
  return new Array((p[0] || 600) / 304.8, (p[1] || 1200) / 304.8);
}

function productImage(p) {
  const m = p && Array.isArray(p.tile_media) ? p.tile_media : new Array();
  for (let i = 0; i < m.length; i++) {
    const u = m[i] && (m[i].image_url || m[i].url);
    if (u) return u;
  }
  return '';
}
function DesignStudio({ products, factoryName }) {
  const list = (Array.isArray(products) ? products : new Array()).filter((p) => productImage(p));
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

  useEffect(() => { if (!prodId && list.length) setProdId(String(list[0].id)); }, new Array(list.length));
  useEffect(() => { if (srcKind === 'catalog' && prod) setSizeLabel(matchSizeLabel(prod)); }, new Array(prodId, srcKind));
  useEffect(() => () => { if (uploadRef.current) URL.revokeObjectURL(uploadRef.current); }, new Array());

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
  }, new Array(srcKind, prodId, upload));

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
  }, new Array(img, sizeLabel, book));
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
  }, new Array(hostEl));

  useEffect(() => {
    const st = S3.current;
    if (!st.group) return undefined;
    const disp = new Array();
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
      add(new THREE.BoxGeometry(30, 12, 1), new Array(wallC, wallC, wallC, wallC, tileMat(30, 12), wallC), 0, 6, 0);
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
  }, new Array(img, room, lightKey, book, sizeLabel, ver));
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
      const roomName = (STUDIO_ROOMS.find((r) => r[0] === room) || new Array('', ''))[1];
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
  const card = { background: '#fff', borderRadius: 14, padding: 12, border: '1px solid ' + C.line, marginBottom: 10 };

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
export default function PartnerPortalPage() {
  const [phone, setPhone] = useState('');
  const [factory, setFactory] = useState(null);
  const [allFactories, setAllFactories] = useState(new Array());
  const [products, setProducts] = useState(new Array());
  const [orders, setOrders] = useState(new Array());
  const [leads, setLeads] = useState(new Array());
  const [tab, setTab] = useState('pdf');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [savingId, setSavingId] = useState('');

  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('FACTORY');
  const [focus, setFocus] = useState('BOTH');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [regLat, setRegLat] = useState('');
  const [regLon, setRegLon] = useState('');
  const [regGps, setRegGps] = useState('');
  const [regPhoto, setRegPhoto] = useState(null);
  const [regGst, setRegGst] = useState(null);

  useEffect(() => {
    supabase.from('tile_factories').select('id,business_name,owner_phone,address,verify_status,category_focus,cluster,kind,gstin,lat,lon,is_live').order('business_name').limit(200)
      .then(({ data }) => { if (Array.isArray(data)) setAllFactories(data); });
    const saved = localStorage.getItem('govind_partner_phone') || '';
    if (saved) {
      setPhone(saved);
      loadFactory(saved);
    }
  }, new Array());

  async function loadExtras(fac) {
    if (!fac || !fac.id) return;
    const [pRes, lRes] = await Promise.all(new Array(
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100)
    ));
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = Array.isArray(p.tile_skus) && p.tile_skus[0] ? p.tile_skus[0] : {};
        const size = matchSizeLabel(p);
        const pack = packingFor(size);
        return {
          ...p,
          _skuId: sku.id || null,
          _code: p.design_code || '',
          _size: size,
          _finish: p.finish || '',
          _rate: sku.price_per_box_inr || sku.price_inr || 650,
          _stock: sku.stock_boxes !== undefined && sku.stock_boxes !== null ? sku.stock_boxes : 500,
          _shade: p.grade || 'S1',
          _pcs: sku.pcs_per_box || pack.pcs_per_box,
          _sqft: sku.sqft_per_box || pack.sqft_per_box,
        };
      }));
    }
    if (Array.isArray(lRes.data)) setLeads(lRes.data);
  }

  async function loadFactory(ph) {
    const clean = String(ph).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/tiles/partner/factory?phone=' + clean);
      const d = await r.json();
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(d.factory || null);
      setOrders(d.orders || new Array());
      if (d.factory) await loadExtras(d.factory);
    } catch (e) {
      setMsg('Could not load factory profile.');
    } finally {
      setBusy(false);
    }
  }

  async function selectExistingFactory(fac) {
    if (!fac) return;
    setFactory(fac);
    setBusy(true);
    await loadExtras(fac);
    setBusy(false);
  }

  async function registerFactory(e) {
    e.preventDefault();
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !bizName.trim() || !address.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/tiles/partner/factory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner_phone: clean,
          business_name: bizName.trim(),
          kind,
          category_focus: focus,
          cluster,
          address: address.trim(),
          gstin: gstin.trim(),
          lat: regLat,
          lon: regLon,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Registration failed');
      let fac = d.factory;
      try {
        if (regPhoto) fac = (await uploadDoc(clean, 'photo', regPhoto)) || fac;
        if (regGst) fac = (await uploadDoc(clean, 'gst', regGst)) || fac;
      } catch (up) {
        setMsg('Registered, but a document upload failed: ' + up.message + ' You can upload it again from Profile and Verification.');
      }
      setFactory(fac);
      localStorage.setItem('govind_partner_phone', clean);
      await loadExtras(fac);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }
  const setField = (id, k, v) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, [k]: v } : x)));

  const setSize = (id, size) => {
    const pack = packingFor(size);
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, _size: size, _pcs: pack.pcs_per_box, _sqft: pack.sqft_per_box } : x)));
  };

  async function reUpdateTile(p) {
    setSavingId(p.id);
    try {
      const inr = Number(p._rate) || 0;
      const usd = Number((inr / 84.5).toFixed(2));
      const stock = Number(p._stock) || 0;
      const pcs = Number(p._pcs) || 0;
      const sqft = Number(p._sqft) || 0;
      if (!(pcs > 0) || !(sqft > 0)) {
        setMsg('Pieces/Box and Sq.Ft/Box are required for ' + p.design_code + '.');
        setSavingId('');
        return;
      }
      const pr = await supabase.from('tile_products').update({
        design_code: p._code,
        size_code: shortSize(p._size),
        size_label: p._size,
        finish: p._finish,
        grade: p._shade || 'S1',
      }).eq('id', p.id);
      if (pr.error) throw pr.error;
      const skuRow = { price_per_box_inr: inr, price_inr: inr, price_usd: usd, stock_boxes: stock, pcs_per_box: pcs, sqft_per_box: sqft };
      let res;
      if (p._skuId) {
        res = await supabase.from('tile_skus').update(skuRow).eq('id', p._skuId);
        if (res.error && /pcs_per_box|sqft_per_box/i.test(String(res.error.message || ''))) {
          const slim = { ...skuRow }; delete slim.pcs_per_box; delete slim.sqft_per_box;
          res = await supabase.from('tile_skus').update(slim).eq('id', p._skuId);
        }
      } else {
        const row = { ...skuRow, product_id: p.id, sku_code: p._code + '-' + (p._shade || 'S1') };
        res = await supabase.from('tile_skus').insert(row);
        if (res.error && /pcs_per_box|sqft_per_box/i.test(String(res.error.message || ''))) {
          const slim = { ...row }; delete slim.pcs_per_box; delete slim.sqft_per_box;
          res = await supabase.from('tile_skus').insert(slim);
        }
      }
      if (res && res.error) throw res.error;
      setMsg('Updated ' + p._code + ': INR ' + inr + '/box, ' + pcs + ' pcs/box, ' + sqft + ' sq.ft/box, Shade ' + p._shade + ', Stock ' + stock + ' boxes.');
      setTimeout(() => setMsg(''), 5000);
    } catch (e) {
      setMsg('Update failed: ' + ((e && e.message) || 'please try again.'));
    }
    setSavingId('');
  }

  const liveCalls = leads.filter((l) => l.action_type === 'live_call_request' && Date.now() - new Date(l.updated_at).getTime() < 30 * 60 * 1000);
  const tileBiz = factory ? isTileCategory(factory.category_focus) : true;
  const shownTabs = tileBiz ? TABS : TABS.filter((t) => t[0] === 'leads' || t[0] === 'orders');
  const tabNow = shownTabs.some((t) => t[0] === tab) ? tab : shownTabs[0][0];

  return (
    <main style={{ maxWidth: 560, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red, letterSpacing: 0.6 }}>MORBI CERAMIC PARTNER PORTAL</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 18.5, fontWeight: 900 }}>Factory &amp; Showroom Studio</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>3D Showroom</a>
      </div>

      {!factory ? (
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, border: '1px solid ' + C.line }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 15.5 }}>1. Login or Register Your Shop / Unit</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="tel" inputMode="numeric" placeholder="Owner 10-digit Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inp, marginTop: 0 }} />
            <button type="button" onClick={() => loadFactory(phone)} disabled={busy} style={{ padding: '0 16px', borderRadius: 10, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, whiteSpace: 'nowrap' }}>
              {busy ? '...' : 'Login'}
            </button>
          </div>

          {allFactories.length > 0 && (
            <div style={{ marginBottom: 14, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px dashed #94a3b8' }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>Concierge Quick-Select Factory (Govind admin team uploads on behalf of any Morbi factory):</div>
              <select style={{ ...inp, marginTop: 0 }} defaultValue="" onChange={(e) => { const f = allFactories.find((x) => String(x.id) === e.target.value); if (f) selectExistingFactory(f); }}>
                <option value="" disabled>Choose Morbi Factory / Showroom...</option>
                {allFactories.map((f) => <option key={f.id} value={f.id}>{f.business_name || f.name}</option>)}
              </select>
            </div>
          )}

          <form onSubmit={registerFactory} style={{ display: 'grid', gap: 10 }}>
            <input required placeholder="Shop / Factory / Showroom Name *" value={bizName} onChange={(e) => setBizName(e.target.value)} style={inp} />
            <select value={focus} onChange={(e) => { const v = e.target.value; setFocus(v); if (!isTileCategory(v)) setKind('SHOP'); else if (kind === 'SHOP') setKind('FACTORY'); }} style={inp}>
              {listOf(CATEGORIES).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <select value={kind} onChange={(e) => setKind(e.target.value)} style={inp}>
                {listOf(KIND_OPTIONS).map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
              </select>
              <select value={cluster} onChange={(e) => setCluster(e.target.value)} style={inp}>
                {listOf(CLUSTERS).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <input required placeholder="Full Road / Plot / Shop Address *" value={address} onChange={(e) => setAddress(e.target.value)} style={inp} />
            <input placeholder="GST Number (optional)" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} maxLength={15} style={inp} />
            <div>
              <span style={miniLb}>GST certificate (JPG, PNG or PDF, optional)</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setRegGst((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            </div>
            <div>
              <span style={miniLb}>Shop front board photo (optional)</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setRegPhoto((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            </div>
            <div>
              <button type="button" onClick={() => captureGps((la, lo) => { setRegLat(la); setRegLon(lo); }, setRegGps)}
                style={{ padding: '10px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
                Capture Shop GPS Location
              </button>
              <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                {regLat && regLon ? 'Captured: ' + regLat + ', ' + regLon : 'Stand inside your shop and tap the button.'}{regGps ? ' ' + regGps : ''}
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>Govind team checks your phone, GST and shop photo. Your shop goes live for customers after approval.</p>
            {msg && <p style={{ margin: 0, color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p>}
            <button type="submit" disabled={busy} style={btn}>{busy ? 'Saving...' : 'Register Shop / Factory'}</button>
          </form>
        </div>
      ) : (
        <>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <b style={{ fontSize: 15.5, color: '#FACC15' }}>{factory.business_name || factory.name}</b>
              <button type="button" onClick={() => setFactory(null)} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #64748b', background: 'none', color: '#cbd5e1', fontSize: 11 }}>Switch Unit</button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.address} | {products.length} Designs Live</p>
          </div>

          <VerifyBadge factory={factory} />
          <ProfileCard factory={factory} onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))} />

          {liveCalls.length > 0 && (
            <div style={{ padding: 10, marginBottom: 10, background: '#fee2e2', border: '1.5px solid #ef4444', borderRadius: 12 }}>
              <div style={{ color: '#b91c1c', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>Live Video Call Waiting ({liveCalls.length})</div>
              {liveCalls.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, fontSize: 12.5, gap: 8 }}>
                  <span>{c.buyer_name || 'Buyer'} inspecting {c.design_code || 'tiles'}</span>
                  <a href={jitsiUrl(factory.id, c.session_id)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}>Join Live Video Call</a>
                </div>
              ))}
            </div>
          )}

          {msg && <div style={{ padding: 10, marginBottom: 10, background: '#dcfce7', border: '1px solid #16a34a', borderRadius: 10, color: '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
            {shownTabs.map((t) => {
              const k = t[0];
              const count = k === 'catalog' ? products.length : k === 'leads' ? leads.length : k === 'orders' ? orders.length : null;
              return (
                <button key={k} type="button" onClick={() => setTab(k)}
                  style={{ padding: '10px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 12, gridColumn: k === 'studio' ? '1 / span 2' : 'auto', background: tabNow === k ? C.red : '#fff', color: tabNow === k ? '#fff' : C.ink }}>
                  {t[1]}{count !== null ? ' (' + count + ')' : ''}
                </button>
              );
            })}
          </div>

          {tabNow === 'pdf' && <PdfImporter factoryId={factory.id} onPublished={() => loadExtras(factory)} />}
          {tabNow === 'studio' && <DesignStudio products={products} factoryName={factory.business_name || factory.name} />}

          {tabNow === 'catalog' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>Update Rate, Ready Stock, Shade and Pieces/Box in 5 seconds. Changing a tile size does not move it to another showroom rack; use the PDF Importer to publish into a different size rack.</p>
              {products.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No designs uploaded yet. Use the PDF Importer tab.</p> : products.map((p) => {
                const img = Array.isArray(p.tile_media) && p.tile_media[0] ? (p.tile_media[0].image_url || p.tile_media[0].url) : '';
                return (
                  <div key={p.id} style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid ' + C.line }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 58, height: 58, borderRadius: 8, background: '#e2e8f0', backgroundImage: img ? 'url(' + img + ')' : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={miniLb}>Design Code</span>
                        <input style={{ ...mini, fontWeight: 800 }} value={p._code} onChange={(e) => setField(p.id, '_code', e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                      <div>
                        <span style={miniLb}>Size</span>
                        <select style={mini} value={p._size} onChange={(e) => setSize(p.id, e.target.value)}>
                          {SIZES.concat(SIZES.indexOf(p._size) < 0 && p._size ? new Array(p._size) : new Array()).map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <span style={miniLb}>Finish</span>
                        <select style={mini} value={p._finish} onChange={(e) => setField(p.id, '_finish', e.target.value)}>
                          {FINISHES.concat(FINISHES.indexOf(p._finish) < 0 && p._finish ? new Array(p._finish) : new Array()).map((f) => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                      <div><span style={miniLb}>Pieces / Box</span><input style={mini} type="number" value={p._pcs} onChange={(e) => setField(p.id, '_pcs', e.target.value)} /></div>
                      <div><span style={miniLb}>Sq.Ft / Box</span><input style={mini} type="number" step="0.01" value={p._sqft} onChange={(e) => setField(p.id, '_sqft', e.target.value)} /></div>
                      <div>
                        <span style={miniLb}>Shade</span>
                        <input style={mini} list={'shades-' + p.id} value={p._shade} onChange={(e) => setField(p.id, '_shade', e.target.value)} />
                        <datalist id={'shades-' + p.id}>{SHADES.map((s) => <option key={s} value={s} />)}</datalist>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6, alignItems: 'end' }}>
                      <div><span style={miniLb}>Rate / Box (INR)</span><input style={mini} type="number" value={p._rate} onChange={(e) => setField(p.id, '_rate', e.target.value)} /></div>
                      <div><span style={miniLb}>Ready Stock (Box)</span><input style={mini} type="number" value={p._stock} onChange={(e) => setField(p.id, '_stock', e.target.value)} /></div>
                      <button type="button" disabled={savingId === p.id} onClick={() => reUpdateTile(p)} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 12 }}>
                        {savingId === p.id ? '...' : 'Update'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {tabNow === 'leads' && (
            <div style={{ display: 'grid', gap: 8 }}>
              {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No dealer/buyer views recorded yet.</p> : leads.map((l) => {
                const ph = String(l.buyer_phone || '').replace(/\D/g, '').slice(-10);
                const boxes = Number(l.calculated_boxes) || 0;
                return (
                  <div key={l.id} style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid ' + (l.action_type === 'live_call_request' ? '#ef4444' : C.line) }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}>
                      <b>{l.buyer_name || 'Dealer / Buyer'}</b>
                      <span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                      Tile: {l.design_code || l.product_name || '-'} ({l.size_key || '-'} mm){boxes ? ' | ' + boxes + ' Boxes (about ' + Math.round((boxes * 27) / 10) / 100 + ' Ton)' : ''}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      {l.action_type === 'live_call_request' ? (
                        <a href={jitsiUrl(factory.id, l.session_id)} target="_blank" rel="noreferrer" style={{ padding: '7px 11px', borderRadius: 8, background: '#dc2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>Join Live Video Call</a>
                      ) : null}
                      {ph ? (
                        <a href={'tel:+91' + ph} style={{ padding: '7px 11px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>Call Buyer ({ph})</a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tabNow === 'orders' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No direct factory orders yet.</p> : orders.map((o) => (
                <div key={o.id} style={{ background: '#fff', borderRadius: 14, padding: 14, border: '1px solid ' + C.line }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <b>{o.buyer_name} ({o.buyer_type})</b>
                    <span style={{ color: C.green, fontWeight: 900 }}>INR {Number(o.total_inr).toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: 12.5 }}>{o.boxes} Boxes | {o.total_tonnes} Ton | {o.drop_address}</p>
                  <a href={'tel:+91' + o.buyer_phone} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>
                    Call Buyer (+91 {o.buyer_phone})
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
