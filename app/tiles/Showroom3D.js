'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { supabase } from '../../lib/supabase';
import * as LIB from './lib';
import { buildShell, buildDecorGroups } from './showroomScene';
import { buildRackFrame, populateRackPanels, createSelectionRing, updateSelectionRing, updatePopOut } from './showroomRacks';
import RoomModal from './RoomModal';
import {
  DEMO_RACKS, SIZE_FILTERS, ROOM_TYPES, DEFAULT_SQFT_PER_BOX, WASTAGE_PCT,
  safeArr, flattenPanels, racksFromSupabase, calcBoxes, bestFor,
  sizeLabelOf, sizeKeyOf, SIZE_INFO, itemTitle, toRoomProduct,
} from './demoPanels';

const GREET = {
  en: { text: 'Welcome to the Morbi Ceramic showroom. Tap any tile to pull it out, fit in your room, or calculate boxes.', lang: 'en-IN' },
  gu: { text: 'નમસ્તે! મોરબી સિરામિક શોરૂમમાં આપનું સ્વાગત છે. કોઈ પણ ટાઇલ પર ટચ કરીને બહાર ઉતારો, રૂમમાં જુઓ અને બોક્સ ગણો.', lang: 'gu-IN' },
  hi: { text: 'नमस्ते! मोरबी सिरेमिक शोरूम में आपका स्वागत है। किसी भी टाइल को छूकर बाहर निकालें, रूम में देखें और बॉक्स गिनें।', lang: 'hi-IN' },
};

const LIGHTS = {
  daylight: { label: 'Cool White Daylight', bg: '#e8eef2', hemi: 1.35, dir: 1.8, color: '#ffffff' },
  warm: { label: 'Warm Yellow 3000K', bg: '#f2e5d2', hemi: 1.15, dir: 1.4, color: '#ffd296' },
  spot: { label: 'Showroom Spotlight', bg: '#2b2520', hemi: 0.65, dir: 2.2, color: '#fff2d6' },
};

