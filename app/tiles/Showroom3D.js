'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { supabase } from '../../lib/supabase';
import * as TX from './textures';
import * as LIB from './lib';
import { DEMO_RACKS, SLAB_ITEMS, BATH_ITEMS, safeArr, aspectFor, kindFor, flattenPanels, racksFromSupabase } from './demoPanels';

const GREET = {
  en: { text: 'Welcome to the Morbi Ceramic showroom. Tap any tile on the panel to check price or order.', lang: 'en-IN' },
  gu: { text: 'નમસ્તે! મોરબી સિરામિક શોરૂમમાં આપનું સ્વાગત છે. પેનલ પર કોઈ પણ ટાઇલ પર ટચ કરીને ભાવ અને ઓર્ડર જુઓ.', lang: 'gu-IN' },
  hi: { text: 'नमस्ते! मोरबी सिरेमिक शोरूम में आपका स्वागत है। पैनल पर किसी भी टाइल को छूकर रेट और ऑर्डर देखें।', lang: 'hi-IN' },
};

const LIGHTS = {
  daylight: { label: 'Cool White Daylight', bg: '#dfe8ee', hemi: new Array(1.15, '#eef5ff', '#b9b4a8'), dir: new Array(1.5, '#f4f8ff'), point: new Array(34, '#ffffff'), spot: new Array(35, '#ffffff'), beam: 0.04, exposure: 1.05 },
  warm: { label: 'Warm Yellow 3000K', bg: '#efe2cf', hemi: new Array(0.85, '#ffd9a8', '#8a6a40'), dir: new Array(0.6, '#ffb46b'), point: new Array(42, '#ffb46b'), spot: new Array(75, '#ffc78a'), beam: 0.07, exposure: 1.05 },
  spot: { label: 'Showroom Spotlight', bg: '#26221e', hemi: new Array(0.25, '#ffffff', '#40382c'), dir: new Array(0.15, '#ffffff'), point: new Array(8, '#fff3da'), spot: new Array(240, '#fff0cf'), beam: 0.16, exposure: 1.18 },
};

const mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, ...(o || {}) });

function box(w, h, d, m, x, y, z, parent) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  if (parent) parent.add(o);
  return o;
}

function disposeTree(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? new Array(o.material) : new Array();
    for (let i = 0; i < ms.length; i++) {
      const m = ms.at(i);
      const ks = Object.keys(m);
      for (let j = 0; j < ks.length; j++) {
        const v = m[ks.at(j)];
        if (v && v.isTexture) v.dispose();
      }
      m.dispose();
    }
  });
}

function clearGroup(g) {
  if (!g) return;
  const kids = g.children.slice();
  for (let i = 0; i < kids.length; i++) {
    const c = kids.at(i);
    g.remove(c);
    disposeTree(c);
  }
}

async function getTex(item, seed) {
  const kind = kindFor(item);
  try {
    return await TX.loadTileTexture({ kind, texture_url: item && item.texture_url }, seed);
  } catch {
    try {
      return await TX.proceduralTexture(kind, seed);
    } catch {
      return null;
    }
  }
}

async function getSticker(item) {
  const text = `${item.size || ''} • ${item.finish || ''} • ${item.design_code || ''}`.toUpperCase();
  try {
    return await TX.stickerTexture(text);
  } catch {
    return null;
  }
}

function tileMaterial(tex, finish) {
  const glossy = /glossy|polish|crystal|double/i.test(finish || '');
  const rough = glossy ? 0.05 : /rustic|cleft|3d|carv/i.test(finish || '') ? 0.68 : 0.42;
  return new THREE.MeshPhysicalMaterial({
    map: tex || null,
    color: '#ffffff',
    roughness: rough,
    metalness: glossy ? 0.08 : 0.03,
    clearcoat: glossy ? 1.0 : 0.0,
    clearcoatRoughness: glossy ? 0.04 : 0.5,
    envMapIntensity: glossy ? 1.6 : 0.6,
  });
}
function buildReceptionist() {
  const g = new THREE.Group();
  const skin = mat('#d6a079', { roughness: 0.6 });
  const saree = mat('#8e1730', { roughness: 0.4 });
  const gold = mat('#d4af37', { roughness: 0.3, metalness: 0.7 });
  const hair = mat('#120a06', { roughness: 0.5 });
  const torso = new THREE.Group();
  g.add(torso);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.75, 24), saree);
  body.position.y = 1.05;
  torso.add(body);
  const blouse = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.28, 24), mat('#c9a227', { roughness: 0.4 }));
  blouse.position.y = 1.32;
  torso.add(blouse);
  const pallu = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.46), gold);
  pallu.position.set(-0.04, 1.0, 0.0);
  pallu.rotation.z = 0.32;
  torso.add(pallu);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 12), skin);
  neck.position.y = 1.5;
  torso.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), skin);
  head.position.y = 1.64;
  torso.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2), hair);
  cap.position.set(0, 1.65, -0.01);
  cap.rotation.x = -0.3;
  torso.add(cap);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), hair);
  bun.position.set(0, 1.7, -0.12);
  torso.add(bun);
  const bindi = new THREE.Mesh(new THREE.CircleGeometry(0.013, 12), new THREE.MeshBasicMaterial({ color: '#c40000' }));
  bindi.position.set(0, 1.68, 0.14);
  torso.add(bindi);
  const mkArm = (x) => {
    const piv = new THREE.Group();
    piv.position.set(x, 1.4, 0.02);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.55, 12), skin);
    a.position.y = -0.27;
    piv.add(a);
    const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 16), gold);
    bangle.position.y = -0.5;
    bangle.rotation.x = Math.PI / 2;
    piv.add(bangle);
    torso.add(piv);
    return piv;
  };
  const armL = mkArm(-0.25);
  const armR = mkArm(0.25);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.7, 28), saree);
  skirt.position.y = 0.4;
  g.add(skirt);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 36), gold);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.06;
  g.add(hem);
  g.userData = { torso, armL, armR, skirt, hem };
  return g;
}

