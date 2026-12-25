'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { supabase } from '../../lib/supabase';
import * as LIB from './lib';
import { DEMO_RACKS, safeArr, flattenPanels, racksFromSupabase, usageFor } from './demoPanels';
import { buildShell, buildDecorGroups } from './showroomScene';
import { buildRackFrame, populateRackPanels, createSelectionRing, updateSelectionRing } from './showroomRacks';
import RoomModal from './RoomModal';

const GREET = {
  en: { text: 'Welcome to the Morbi Ceramic showroom. Tap any tile on the panel to pull it out, check room view, or calculate boxes.', lang: 'en-IN' },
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

export default function Showroom3D({ factory, racks: propRacks, lang = 'en', country = 'IN', onClose }) {
  const isExport = !/in/i.test(String(country));
  const mountRef = useRef(null);
  const api = useRef({});
  const [racks, setRacks] = useState(Array.isArray(propRacks) && propRacks.length ? propRacks : DEMO_RACKS);
  const [filter, setFilter] = useState('600x1200 mm (2x4 ft)');
  const [lightMode, setLightMode] = useState('daylight');
  const [panelIdx, setPanelIdx] = useState(0);
  const [selKey, setSelKey] = useState('');
  const [pulledOut, setPulledOut] = useState(false);
  const [qty, setQty] = useState(10);
  const [sub, setSub] = useState('');
  const [gLang, setGLang] = useState(normLang(lang));
  const [countdown, setCountdown] = useState(0);
  const [showCalc, setShowCalc] = useState(false);
  const [roomType, setRoomType] = useState('Living Hall');
  const [roomL, setRoomL] = useState(12);
  const [roomW, setRoomW] = useState(14);
  const [tryRoomProd, setTryRoomProd] = useState(null);

  const factoryName = factory?.name || factory?.business_name || 'Govind Morbi Showroom';

  useEffect(() => {
    if (!factory?.id) return;
    supabase.from('tile_racks')
      .select('*, tile_rack_panels(*, tile_rack_panel_items(*, tile_products(*, tile_skus(*), tile_media(*))))')
      .eq('factory_id', factory.id)
      .then(({ data }) => {
        const mapped = racksFromSupabase(data);
        if (mapped.length) {
          const extra = DEMO_RACKS.filter((d) => !mapped.some((m) => m.size_key === d.size_key));
          setRacks(mapped.concat(extra));
        }
      });
  }, [factory?.id]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const availableSizes = useMemo(() => {
    const list = Array.from(new Set(safeArr(racks).map((r) => r.size_key).filter(Boolean)));
    list.push('All Sizes');
    return list;
  }, [racks]);

  const flat = useMemo(() => flattenPanels(racks, filter), [racks, filter]);
  const safeIdx = Math.min(panelIdx, Math.max(0, flat.length - 1));
  const activePanel = flat.at(safeIdx) || null;
  const items = safeArr(activePanel && activePanel.items);
  const selected = items.find((i) => i.key === selKey) || items.at(0) || null;

  const activeRef = useRef(0); activeRef.current = safeIdx;
  const pullRef = useRef(false); pullRef.current = pulledOut;
  const gLangRef = useRef(gLang); gLangRef.current = gLang;
  const keysRef = useRef({});
  useEffect(() => { setPanelIdx(0); setSelKey(''); setPulledOut(false); }, [filter]);
  useEffect(() => { setPulledOut(false); }, [safeIdx]);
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
      if (hit && hit.object.userData.item) setSelKey(hit.object.userData.item.key);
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
      const pullZ = pullRef.current ? 2.55 : 1.15;
      for (let k = 0; k < panelObjs.length; k++) {
        const po = panelObjs.at(k);
        if (!po) continue;
        const d = po.idx - a;
        const tx = d === 0 ? 0 : d * 0.12 + (d > 0 ? 1.05 : -1.05);
        const tz = d === 0 ? pullZ : -0.1;
        po.group.position.x += (tx - po.group.position.x) * Math.min(1, dt * 7);
        po.group.position.z += (tz - po.group.position.z) * Math.min(1, dt * 7);
      }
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
  const total = subTotal ? (isExport ? subTotal : Math.round(subTotal * 1.18)) : null;
  const cur = isExport ? 'USD' : 'INR';
  const order = () => {
    if (!selected) return;
    setCountdown(900);
    const txt = `Order from ${factoryName}: ${selected.name || selected.design_code} (${selected.design_code}) | ${selected.size} | ${selected.finish} | ${qty} boxes | Total ${fmt(total, cur)}`;
    window.open(typeof LIB.orderLink === 'function' ? LIB.orderLink(txt) : `https://wa.me{encodeURIComponent(txt)}`, '_blank', 'noopener');
  };

  const areaSqft = Math.max(1, Number(roomL) || 0) * Math.max(1, Number(roomW) || 0);
  const perBox = Number(selected?.sqft_per_box) || 15.5;
  const calcBoxes = Math.ceil((areaSqft * 1.1) / perBox);

  const chip = (on) => ({ padding: '6px 11px', borderRadius: 20, border: '1px solid #d4a84b', background: on ? '#d4a84b' : '#262117', color: on ? '#111' : '#eee', cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
  const nb = (dis) => ({ padding: '8px 12px', borderRadius: 10, border: 0, background: dis ? '#555' : '#d4a84b', color: dis ? '#ccc' : '#111', fontWeight: 800, cursor: dis ? 'default' : 'pointer', opacity: dis ? 0.6 : 1, fontSize: 12 });
  const hold = (k, v) => () => { keysRef.current[k] = v; };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#14110c', display: 'flex', flexDirection: 'column', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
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
        {availableSizes.map((s) => <button key={s} type="button" style={chip(filter === s)} onClick={() => setFilter(s)}>{s}</button>)}
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '4px 10px 6px', background: '#1c1810' }}>
        {Object.keys(LIGHTS).map((k) => <button key={k} type="button" style={chip(lightMode === k)} onClick={() => setLightMode(k)}>{LIGHTS[k].label}</button>)}
      </div>

      {countdown > 0 && (
        <div style={{ background: '#14532d', color: '#fff', padding: '6px 12px', fontSize: 12, fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>
          <span>Factory Dispatch Lock: {String(Math.floor(countdown / 60)).padStart(2, '0')}:{String(countdown % 60).padStart(2, '0')}</span>
          <button type="button" onClick={() => setCountdown(0)} style={{ background: 'none', border: 'none', color: '#bbf7d0', fontWeight: 800 }}>✕</button>
        </div>
      )}
      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', background: '#222', touchAction: 'none' }} />
        {activePanel && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.76)', padding: '5px 10px', borderRadius: 8, fontSize: 11.5, textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: LIB.GOLD }}>{activePanel.size_key} • Panel {safeIdx + 1}/{flat.length}</div>
            <div>{activePanel.is_slab ? 'Full Single Slab Display' : 'Tap any tile to select'}</div>
          </div>
        )}
        {sub && <div style={{ position: 'absolute', top: 54, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.84)', padding: '8px 14px', borderRadius: 12, maxWidth: '88%', textAlign: 'center', fontSize: 12.5 }}>{sub}</div>}

        <div style={{ position: 'absolute', left: 8, bottom: 8, display: 'grid', gridTemplateColumns: '38px 38px 38px', gap: 3 }}>
          <span /><button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('w', true)} onPointerUp={hold('w', false)}>W</button><span />
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('a', true)} onPointerUp={hold('a', false)}>A</button>
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('s', true)} onPointerUp={hold('s', false)}>S</button>
          <button type="button" style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid #fff', background: 'rgba(0,0,0,.55)', color: '#fff' }} onPointerDown={hold('d', true)} onPointerUp={hold('d', false)}>D</button>
        </div>

        <div style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', gap: 5, background: 'rgba(0,0,0,.7)', padding: '6px 8px', borderRadius: 12 }}>
          <button type="button" style={nb(false)} onClick={() => setPulledOut((p) => !p)}>{pulledOut ? 'Push Back' : 'Pull Out Tile'}</button>
          <button type="button" style={nb(safeIdx <= 0)} disabled={safeIdx <= 0} onClick={() => setPanelIdx((i) => Math.max(0, i - 1))}>←</button>
          <button type="button" style={nb(safeIdx >= flat.length - 1)} disabled={safeIdx >= flat.length - 1} onClick={() => setPanelIdx((i) => Math.min(flat.length - 1, i + 1))}>→</button>
        </div>
      </div>

      {showCalc && selected && (
        <div style={{ background: '#1c1810', color: '#fff', padding: '10px 12px', borderTop: `1px solid ${LIB.GOLD}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <b style={{ color: LIB.GOLD, fontSize: 13 }}>Room &amp; Box Calculator ({selected.name || selected.design_code})</b>
            <button type="button" onClick={() => setShowCalc(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 16, fontWeight: 800 }}>✕</button>
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 8 }}>
            {new Array('Living Hall', 'Kitchen', 'Bathroom', 'Bedroom', 'Parking').map((rm) => (
              <button key={rm} type="button" onClick={() => setRoomType(rm)} style={chip(roomType === rm)}>{rm}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 12 }}>Length (ft): <input type="number" value={roomL} onChange={(e) => setRoomL(e.target.value)} style={{ width: 52, padding: 4, borderRadius: 6, border: 0 }} /></label>
            <label style={{ fontSize: 12 }}>Width (ft): <input type="number" value={roomW} onChange={(e) => setRoomW(e.target.value)} style={{ width: 52, padding: 4, borderRadius: 6, border: 0 }} /></label>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#bbf7d0' }}>{roomType}: {areaSqft} sq.ft = {calcBoxes} Boxes (+10% wastage)</span>
            <button type="button" style={nb(false)} onClick={() => { setQty(calcBoxes); setShowCalc(false); }}>Apply {calcBoxes} Boxes</button>
            <button type="button" style={{ ...nb(false), background: '#2563eb', color: '#fff' }} onClick={() => setTryRoomProd({ name: selected.name || selected.design_code, finish: selected.finish, size_label: selected.size, tile_media: selected.texture_url ? new Array({ url: selected.texture_url }) : new Array() })}>Try in {roomType}</button>
          </div>
        </div>
      )}

      <div style={{ padding: '8px 10px', background: '#fff', color: '#14110c' }}>
        {selected && (
          <div style={{ marginBottom: 6 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900 }}>{selected.name || selected.design_code} ({selected.design_code}) • {selected.role}</div>
            <div style={{ fontSize: 11.5, color: '#0b6b4f', fontWeight: 700 }}>Best For: {selected.usage || usageFor(selected.size, selected.role)}</div>
            <div style={{ fontSize: 11.5, color: '#555' }}>{selected.size} • {selected.finish} {total ? `• Total: ${fmt(total, cur)}` : ''}</div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button type="button" style={{ ...nb(false), background: '#14110c', color: LIB.GOLD }} onClick={() => setShowCalc((s) => !s)}>Room &amp; Box Calc</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginLeft: 'auto' }}>
            <button type="button" style={nb(qty <= 1)} onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
            <span style={{ fontWeight: 800, fontSize: 12.5 }}>{qty} Box</span>
            <button type="button" style={nb(false)} onClick={() => setQty((q) => Math.min(9999, q + 1))}>+</button>
          </div>
          <button type="button" style={{ ...nb(!selected), background: selected ? '#1f8f4a' : '#777', color: '#fff', padding: '9px 14px' }} disabled={!selected} onClick={order}>Order</button>
        </div>
      </div>

      {tryRoomProd && <RoomModal product={tryRoomProd} onClose={() => setTryRoomProd(null)} />}
    </div>
  );
}