const normLang = (l) => (/gu|ગુ/i.test(String(l)) ? 'gu' : /hi|हि/i.test(String(l)) ? 'hi' : 'en');
const fmt = (n, cur) => (n == null || !isFinite(n) ? '-' : cur === 'USD' ? '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 }));

function buildOrderUrl(factoryName, item, qty, info, isExport, extra) {
  const ex = extra || {};
  const lines = new Array(
    `Order from ${factoryName}: ${itemTitle(item)} (${item.design_code || '-'})`,
    `Size: ${sizeLabelOf(sizeKeyOf(item.size))} | Finish: ${item.finish || '-'}`,
    `Boxes: ${qty}` + (ex.area ? ` | Room: ${ex.roomType}, ${Math.round(ex.area)} sq ft` : ''),
    info && info.total ? `Total: ${fmt(info.total, info.cur)}${isExport ? ' (Export USD)' : ' (incl. 18% GST)'}` : 'Price on request'
  );
  const text = lines.join('\n');
  if (typeof LIB.orderLink === 'function') return LIB.orderLink(text);
  return `https://wa.me{encodeURIComponent(text)}`;
}
export default function Showroom3D({ factory, racks: propRacks, lang = 'en', country = 'IN', onClose }) {
  const isExport = !/in/i.test(String(country));
  const mountRef = useRef(null);
  const api = useRef({});
  const [racks, setRacks] = useState(Array.isArray(propRacks) && propRacks.length ? propRacks : DEMO_RACKS);
  const [filter, setFilter] = useState('2x4 ft');
  const [lightMode, setLightMode] = useState('daylight');
  const [panelIdx, setPanelIdx] = useState(0);
  const [selKey, setSelKey] = useState('');
  const [popOn, setPopOn] = useState(true);
  const [qty, setQty] = useState(10);
  const [sub, setSub] = useState('');
  const [gLang, setGLang] = useState(normLang(lang));
  const [calcOpen, setCalcOpen] = useState(false);
  const [roomType, setRoomType] = useState('Living Hall');
  const [lenFt, setLenFt] = useState(ROOM_TYPES['Living Hall'].len);
  const [widFt, setWidFt] = useState(ROOM_TYPES['Living Hall'].wid);
  const [roomOpen, setRoomOpen] = useState(false);

  const factoryName = factory?.name || factory?.business_name || 'Govind Morbi Showroom';

  useEffect(() => {
    if (!factory?.id) return;
    supabase.from('tile_racks')
      .select('*, tile_rack_panels(*, tile_rack_panel_items(*, tile_products(*, tile_skus(*), tile_media(*))))')
      .eq('factory_id', factory.id)
      .then(({ data }) => {
        const mapped = racksFromSupabase(data);
        if (mapped.length) setRacks(mapped);
      });
  }, [factory?.id]);

  const flat = useMemo(() => flattenPanels(racks, filter), [racks, filter]);
  const safeIdx = Math.min(panelIdx, Math.max(0, flat.length - 1));
  const activePanel = flat.at(safeIdx) || null;
  const items = safeArr(activePanel && activePanel.items);
  const selected = items.find((i) => i.key === selKey) || items.at(0) || null;

  const activeRef = useRef(0); activeRef.current = safeIdx;
  const popRef = useRef(''); popRef.current = popOn && selKey ? selKey : '';
  const gLangRef = useRef(gLang); gLangRef.current = gLang;
  const keysRef = useRef({});
  useEffect(() => { setPanelIdx(0); setSelKey(''); }, [filter]);
  useEffect(() => { setSelKey(''); }, [safeIdx]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    let disposed = false, raf = 0;
    const W = el.clientWidth || 360, H = el.clientHeight || 480;
    const ren = new THREE.WebGLRenderer({ antialias: true });
    ren.setSize(W, H);
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(ren.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(ren);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const cam = new THREE.PerspectiveCamera(62, W / H, 0.1, 100);
    cam.position.set(0, 1.75, 17.5);

    const hemi = new THREE.HemisphereLight('#ffffff', '#c8c0b0', 1.35);
    const dir = new THREE.DirectionalLight('#ffffff', 1.8);
    dir.position.set(4, 8, 6);
    const rackSpot = new THREE.PointLight('#ffffff', 45, 14);
    rackSpot.position.set(4.2, 3.2, 0.5);
    scene.add(hemi, dir, rackSpot);

    api.current.applyLight = (mode) => {
      const L = LIGHTS[mode] || LIGHTS.daylight;
      hemi.intensity = L.hemi;
      dir.intensity = L.dir;
      dir.color.set(L.color);
      rackSpot.color.set(L.color);
      scene.background = new THREE.Color(L.bg);
    };
    api.current.applyLight(lightMode);

    const { doorL, doorR, lady, chair } = buildShell(scene);
    const slabGroup = new THREE.Group();
    const bathGroup = new THREE.Group();
    const rackGroup = new THREE.Group();
    scene.add(slabGroup, bathGroup, rackGroup);

    const content = buildRackFrame(rackGroup);
    const panelObjs = new Array();
    const tileMeshes = new Array();
    const ring = createSelectionRing(scene);

    api.current.buildDecor = (r) => buildDecorGroups(slabGroup, bathGroup, r);
    api.current.buildRack = (f) => populateRackPanels(content, f, activeRef.current, panelObjs, tileMeshes);
    api.current.select = (k) => updateSelectionRing(ring, tileMeshes, k, activeRef.current);

    const speak = () => {
      const g = GREET[gLangRef.current] || GREET.en;
      setSub(g.text);
      try {
        if (window.speechSynthesis) {
          const u = new SpeechSynthesisUtterance(g.text);
          u.lang = g.lang;
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(u);
        }
      } catch {}
      setTimeout(() => { if (!disposed) setSub(''); }, 6000);
    };
    api.current.greet = speak;

    const keys = keysRef.current;
    let yaw = 0, pitch = 0, drag = false, moved = 0, lx = 0, ly = 0, introT = 0, manual = false, greeted = false, standT = 0, doorK = 0, last = performance.now();
    const pd = (e) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; };
    const pm = (e) => { if (!drag) return; manual = true; const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * 0.004; pitch = Math.max(-0.8, Math.min(0.8, pitch - dy * 0.004)); lx = e.clientX; ly = e.clientY; };
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    const pu = (e) => {
      const was = drag; drag = false;
      if (!was || moved > 6) return;
      const r = ren.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, cam);
      const hit = ray.intersectObjects(tileMeshes.filter((t) => t.userData.panelIdx === activeRef.current), false).at(0);
      if (hit && hit.object.userData.item) { setSelKey(hit.object.userData.item.key); setPopOn(true); }
    };
    ren.domElement.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      introT += dt;
      const sp = 3.5 * dt, fx = Math.sin(yaw), fz = Math.cos(yaw);
      if (keys.w) { manual = true; cam.position.x -= fx * sp; cam.position.z -= fz * sp; }
      if (keys.s) { manual = true; cam.position.x += fx * sp; cam.position.z += fz * sp; }
      if (keys.a) { manual = true; cam.position.x -= fz * sp; cam.position.z += fx * sp; }
      if (keys.d) { manual = true; cam.position.x += fz * sp; cam.position.z -= fx * sp; }

      if (!manual && introT < 2.6) {
        const p = Math.min(1, introT / 2.3);
        const e = p * p * (3 - 2 * p);
        cam.position.x = 4.2 * e;
        cam.position.z = 17.5 - 16.2 * e;
      }
      cam.rotation.set(pitch, yaw, 0, 'YXZ');

      doorK += ((introT < 2.4 ? 1 : 0) - doorK) * Math.min(1, dt * 4);
      doorL.rotation.y = doorK * 1.55;
      doorR.rotation.y = -doorK * 1.55;

      if (introT > 1.2 && !greeted) { greeted = true; setTimeout(() => { if (!disposed) speak(); }, 400); }
      standT += ((greeted ? 1 : 0) - standT) * Math.min(1, dt * 3);
      lady.userData.torso.position.y = -0.35 + 0.35 * standT;
      chair.position.z = -1.0 - 0.3 * standT;

      const a = activeRef.current;
      for (let k = 0; k < panelObjs.length; k++) {
        const po = panelObjs.at(k);
        if (!po) continue;
        const d = po.idx - a;
        const tx = d === 0 ? 0 : d * 0.12 + (d > 0 ? 1.05 : -1.05);
        const tz = d === 0 ? 1.15 : -0.1;
        po.group.position.x += (tx - po.group.position.x) * Math.min(1, dt * 7);
        po.group.position.z += (tz - po.group.position.z) * Math.min(1, dt * 7);
      }
      updatePopOut(tileMeshes, popRef.current, a, dt);
      ren.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      ren.dispose();
      el.innerHTML = '';
    };
  }, new Array());
  useEffect(() => { api.current.buildDecor?.(racks); }, new Array(racks));
  useEffect(() => { api.current.buildRack?.(flat); }, new Array(flat));
  useEffect(() => { api.current.applyLight?.(lightMode); }, new Array(lightMode));
  useEffect(() => { if (selected) api.current.select?.(selected.key); }, new Array(selected && selected.key, safeIdx, flat));

  const unit = selected ? Number(isExport ? selected.price_usd : selected.price_inr) : null;
  const subTotal = unit ? unit * qty : null;
  const gst = subTotal && !isExport ? Math.round(subTotal * 0.18 * 100) / 100 : 0;
  const total = subTotal ? subTotal + gst : null;
  const cur = isExport ? 'USD' : 'INR';
  const info = { unit, sub: subTotal, gst, total, cur };

  const sizeKey = sizeKeyOf(selected && selected.size);
  const sizeInfo = SIZE_INFO[sizeKey] || null;
  const sqftPerBox = Number(selected && selected.sqft_per_box) > 0 ? Number(selected.sqft_per_box) : DEFAULT_SQFT_PER_BOX;
  const calc = calcBoxes({ lengthFt: lenFt, widthFt: widFt, sqftPerBox, wastagePct: WASTAGE_PCT });

  const pullOut = () => {
    if (!selected) return;
    if (!selKey) { setSelKey(selected.key); setPopOn(true); return; }
    setPopOn((v) => !v);
  };
  const applyCalc = () => { if (calc.boxes > 0) setQty(Math.min(9999, calc.boxes)); };
  const pickRoom = (name) => { setRoomType(name); const r = ROOM_TYPES[name]; if (r) { setLenFt(r.len); setWidFt(r.wid); } };
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : 0; };
  const order = () => {
    if (!selected) return;
    window.open(buildOrderUrl(factoryName, selected, qty, info, isExport, { roomType, area: calc.area }), '_blank', 'noopener');
  };

  const chip = (on) => ({ padding: '6px 11px', borderRadius: 20, border: '1px solid #d4a84b', background: on ? '#d4a84b' : '#262117', color: on ? '#111' : '#eee', cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
  const nb = (dis) => ({ padding: '8px 12px', borderRadius: 10, border: 0, background: dis ? '#555' : '#d4a84b', color: dis ? '#ccc' : '#111', fontWeight: 800, cursor: dis ? 'default' : 'pointer', opacity: dis ? 0.6 : 1, fontSize: 12 });
  const hold = (k, v) => () => { keysRef.current[k] = v; };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#14110c', display: 'flex', flexDirection: 'column', color: '#fff', fontFamily: 'system-ui, sans-serif', overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#14110c' }}>
        {onClose && <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: LIB.GOLD, fontSize: 22, cursor: 'pointer', fontWeight: 900 }}>←</button>}
        <b style={{ flex: 1, color: LIB.GOLD, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{factoryName}</b>
        <select value={gLang} onChange={(e) => setGLang(e.target.value)} style={{ padding: '5px 8px', borderRadius: 8, background: '#262117', color: '#fff', border: '1px solid #554830', fontSize: 12 }}>
          <option value="en">EN</option>
          <option value="gu">ગુજ</option>
          <option value="hi">हिं</option>
        </select>
        <button type="button" style={chip(false)} onClick={() => api.current.greet?.()}>Voice</button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 10px', background: '#1c1810' }}>
        {SIZE_FILTERS.map((s) => <button key={s} type="button" style={chip(filter === s)} onClick={() => setFilter(s)}>{sizeLabelOf(s)}</button>)}
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '4px 10px 6px', background: '#1c1810' }}>
        {Object.keys(LIGHTS).map((k) => <button key={k} type="button" style={chip(lightMode === k)} onClick={() => setLightMode(k)}>{LIGHTS[k].label}</button>)}
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 300 }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', background: '#222', touchAction: 'none' }} />
        {flat.length === 0 && (
          <div style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.78)', color: '#fff', padding: '10px 16px', borderRadius: 10, fontSize: 13, textAlign: 'center' }}>
            This showroom has no tiles in this size yet. Choose another size tab.
          </div>
        )}
        {sizeInfo && sizeInfo.note ? (
          <div style={{ position: 'absolute', top: 8, left: 8, background: '#8a5a12', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 11.5, fontWeight: 700 }}>{sizeInfo.note}</div>
        ) : null}
        {activePanel && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.76)', padding: '5px 10px', borderRadius: 8, fontSize: 11.5, textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: LIB.GOLD }}>{sizeLabelOf(activePanel.size_key)} • Panel {safeIdx + 1}/{flat.length}</div>
            <div>Tap any tile to pull out &amp; inspect</div>
          </div>
        )}
        {sub && <div style={{ position: 'absolute', top: 54, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.84)', padding: '8px 14px', borderRadius: 12, maxWidth: '88%', textAlign: 'center', fontSize: 12.5 }}>{sub}</div>}

        <div style={{ position: 'absolute', left: 8, bottom: 8, display: 'grid', gridTemplateColumns: '38px 38px 38px', gap: 3 }}>
          <span /><button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('w', true)} onPointerUp={hold('w', false)}>W</button><span />
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('a', true)} onPointerUp={hold('a', false)}>A</button>
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('s', true)} onPointerUp={hold('s', false)}>S</button>
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('d', true)} onPointerUp={hold('d', false)}>D</button>
        </div>

        <div style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', gap: 6, background: 'rgba(0,0,0,.7)', padding: '6px 8px', borderRadius: 12 }}>
          <button type="button" style={nb(safeIdx <= 0)} disabled={safeIdx <= 0} onClick={() => setPanelIdx((i) => Math.max(0, i - 1))}>← Prev</button>
          <button type="button" style={nb(safeIdx >= flat.length - 1)} disabled={safeIdx >= flat.length - 1} onClick={() => setPanelIdx((i) => Math.min(flat.length - 1, i + 1))}>Next →</button>
        </div>
      </div>
      <div style={{ background: '#fff', color: '#14110c', padding: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 8 }}>
          <div style={{ flex: '1 1 200px' }}>
            <div style={{ fontSize: 10.5, color: '#6b6354', fontWeight: 700 }}>SELECTED TILE</div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>{selected ? itemTitle(selected) : 'Tap a tile to inspect it'}</div>
            {selected && (
              <div style={{ fontSize: 11.5, color: '#3d3526', lineHeight: 1.45 }}>
                <div>Code: <b>{selected.design_code || '-'}</b> | Finish: <b>{selected.finish || '-'}</b></div>
                <div>Size: <b>{sizeLabelOf(sizeKey)}</b></div>
                <div>Best for: <b style={{ color: '#0b6b4f' }}>{bestFor(selected, sizeKey)}</b></div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" style={nb(qty <= 1)} onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
            <span style={{ minWidth: 74, textAlign: 'center', fontWeight: 800, fontSize: 13 }}>{qty} Boxes</span>
            <button type="button" style={nb(false)} onClick={() => setQty((q) => Math.min(9999, q + 1))}>+</button>
          </div>
          <div style={{ flex: '1 1 180px', fontSize: 12 }}>
            {info && info.unit ? (
              <div>
                <div>{fmt(info.unit, info.cur)}/box × {qty} = <b>{fmt(info.sub, info.cur)}</b></div>
                {!isExport ? <div style={{ color: '#6b6354' }}>GST 18%: {fmt(info.gst, info.cur)} | Total: <b>{fmt(info.total, info.cur)}</b></div> : <div style={{ color: '#6b6354' }}>Export USD</div>}
                <div style={{ color: '#6b6354' }}>Coverage: {(sqftPerBox * qty).toFixed(1)} sq ft</div>
              </div>
            ) : <div style={{ color: '#6b6354' }}>Price on request</div>}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button type="button" style={nb(!selected)} disabled={!selected} onClick={pullOut}>{popOn && selKey ? 'Push Back Tile' : 'Pull Out Tile'}</button>
          <button type="button" style={{ ...nb(!selected), background: selected ? '#1a56db' : '#777', color: '#fff' }} disabled={!selected} onClick={() => setRoomOpen(true)}>Fit in Room / Wall</button>
          <button type="button" style={{ ...nb(false), background: calcOpen ? '#444' : '#6b4e1d', color: '#fff' }} onClick={() => setCalcOpen((v) => !v)}>{calcOpen ? 'Close Box Calculator' : 'Box Calculator'}</button>
          <button type="button" style={{ ...nb(!selected), background: selected ? '#1f8f4a' : '#777', color: '#fff', padding: '8px 16px' }} disabled={!selected} onClick={order}>Order on WhatsApp</button>
        </div>

        {calcOpen && (
          <div style={{ borderTop: '1px solid #e5e0d6', marginTop: 10, background: '#faf7f0', borderRadius: 8, padding: 10 }}>
            <div style={{ fontWeight: 800, marginBottom: 6, fontSize: 13 }}>Box Calculator</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {Object.keys(ROOM_TYPES).map((r) => <button key={r} type="button" style={chip(roomType === r)} onClick={() => pickRoom(r)}>{r}</button>)}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                <div>Length (ft)</div>
                <input type="number" min="0" value={lenFt} onChange={(e) => setLenFt(num(e.target.value))} style={{ width: 76, padding: 6, borderRadius: 6, border: '1px solid #cfc8b8' }} />
              </div>
              <span style={{ fontWeight: 800, marginTop: 14 }}>×</span>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                <div>Width (ft)</div>
                <input type="number" min="0" value={widFt} onChange={(e) => setWidFt(num(e.target.value))} style={{ width: 76, padding: 6, borderRadius: 6, border: '1px solid #cfc8b8' }} />
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.5 }}>
                <div>Area: <b>{calc.area.toFixed(1)} sq ft</b> (+{WASTAGE_PCT}% = <b>{calc.withWaste.toFixed(1)} sq ft</b>)</div>
                <div>Required boxes ({calc.per} sq ft/box): <b>{calc.boxes}</b></div>
              </div>
              <button type="button" style={{ ...nb(calc.boxes <= 0), background: calc.boxes > 0 ? '#1f8f4a' : '#777', color: '#fff' }} disabled={calc.boxes <= 0} onClick={applyCalc}>Use {calc.boxes} boxes</button>
            </div>
          </div>
        )}
      </div>

      {roomOpen && selected ? <RoomModal product={toRoomProduct(selected)} onClose={() => setRoomOpen(false)} /> : null}
    </div>
  );
}