function priceInfo(item, qty, isExport) {
  if (!item) return null;
  const unit = Number(isExport ? item.price_usd : item.price_inr);
  if (!unit || !isFinite(unit)) return { unit: null };
  const sub = unit * qty;
  const gst = isExport ? 0 : Math.round(sub * 0.18 * 100) / 100;
  return { unit, sub, gst, total: sub + gst, cur: isExport ? 'USD' : 'INR' };
}

function fmt(n, cur) {
  if (n == null || !isFinite(n)) return '-';
  return cur === 'USD' ? '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function buildOrderUrl(factoryName, item, qty, info) {
  const text = `Order from ${factoryName}: ${item.design_code} | ${item.size} | ${item.finish} | ${qty} boxes` + (info && info.total ? ` | Total ${fmt(info.total, info.cur)}` : '');
  if (typeof LIB.orderLink === 'function') return LIB.orderLink(text);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP || '919999999999';
  return `https://wa.me{wa}?text=${encodeURIComponent(text)}`;
}

function normLang(l) {
  const s = String(l || 'en').toLowerCase();
  if (s.includes('gu') || s.includes('ગુ')) return 'gu';
  if (s.includes('hi') || s.includes('हि')) return 'hi';
  return 'en';
}
export default function Showroom3D({ factory, racks: propRacks, lang = 'en', country = 'IN', onClose }) {
  const isExport = !/in/i.test(String(country));
  const mountRef = useRef(null);
  const api = useRef({});
  const [racks, setRacks] = useState(Array.isArray(propRacks) && propRacks.length ? propRacks : DEMO_RACKS);
  const [filter, setFilter] = useState('600x1200 mm (2x4 ft)');
  const [lightMode, setLightMode] = useState('daylight');
  const [panelIdx, setPanelIdx] = useState(0);
  const [selKey, setSelKey] = useState('');
  const [qty, setQty] = useState(10);
  const [sub, setSub] = useState('');
  const [gLang, setGLang] = useState(normLang(lang));
  const [err, setErr] = useState('');
  const [countdown, setCountdown] = useState(0);

  const factoryName = factory?.name || factory?.business_name || 'Govind Morbi Showroom';

  useEffect(() => {
    if (!factory?.id) return;
    supabase.from('tile_racks')
      .select('*, tile_rack_panels(*, tile_rack_panel_items(*, tile_products(*, tile_skus(*), tile_media(*))))')
      .eq('factory_id', factory.id)
      .then(({ data }) => {
        const mapped = racksFromSupabase(data);
        if (mapped.length) {
          setRacks(mapped);
          setFilter(mapped.at(0).size_key);
        }
      });
  }, [factory?.id]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const availableSizes = useMemo(() => {
    const set = new Set();
    safeArr(racks).forEach((r) => { if (r.size_key) set.add(r.size_key); });
    const list = Array.from(set);
    list.push('All Sizes');
    return list;
  }, [racks]);

  const flat = useMemo(() => flattenPanels(racks, filter), [racks, filter]);
  const safeIdx = Math.min(panelIdx, Math.max(0, flat.length - 1));
  const activePanel = flat.at(safeIdx) || null;
  const items = safeArr(activePanel && activePanel.items);
  const selected = items.find((i) => i.key === selKey) || items.at(0) || null;

  const activeRef = useRef(0); activeRef.current = safeIdx;
  const gLangRef = useRef(gLang); gLangRef.current = gLang;
  const lightRef = useRef(lightMode); lightRef.current = lightMode;
  const keysRef = useRef({});

  useEffect(() => { setGLang(normLang(lang)); }, [lang]);
  useEffect(() => { setPanelIdx(0); }, [filter]);
  useEffect(() => { setSelKey(''); }, [safeIdx, filter]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    let disposed = false, raf = 0;
    const W = el.clientWidth || 360, H = el.clientHeight || 480;
    let ren;
    try { ren = new THREE.WebGLRenderer({ antialias: true }); } catch { setErr('3D is not supported on this device.'); return undefined; }
    ren.setSize(W, H);
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ren.shadowMap.enabled = true;
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.05;
    el.appendChild(ren.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#dfe8ee', 22, 50);
    const pmrem = new THREE.PMREMGenerator(ren);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.85;

    const cam = new THREE.PerspectiveCamera(65, W / H, 0.1, 100);
    cam.position.set(0, 1.65, 19.5);

    const hemi = new THREE.HemisphereLight('#fff', '#999', 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fff', 1.5);
    dir.position.set(6, 10, 8);
    scene.add(dir);

    const points = new Array(), spots = new Array(), beams = new Array();
    for (let i = 0; i < 6; i++) {
      const p = new THREE.PointLight('#fff', 34, 16);
      p.position.set(((i % 3) - 1) * 7, 3.8, i < 3 ? 6 : -5);
      scene.add(p);
      points.push(p);
    }
    const beamMat = new THREE.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const addSpot = (x, z, tx, tz) => {
      const s = new THREE.SpotLight('#fff', 100, 14, 0.5, 0.5, 2);
      s.position.set(x, 4.05, z);
      s.target.position.set(tx, 1, tz);
      scene.add(s);
      scene.add(s.target);
      spots.push(s);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 24, 1, true), beamMat);
      cone.position.set((x + tx) / 2, 2.4, (z + tz) / 2);
      cone.lookAt(tx, 1, tz);
      cone.rotateX(Math.PI / 2);
      scene.add(cone);
      beams.push(cone);
    };
    const spotZs = new Array(-6.5, -3.9, -1.3, 1.3, 3.9, 6.5);
    for (let i = 0; i < spotZs.length; i++) addSpot(-8.8, spotZs.at(i), -10.9, spotZs.at(i));
    addSpot(4.5, -1, 4.5, -4.5);
    addSpot(1.5, -1, 4.2, -4.5);
    addSpot(7.5, -1, 4.8, -4.5);

    api.current.applyLight = (mode) => {
      const L = LIGHTS[mode] || LIGHTS.daylight;
      hemi.intensity = L.hemi.at(0); hemi.color.set(L.hemi.at(1)); hemi.groundColor.set(L.hemi.at(2));
      dir.intensity = L.dir.at(0); dir.color.set(L.dir.at(1));
      for (let i = 0; i < points.length; i++) { points.at(i).intensity = L.point.at(0); points.at(i).color.set(L.point.at(1)); }
      for (let i = 0; i < spots.length; i++) { spots.at(i).intensity = L.spot.at(0); spots.at(i).color.set(L.spot.at(1)); }
      beamMat.opacity = L.beam;
      ren.toneMappingExposure = L.exposure;
      scene.background = new THREE.Color(L.bg);
      if (scene.fog) scene.fog.color.set(L.bg);
    };
    api.current.applyLight(lightRef.current);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), mat('#d8d2c4', { roughness: 0.1, metalness: 0.1 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), mat('#8e8a80', { roughness: 0.9 }));
    outside.rotation.x = -Math.PI / 2; outside.position.set(0, -0.01, 25); scene.add(outside);
    const wallM = mat('#f3efe6', { roughness: 0.9 });
    box(24, 4.2, 0.2, wallM, 0, 2.1, -15, scene); box(0.2, 4.2, 30, wallM, -12, 2.1, 0, scene); box(0.2, 4.2, 30, wallM, 12, 2.1, 0, scene);
    box(24, 0.2, 30, mat('#fbf9f4', { roughness: 0.8 }), 0, 4.3, 0, scene);
    box(10, 4.2, 0.2, wallM, -7, 2.1, 15, scene); box(10, 4.2, 0.2, wallM, 7, 2.1, 15, scene); box(4, 1.0, 0.2, wallM, 0, 3.7, 15, scene);
    for (let i = 0; i < 4; i++) box(0.12, 0.06, 28, mat('#fff7e0', { emissive: '#fff1c4', emissiveIntensity: 1.4 }), -9 + i * 6, 4.18, 0, scene);

    const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0, side: THREE.DoubleSide });
    const goldM = mat('#d4af37', { metalness: 1, roughness: 0.25 });
    const mkLeaf = (px, side) => {
      const piv = new THREE.Group(); piv.position.set(px, 0, 15); scene.add(piv);
      box(1.95, 3.2, 0.05, glass, side * 1.0, 1.6, 0, piv);
      box(1.95, 0.08, 0.07, goldM, side * 1.0, 3.2, 0, piv); box(1.95, 0.08, 0.07, goldM, side * 1.0, 0.04, 0, piv);
      const hzs = new Array(0.07, -0.07);
      for (let i = 0; i < hzs.length; i++) {
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 12), goldM);
        h.position.set(side * 1.8, 1.5, hzs.at(i));
        piv.add(h);
      }
      return piv;
    };
    const doorL = mkLeaf(-2, 1), doorR = mkLeaf(2, -1);

    const desk = new THREE.Group(); desk.position.set(-7, 0, 10.5); scene.add(desk);
    box(4, 1.0, 1.1, mat('#5b3a22', { roughness: 0.4 }), 0, 0.5, 0, desk);
    box(4.1, 0.07, 1.2, mat('#e6dfcd', { roughness: 0.08, metalness: 0.1 }), 0, 1.03, 0, desk);
    box(1.4, 0.35, 0.05, mat('#222'), -1.2, 1.25, 0.1, desk);
    const chair = box(0.55, 0.08, 0.55, mat('#1b1b1b'), 0.5, 0.45, -1.0, desk);
    const lady = buildReceptionist(); lady.position.set(0.5, 0, -0.95); desk.add(lady);
    const U = lady.userData; U.torso.position.y = -0.35; U.skirt.scale.y = 0.55; U.skirt.position.y = 0.52;
    const nameplate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.17), new THREE.MeshBasicMaterial({ color: '#fff' }));
    nameplate.position.set(1.4, 1.12, 0.45); nameplate.rotation.x = -0.4; desk.add(nameplate);
    (async () => { const t = await TX.stickerTexture('RECEPTION'); if (disposed || !t) { if (t) t.dispose(); return; } nameplate.material.map = t; nameplate.material.color.set('#fff'); nameplate.material.needsUpdate = true; })();

    const rackGroup = new THREE.Group(); scene.add(rackGroup);
    const slabGroup = new THREE.Group(); scene.add(slabGroup);
    const bathGroup = new THREE.Group(); scene.add(bathGroup);
    let rackBuild = 0, decorBuild = 0;

    (async () => {
      const t = await getTex({ kind: 'marble-beige' }, 91);
      if (disposed || !t) { if (t) t.dispose(); return; }
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 7); floor.material.map = t; floor.material.color.set('#fff'); floor.material.needsUpdate = true;
    })();
    api.current.buildDecor = async (list) => {
      const myId = ++decorBuild;
      clearGroup(slabGroup); clearGroup(bathGroup);
      const real = new Array();
      safeArr(list).forEach((r) => { if (/slab|2x4/i.test(r.size_key)) safeArr(r.panels).forEach((p) => safeArr(p.items).forEach((i) => real.push(i))); });
      const slabs = real.length >= 4 ? real.slice(0, 6).map((i, k) => ({ ...i, w: k < 3 ? 1.2 : 0.6, h: k < 3 ? 1.8 : 1.2 })) : SLAB_ITEMS;

      const grassT = (() => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
        x.fillStyle = '#2f7a2f'; x.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 4000; i++) { x.strokeStyle = `hsl(${95 + Math.random() * 30},60%,${22 + Math.random() * 22}%)`; const a = Math.random() * 256, b = Math.random() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (Math.random() - 0.5) * 4, b - 4 - Math.random() * 5); x.stroke(); }
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 10); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      box(2.4, 0.1, 16.5, mat('#fff', { map: grassT, roughness: 1 }), -10.6, 0.05, 0.5, slabGroup);
      box(2.5, 0.12, 0.08, mat('#222'), -10.6, 0.06, -7.8, slabGroup); box(2.5, 0.12, 0.08, mat('#222'), -10.6, 0.06, 8.8, slabGroup);

      for (let i = 0; i < slabs.length; i++) {
        if (disposed || myId !== decorBuild) return;
        const s = slabs.at(i), w = s.w || 1.2, h = s.h || 1.8;
        const tex = await getTex(s, 200 + i); const st = await getSticker(s);
        if (disposed || myId !== decorBuild) { if (tex) tex.dispose(); if (st) st.dispose(); return; }
        const g = new THREE.Group(); g.position.set(-10.5, 0.1, -6.5 + i * 2.6); g.rotation.y = Math.PI / 4; slabGroup.add(g);
        const edge = mat('#e9e6df', { roughness: 0.4 });
        const face = tileMaterial(tex, s.finish);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), new Array(edge, edge, edge, edge, face, edge));
        slab.position.y = h / 2 + 0.03; slab.castShadow = true; g.add(slab);
        box(w * 0.9, 0.05, 0.3, mat('#2a2a2a', { metalness: 0.6, roughness: 0.4 }), 0, 0.025, -0.05, g);
        if (st) {
          const sw = Math.min(0.5, w * 0.85), sh = sw * 96 / 512;
          const sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: st, transparent: true }));
          sm.position.set(w / 2 - sw / 2 - 0.03, 0.12 + sh / 2, 0.025); g.add(sm);
        }
      }

      const pick = (role) => { const f = real.find((i) => i.role === role); return f ? { ...f } : { ...BATH_ITEMS[role], role }; };
      const txArr = await Promise.all(new Array(getTex(pick('LIGHT'), 301), getTex(pick('HIGHLIGHTER'), 302), getTex(pick('DARK'), 303), getTex(pick('FLOOR'), 304), getTex({ kind: 'wood' }, 305)));
      if (disposed || myId !== decorBuild) { for (let i = 0; i < txArr.length; i++) if (txArr.at(i)) txArr.at(i).dispose(); return; }
      const rep = (t, a, b) => { if (!t) return t; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
      const tL = rep(txArr.at(0), 4, 2), tH = rep(txArr.at(1), 4, 1), tD = rep(txArr.at(2), 5, 3), tF = rep(txArr.at(3), 3, 3), tW = rep(txArr.at(4), 2, 1);
      const tm = (t) => tileMaterial(t, 'High-Glossy');
      const B = bathGroup; B.position.set(-9, 0, -12);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), tm(tF)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; B.add(fl);
      const backLow = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), tm(tL)); backLow.position.set(0, 1.1, -2.95); B.add(backLow);
      const backHi = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), tm(tH)); backHi.position.set(0, 2.7, -2.95); B.add(backHi);
      const backTop = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), tm(tL)); backTop.position.set(0, 3.7, -2.95); B.add(backTop);
      const side = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.2), tm(tD)); side.rotation.y = Math.PI / 2; side.position.set(-2.95, 2.1, 0); B.add(side);
      box(0.1, 3.4, 3, mat('#e9e3d4', { roughness: 0.3 }), 3, 1.7, -1.5, B);
      box(3, 3.4, 0.1, mat('#e9e3d4', { roughness: 0.3 }), -1.5, 1.7, 3, B);
      box(1.7, 0.78, 0.55, mat('#fff', { map: tW || null, roughness: 0.35 }), 0.3, 0.42, -2.65, B);
      box(1.8, 0.05, 0.6, mat('#ffffff', { roughness: 0.05, metalness: 0.05 }), 0.3, 0.84, -2.65, B);
      const basin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { roughness: 0.04, side: THREE.DoubleSide }));
      basin.position.set(0.3, 0.98, -2.62); basin.scale.y = 0.55; basin.rotation.x = Math.PI; B.add(basin);
      const chrome = mat('#e6e6ea', { metalness: 1, roughness: 0.08 });
      const fv = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 14), chrome); fv.position.set(0.3, 1.0, -2.85); B.add(fv);
      const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 12), chrome); fh.rotation.x = Math.PI / 2; fh.position.set(0.3, 1.13, -2.78); B.add(fh);
      const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), mat('#e8f6ff', { metalness: 0.9, roughness: 0.03, emissive: '#cfe9ff', emissiveIntensity: 0.35 })); mirror.position.set(0.3, 1.95, -2.93); B.add(mirror);
      const ledM = mat('#ffffff', { emissive: '#e6f4ff', emissiveIntensity: 2.2 });
      box(1.4, 0.04, 0.03, ledM, 0.3, 2.47, -2.92, B); box(1.4, 0.04, 0.03, ledM, 0.3, 1.43, -2.92, B); box(0.04, 1.08, 0.03, ledM, -0.4, 1.95, -2.92, B); box(0.04, 1.08, 0.03, ledM, 1.0, 1.95, -2.92, B);
      const bl = new THREE.PointLight('#dff0ff', 4, 4); bl.position.set(0.3, 1.9, -2.5); B.add(bl);
      const wcM = mat('#ffffff', { roughness: 0.04 });
      box(0.22, 0.9, 0.5, mat('#e9e9e9', { roughness: 0.5 }), -2.88, 0.9, 0.2, B);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), wcM); bowl.scale.set(1.5, 0.75, 0.95); bowl.position.set(-2.6, 0.5, 0.2); B.add(bowl);
      box(0.03, 0.2, 0.34, chrome, -2.77, 1.22, 0.2, B);
      const btn = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), chrome); btn.rotation.y = Math.PI / 2; btn.position.set(-2.755, 1.22, 0.2); B.add(btn);
      const sign = await getSticker({ size: 'L-SHAPE BATH', finish: 'LIGHT + HIGHLIGHTER + DARK', design_code: 'MOCKUP' });
      if (sign && !disposed && myId === decorBuild) {
        const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.3), new THREE.MeshBasicMaterial({ map: sign, transparent: true })); sp.position.set(-1.5, 3.1, 3.07); B.add(sp);
      } else if (sign) sign.dispose();
    };

    rackGroup.position.set(4.5, 0, -4);
    const panelObjs = new Array();
    const tileMeshes = new Array();
    const iron = mat('#111113', { metalness: 0.8, roughness: 0.35 });
    const frame = new THREE.Group(); rackGroup.add(frame);
    box(0.14, 3.4, 0.5, iron, -2.0, 1.7, 0, frame); box(0.14, 3.4, 0.5, iron, 2.0, 1.7, 0, frame);
    box(4.14, 0.14, 0.55, iron, 0, 3.4, 0, frame); box(4.14, 0.14, 0.55, iron, 0, 0.07, 0, frame); box(4.14, 0.1, 0.55, iron, 0, 0.38, 0, frame);
    box(4.0, 0.05, 0.7, mat('#222', { metalness: 0.7, roughness: 0.4 }), 0, 0.03, 0.15, frame);
    const content = new THREE.Group(); rackGroup.add(content);

    api.current.buildRack = async (flatList) => {
      const myId = ++rackBuild;
      clearGroup(content); panelObjs.length = 0; tileMeshes.length = 0;
      const arr = safeArr(flatList);
      const order = arr.map((_, i) => i).sort((a, b) => Math.abs(a - activeRef.current) - Math.abs(b - activeRef.current));
      let seed = 500;
      for (let oi = 0; oi < order.length; oi++) {
        const pi = order.at(oi);
        const p = arr.at(pi);
        const g = new THREE.Group(); g.position.set(0, 1.9, -0.1);
        const plate = box(1.8, 2.7, 0.05, mat('#18181b', { metalness: 0.6, roughness: 0.4 }), 0, 0, 0, g);
        plate.castShadow = true;
        const isSlab = Boolean(p.is_slab || /slab/i.test(p.size_key));
        const parts = safeArr(p.items).slice(0, isSlab ? 1 : 4);
        for (let k = 0; k < parts.length; k++) {
          const it = parts.at(k);
          const tex = await getTex(it, seed++); const st = await getSticker(it);
          if (disposed || myId !== rackBuild) { if (tex) tex.dispose(); if (st) st.dispose(); disposeTree(g); return; }
          let tw, th, cx, cy;
          if (isSlab) { tw = 1.56; th = 2.42; cx = 0; cy = -0.02; }
          else {
            const a = aspectFor(it.size);
            tw = Math.min(0.8, 1.1 * a); th = tw / a;
            if (th > 1.1) { th = 1.1; tw = th * a; }
            cx = k % 2 === 0 ? -0.42 : 0.42; cy = k < 2 ? 0.62 : -0.66;
          }
          const tile = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), tileMaterial(tex, it.finish));
          tile.position.set(cx, cy, 0.03); tile.userData = { item: it, panelIdx: pi }; g.add(tile); tileMeshes.push(tile);
          if (st) {
            const sw = Math.min(isSlab ? 0.85 : 0.42, tw - 0.06), sh = sw * 96 / 512;
            const sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: st, transparent: true }));
            sm.position.set(cx + tw / 2 - sw / 2 - 0.02, cy - th / 2 + sh / 2 + 0.02, 0.035); g.add(sm);
          }
        }
        box(0.5, 0.05, 0.08, mat('#d4af37', { metalness: 1, roughness: 0.25 }), 0, 1.33, 0.06, g);
        content.add(g); panelObjs.push({ idx: pi, group: g });
      }
    };
    const ringGeo = new THREE.BufferGeometry().setFromPoints(new Array(new THREE.Vector3(-0.5, -0.5, 0), new THREE.Vector3(0.5, -0.5, 0), new THREE.Vector3(0.5, 0.5, 0), new THREE.Vector3(-0.5, 0.5, 0)));
    const ring = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: '#ffd24a' }));
    ring.visible = false;
    scene.add(ring);

    const selectTile = (key) => {
      const m = tileMeshes.find((t) => t.userData.item && t.userData.item.key === key && t.userData.panelIdx === activeRef.current);
      if (!m) { ring.visible = false; return; }
      m.add(ring);
      const pr = m.geometry.parameters;
      ring.scale.set(pr.width + 0.04, pr.height + 0.04, 1);
      ring.position.set(0, 0, 0.005);
      ring.visible = true;
    };
    api.current.select = selectTile;

    const keys = keysRef.current;
    let yaw = 0, pitch = 0, drag = false, moved = 0, lx = 0, ly = 0;
    const kd = (e) => { keys[e.key.toLowerCase()] = true; };
    const ku = (e) => { keys[e.key.toLowerCase()] = false; };
    const blur = () => { const ks = Object.keys(keys); for (let i = 0; i < ks.length; i++) keys[ks.at(i)] = false; };
    const pd = (e) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; };
    const pm = (e) => { if (!drag) return; const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * 0.004; pitch = Math.max(-1, Math.min(1, pitch - dy * 0.004)); lx = e.clientX; ly = e.clientY; };
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    const pu = (e) => {
      const was = drag; drag = false;
      if (!was || moved > 6) return;
      const r = ren.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, cam);
      const hit = ray.intersectObjects(tileMeshes.filter((t) => t.userData.panelIdx === activeRef.current), false).at(0);
      if (hit && hit.object.userData.item) setSelKey(hit.object.userData.item.key);
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    ren.domElement.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);

    const speak = () => {
      const g = GREET[gLangRef.current] || GREET.en; setSub(g.text);
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
          const u = new SpeechSynthesisUtterance(g.text); u.lang = g.lang; u.rate = 0.95;
          const v = safeArr(window.speechSynthesis.getVoices()).find((x) => x.lang && x.lang.toLowerCase().startsWith(g.lang.slice(0, 2).toLowerCase()));
          if (v) u.voice = v;
          window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
        }
      } catch {}
      setTimeout(() => { if (!disposed) setSub(''); }, 7000);
    };
    api.current.greet = speak;

    let doorK = 0, standT = 0, standing = false, greeted = false, last = performance.now();
    const lw = new THREE.Vector3();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const sp = (keys.shift ? 6 : 3) * dt, fx = Math.sin(yaw), fz = Math.cos(yaw);
      if (keys.w || keys.arrowup) { cam.position.x -= fx * sp; cam.position.z -= fz * sp; }
      if (keys.s || keys.arrowdown) { cam.position.x += fx * sp; cam.position.z += fz * sp; }
      if (keys.a || keys.arrowleft) { cam.position.x -= fz * sp; cam.position.z += fx * sp; }
      if (keys.d || keys.arrowright) { cam.position.x += fz * sp; cam.position.z -= fx * sp; }
      const insideX = Math.abs(cam.position.x) < 1.6;
      cam.position.x = Math.max(-11.2, Math.min(11.2, cam.position.x));
      cam.position.z = Math.max(-14.2, Math.min(22, cam.position.z));
      if (cam.position.z > 14.6 && cam.position.z < 15.4 && !insideX) cam.position.z = cam.position.z > 15 ? 15.4 : 14.6;
      cam.rotation.set(pitch, yaw, 0, 'YXZ');

      const dd = Math.hypot(cam.position.x, cam.position.z - 15);
      doorK += ((dd < 5.5 ? 1 : 0) - doorK) * Math.min(1, dt * 2.5);
      doorL.rotation.y = doorK * 1.55; doorR.rotation.y = -doorK * 1.55;

      lady.getWorldPosition(lw);
      const dl = Math.hypot(cam.position.x - lw.x, cam.position.z - lw.z);
      if (dl < 7.5 && cam.position.z < 15 && !greeted) { greeted = true; standing = true; setTimeout(() => { if (!disposed) speak(); }, 900); }
      if (dl > 12) { greeted = false; standing = false; }
      standT += ((standing ? 1 : 0) - standT) * Math.min(1, dt * 2.5);
      U.torso.position.y = -0.35 + 0.35 * standT; U.skirt.scale.y = 0.55 + 0.45 * standT; U.skirt.position.y = 0.52 - 0.12 * standT;
      chair.position.z = -1.0 - 0.3 * standT;
      const face = Math.max(-1.1, Math.min(1.1, Math.atan2(cam.position.x - lw.x, cam.position.z - lw.z)));
      lady.rotation.y += (face * standT - lady.rotation.y) * Math.min(1, dt * 4);
      const wave = standing && standT > 0.9 ? Math.sin(now / 170) * 0.22 : 0;
      U.armR.rotation.z = standT * 2.55 + wave; U.armL.rotation.z = -0.05 - standT * 0.05;

      const a = activeRef.current;
      for (let k = 0; k < panelObjs.length; k++) {
        const po = panelObjs.at(k);
        if (!po) continue;
        const d = po.idx - a;
        const tx = d === 0 ? 0 : d * 0.12 + (d > 0 ? 1.05 : -1.05);
        const tz = d === 0 ? 1.15 : -0.1;
        po.group.position.x += (tx - po.group.position.x) * Math.min(1, dt * 6);
        po.group.position.z += (tz - po.group.position.z) * Math.min(1, dt * 6);
      }
      ren.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => { const w = el.clientWidth, h = el.clientHeight || 480; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true; cancelAnimationFrame(raf);
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('resize', onResize);
      ren.domElement.removeEventListener('pointerdown', pd);
      disposeTree(scene); envRT.dispose(); pmrem.dispose(); ren.dispose();
      if (ren.domElement.parentNode === el) el.removeChild(ren.domElement);
      api.current = {};
    };
  }, new Array());
  useEffect(() => { if (api.current.buildDecor) api.current.buildDecor(racks); }, new Array(racks));
  useEffect(() => { if (api.current.buildRack) api.current.buildRack(flat); }, new Array(flat));
  useEffect(() => { if (api.current.applyLight) api.current.applyLight(lightMode); }, new Array(lightMode));
  useEffect(() => { if (api.current.select && selected) api.current.select(selected.key); }, new Array(selected && selected.key, safeIdx, flat));

  const next = () => setPanelIdx((i) => Math.min(Math.max(0, flat.length - 1), i + 1));
  const prev = () => setPanelIdx((i) => Math.max(0, i - 1));
  const swipe = useRef(0);
  const info = priceInfo(selected, qty, isExport);
  const order = () => {
    if (!selected) return;
    setCountdown(900);
    window.open(buildOrderUrl(factoryName, selected, qty, info), '_blank', 'noopener');
  };
  const hold = (k, v) => () => { keysRef.current[k] = v; };

  const chip = (on) => ({ padding: '6px 11px', borderRadius: 20, border: '1px solid #d4a84b', background: on ? '#d4a84b' : '#262117', color: on ? '#111' : '#eee', cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
  const nb = (dis) => ({ padding: '8px 14px', borderRadius: 10, border: 0, background: dis ? '#555' : '#d4a84b', color: dis ? '#ccc' : '#111', fontWeight: 800, cursor: dis ? 'default' : 'pointer', opacity: dis ? 0.6 : 1, fontSize: 12.5 });
  const pad = { width: 42, height: 42, borderRadius: 21, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer', touchAction: 'none' };
  const mins = String(Math.floor(countdown / 60)).padStart(2, '0');
  const secs = String(countdown % 60).padStart(2, '0');

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#14110c', display: 'flex', flexDirection: 'column', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#14110c', borderBottom: '1px solid #2b2418' }}>
        {onClose && <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: LIB.GOLD, fontSize: 22, cursor: 'pointer', fontWeight: 900 }}>←</button>}
        <b style={{ flex: 1, color: LIB.GOLD, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{factoryName}</b>
        <select value={gLang} onChange={(e) => setGLang(e.target.value)} style={{ padding: '5px 8px', borderRadius: 8, background: '#262117', color: '#fff', border: '1px solid #554830', fontSize: 12 }}>
          <option value="en">EN</option>
          <option value="gu">ગુજ</option>
          <option value="hi">हिं</option>
        </select>
        <button type="button" style={chip(false)} onClick={() => api.current.greet && api.current.greet()}>Voice</button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 10px', background: '#1c1810' }}>
        {availableSizes.map((s) => <button key={s} type="button" style={chip(filter === s)} onClick={() => setFilter(s)}>{s}</button>)}
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '4px 10px 6px', background: '#1c1810' }}>
        {Object.keys(LIGHTS).map((k) => <button key={k} type="button" style={chip(lightMode === k)} onClick={() => setLightMode(k)}>{LIGHTS[k].label}</button>)}
      </div>

      {countdown > 0 && (
        <div style={{ background: '#14532d', color: '#fff', padding: '6px 12px', fontSize: 12, fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Factory Order Dispatch Lock Active: {mins}:{secs}</span>
          <button type="button" onClick={() => setCountdown(0)} style={{ background: 'none', border: 'none', color: '#bbf7d0', fontWeight: 800, cursor: 'pointer' }}>✕</button>
        </div>
      )}

      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', background: '#222', cursor: 'grab', touchAction: 'none' }} />
        {err && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: 'rgba(0,0,0,.7)' }}>{err}</div>}
        {activePanel && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.72)', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 11.5, textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: LIB.GOLD }}>{activePanel.size_key} • Panel {safeIdx + 1}/{flat.length}</div>
            <div>{activePanel.is_slab ? 'Full Single Slab Display' : 'Tap any tile to select'}</div>
          </div>
        )}
        {sub && <div style={{ position: 'absolute', top: 54, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.82)', color: '#fff', padding: '8px 14px', borderRadius: 12, maxWidth: '88%', textAlign: 'center', fontSize: 12.5 }}>{sub}</div>}

        <div style={{ position: 'absolute', left: 8, bottom: 8, display: 'grid', gridTemplateColumns: '42px 42px 42px', gap: 3 }}>
          <span /><button type="button" style={pad} onPointerDown={hold('w', true)} onPointerUp={hold('w', false)} onPointerLeave={hold('w', false)}>W</button><span />
          <button type="button" style={pad} onPointerDown={hold('a', true)} onPointerUp={hold('a', false)} onPointerLeave={hold('a', false)}>A</button>
          <button type="button" style={pad} onPointerDown={hold('s', true)} onPointerUp={hold('s', false)} onPointerLeave={hold('s', false)}>S</button>
          <button type="button" style={pad} onPointerDown={hold('d', true)} onPointerUp={hold('d', false)} onPointerLeave={hold('d', false)}>D</button>
        </div>

        <div
          style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', gap: 6, alignItems: 'center', background: 'rgba(0,0,0,.65)', padding: '6px 8px', borderRadius: 12, touchAction: 'pan-y' }}
          onPointerDown={(e) => { swipe.current = e.clientX; }}
          onPointerUp={(e) => { const dx = e.clientX - swipe.current; if (dx < -50) next(); else if (dx > 50) prev(); }}
        >
          <button type="button" style={nb(safeIdx <= 0)} disabled={safeIdx <= 0} onClick={prev}>← Prev</button>
          <button type="button" style={nb(safeIdx >= flat.length - 1)} disabled={safeIdx >= flat.length - 1} onClick={next}>Next →</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', padding: '8px 10px', background: '#fff', color: '#14110c' }}>
        <div style={{ flex: 1, minWidth: 140 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>{selected ? `${selected.design_code || 'Design'} • ${selected.role || ''}` : 'Tap a tile'}</div>
          <div style={{ fontSize: 11, color: '#6b6354' }}>{selected ? `${selected.size || ''} • ${selected.finish || ''}` : ''} {info && info.total ? `• ${fmt(info.total, info.cur)}` : ''}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button type="button" style={nb(qty <= 1)} onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
          <span style={{ fontWeight: 800, fontSize: 13 }}>{qty} Box</span>
          <button type="button" style={nb(false)} onClick={() => setQty((q) => Math.min(9999, q + 1))}>+</button>
        </div>
        <button type="button" style={{ ...nb(!selected), background: selected ? '#1f8f4a' : '#777', color: '#fff', padding: '10px 14px' }} disabled={!selected} onClick={order}>Order</button>
      </div>
    </div>
  );
}
