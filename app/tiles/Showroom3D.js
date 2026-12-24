'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, T, SPEECH, faceUrl, money, orderLink } from './lib';
import { DEMO_PANELS } from './demoPanels';

const GREET = {
  en: (n) => `Welcome to ${n}. I am your showroom executive. Let me show you our sliding panels one by one.`,
  hi: (n) => `${n} में आपका स्वागत है। मैं आपकी शोरूम एक्ज़ीक्यूटिव हूँ। चलिए, एक-एक करके स्लाइडिंग पैनल देखते हैं।`,
  gu: (n) => `${n} માં આપનું સ્વાગત છે. હું તમારી શોરૂમ એક્ઝિક્યુટિવ છું. ચાલો, એક પછી એક સ્લાઇડિંગ પેનલ જોઈએ.`
};
const ROLES = ['LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR'];

export default function Showroom3D({ factory, lang, country, onClose }) {
  const t = T[lang] || T.en;
  const mount = useRef(null);
  const api = useRef({});
  const [panels, setPanels] = useState(DEMO_PANELS);
  const [idx, setIdx] = useState(0);
  const [light, setLight] = useState('cool');
  const [qty, setQty] = useState(10);
  const [ready, setReady] = useState(false);

  const factoryName = factory?.name || factory?.business_name || 'Govind Morbi Showroom';

  const speak = (txt) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = SPEECH[lang] || 'en-IN';
    u.pitch = 1.15;
    u.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang === u.lang && /female|woman|neerja|heera|swara|google/i.test(x.name))
      || voices.find((x) => x.lang === u.lang);
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    (async () => {
      const { data: racks } = await supabase.from('tile_racks').select('id').eq('factory_id', factory.id).limit(1);
      if (!racks?.length) return;
      const { data } = await supabase.from('tile_rack_panels')
        .select('id, panel_no, tile_rack_panel_items(id, role, tile_products(*, tile_skus(*), tile_media(*)))')
        .eq('rack_id', racks[0].id)
        .order('panel_no');
      if (data?.length) {
        setPanels(data.map((p) => {
          const raw = p.tile_rack_panel_items || [];
          return {
            ...p,
            items: ROLES.map((r) => raw.find((i) => String(i.role || '').toUpperCase() === r)).filter(Boolean)
          };
        }));
      }
    })();
  }, [factory.id]);

  useEffect(() => {
    let stop = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      if (stop || !mount.current) return;
      const el = mount.current;
      const W = el.clientWidth || 360;
      const H = el.clientHeight || 420;
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H);
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x15131a);
      const cam = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
      cam.position.set(0, 1.7, 13);
      const M = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
      const add = (g, mt, x, y, z, parent = scene) => {
        const o = new THREE.Mesh(g, mt);
        o.position.set(x, y, z);
        parent.add(o);
        return o;
      };
      const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);

      add(B(14, 0.1, 18), new THREE.MeshPhysicalMaterial({ color: 0xdcd7cc, roughness: 0.12, clearcoat: 1, metalness: 0.1 }), 0, 0, 0);
      add(B(14, 4, 0.1), M(0xf1ede4), 0, 2, -9);
      add(B(0.1, 4, 18), M(0xf1ede4), -7, 2, 0);
      add(B(0.1, 4, 18), M(0xf1ede4), 7, 2, 0);
      add(B(14, 0.1, 18), M(0xffffff), 0, 4, 0);
      add(B(5.5, 4, 0.1), M(0xf1ede4), -4.25, 2, 9);
      add(B(5.5, 4, 0.1), M(0xf1ede4), 4.25, 2, 9);
      add(B(3, 1, 0.1), M(0x14110c), 0, 3.5, 9);

      const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fd8e6, transparent: true, opacity: 0.28, roughness: 0.02, metalness: 0.1 });
      const mkLeaf = (px, dir) => {
        const g = new THREE.Group();
        g.position.set(px, 0, 9);
        add(B(1.5, 3, 0.04), glass, dir * 0.75, 1.5, 0, g);
        add(B(0.05, 3, 0.07), M(GOLD, 0.3, 1), dir * 1.45, 1.5, 0, g);
        add(B(0.06, 0.5, 0.06), M(GOLD, 0.2, 1), dir * 1.2, 1.4, 0.06, g);
        scene.add(g);
        return g;
      };
      const doorL = mkLeaf(-1.5, 1);
      const doorR = mkLeaf(1.5, -1);

      add(B(2.4, 0.95, 0.75), M(0x3a2a1a, 0.4), -2.2, 0.47, 2.2);
      add(B(2.5, 0.06, 0.85), M(GOLD, 0.2, 1), -2.2, 0.98, 2.2);

      const ex = new THREE.Group();
      ex.position.set(-2.2, -0.35, 1.55);
      scene.add(ex);
      add(new THREE.CylinderGeometry(0.26, 0.3, 0.9, 20), M(0xb0124a, 0.6), 0, 0.85, 0, ex);
      add(new THREE.SphereGeometry(0.16, 24, 24), M(0xe0ac8a, 0.7), 0, 1.48, 0, ex);
      add(new THREE.SphereGeometry(0.18, 24, 24), M(0x120a08, 0.8), 0, 1.51, -0.04, ex);
      const armL = add(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 8), M(0xe0ac8a), -0.32, 1.02, 0.1, ex);
      const armR = add(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 8), M(0xe0ac8a), 0.32, 1.02, 0.1, ex);
      ex.rotation.y = Math.PI * 0.22;

      const rack = new THREE.Group();
      rack.position.set(1.5, 0, -1.2);
      rack.rotation.y = -0.35;
      scene.add(rack);
      const iron = M(0x1c1c1f, 0.4, 0.9);
      [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.95], [1.1, 0.95]].forEach(([x, z]) => add(B(0.08, 3.6, 0.08), iron, x, 1.8, z, rack));
      add(B(2.3, 0.08, 1.5), iron, 0, 3.6, 0.25, rack);
      add(B(2.3, 0.08, 1.5), iron, 0, 0.05, 0.25, rack);
      const ceiling = [];
      [-3, 0, 3].forEach((x) => {
        [-5, 0, 5].forEach((z) => {
          add(B(1.4, 0.04, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), x, 3.93, z);
          const s = new THREE.SpotLight(0xffffff, 0, 14, 0.7, 0.5, 2);
          s.position.set(x, 3.9, z);
          s.target.position.set(x, 0, z);
          scene.add(s, s.target);
          ceiling.push(s);
        });
      });
      const amb = new THREE.AmbientLight(0xffffff, 1.05);
      const dir = new THREE.DirectionalLight(0xffffff, 1.4);
      dir.position.set(0, 3.8, 3);
      scene.add(amb, dir);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      const panelGroups = [];
      api.current.build = (list) => {
        panelGroups.forEach((g) => rack.remove(g));
        panelGroups.length = 0;
        list.forEach((p, i) => {
          const g = new THREE.Group();
          g.position.set(0, 1.85, 0.85 - i * 0.22);
          add(B(1.95, 3.35, 0.06), iron, 0, 0, 0, g);
          add(B(0.06, 0.45, 0.14), M(GOLD, 0.3, 0.9), -1.0, 0, 0.05, g);
          const slots = { LIGHT: [-0.48, 0.82, 0.86, 1.24], HIGHLIGHTER: [0.48, 0.82, 0.86, 1.24], DARK: [-0.48, -0.58, 0.86, 1.32], FLOOR: [0.48, -0.58, 0.86, 1.32] };
          p.items.forEach((it) => {
            const prod = it.tile_products;
            const s = slots[String(it.role || '').toUpperCase()];
            if (!s) return;
            const glossy = /glossy|double|carv/i.test(prod?.finish || '');
            const m = new THREE.MeshPhysicalMaterial({ color: it.color || 0xe5e0d8, roughness: glossy ? 0.08 : 0.65, clearcoat: glossy ? 1 : 0, metalness: 0.05 });
            const u = faceUrl(prod || {});
            if (u) loader.load(u, (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; m.map = tx; m.color.set(0xffffff); m.needsUpdate = true; });
            add(new THREE.PlaneGeometry(s[2], s[3]), m, s[0], s[1], 0.04, g);
          });
          rack.add(g);
          panelGroups.push(g);
        });
      };
      api.current.light = (mode) => {
        const c = mode === 'warm' ? 0xffb45a : mode === 'spot' ? 0xffffff : 0xeaf4ff;
        amb.color.set(c);
        dir.color.set(c);
        amb.intensity = mode === 'spot' ? 0.2 : mode === 'warm' ? 0.75 : 1.05;
        dir.intensity = mode === 'spot' ? 0.12 : mode === 'warm' ? 1.0 : 1.6;
        ceiling.forEach((s) => { s.intensity = mode === 'spot' ? 150 : 0; s.color.set(0xfff6e0); });
      };
      api.current.active = 0;
      api.current.light('cool');

      const clock = new THREE.Clock();
      let raf;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const t0 = clock.getElapsedTime();
        const walk = Math.min(1, Math.max(0, (t0 - 1.1) / 3.0));
        const e = walk * walk * (3 - 2 * walk);
        cam.position.z = 13 - 7.8 * e;
        cam.lookAt(-0.3, 1.55, -2.5);
        const a = Math.min(1, Math.max(0, (t0 - 0.3) / 1.3)) * 1.7;
        doorL.rotation.y = a;
        doorR.rotation.y = -a;
        const stand = Math.min(1, Math.max(0, (t0 - 1.5) / 1.0));
        ex.position.y = -0.35 + stand * 0.35;
        armR.rotation.z = stand >= 1 ? -2.3 + Math.sin(t0 * 6) * 0.28 : -0.3;
        armL.rotation.z = stand >= 1 ? 0.25 : 0.3;
        panelGroups.forEach((g, i) => {
          const act = i === api.current.active;
          g.position.x += ((act ? -1.85 : 0) - g.position.x) * 0.09;
          g.position.z += ((act ? 1.05 : 0.85 - i * 0.22) - g.position.z) * 0.09;
        });
        renderer.render(scene, cam);
      };
      loop();
      setReady(true);

      let sx = null;
      renderer.domElement.addEventListener('pointerdown', (e) => { sx = e.clientX; });
      renderer.domElement.addEventListener('pointerup', (e) => {
        if (sx !== null && Math.abs(e.clientX - sx) > 50) api.current.swipe?.(e.clientX < sx ? 1 : -1);
        sx = null;
      });
      const onResize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      window.addEventListener('resize', onResize);
      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        scene.traverse((o) => { o.geometry && o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { m.map && m.map.dispose(); m.dispose(); }); });
        renderer.dispose();
        el.innerHTML = '';
      };
    })();
    return () => { stop = true; cleanup(); window.speechSynthesis?.cancel(); };
  }, []);

  useEffect(() => { if (ready) api.current.build?.(panels); }, [ready, panels]);
  useEffect(() => { if (api.current) api.current.active = idx; }, [idx]);
  useEffect(() => { api.current.light?.(light); }, [light, ready]);
  useEffect(() => { api.current.swipe = (d) => setIdx((i) => Math.min(panels.length - 1, Math.max(0, i + d))); }, [panels.length]);
  useEffect(() => { if (!ready) return; const id = setTimeout(() => speak(GREET[lang](factoryName)), 1800); return () => clearTimeout(id); }, [ready, lang, factoryName]);

  const cur = panels[idx];
  const lb = (k, l) => (
    <button key={k} type="button" onClick={() => setLight(k)}
      style={{ flex: 1, padding: '8px 4px', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 700, background: light === k ? GOLD : '#2a2a2a', color: light === k ? '#111' : '#ddd', cursor: 'pointer' }}>
      {l}
    </button>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#000', display: 'flex', flexDirection: 'column', color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, background: '#14110c' }}>
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: GOLD, fontSize: 22, cursor: 'pointer', fontWeight: 900 }}>←</button>
        <b style={{ flex: 1, color: GOLD, fontSize: 14 }}>{factoryName}</b>
        <button type="button" onClick={() => speak(GREET[lang](factoryName))}
          style={{ border: 'none', borderRadius: 14, padding: '6px 12px', background: '#2a2418', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          Executive Voice
        </button>
      </div>
      <div ref={mount} style={{ flex: 1, minHeight: 0, touchAction: 'pan-y' }} />
      <div style={{ background: '#14110c', padding: 10 }}>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          {lb('cool', 'Cool White Daylight')}
          {lb('warm', 'Warm Yellow 3000K')}
          {lb('spot', 'Showroom Spotlight')}
        </div>
        {cur ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <button type="button" disabled={idx === 0} onClick={() => setIdx(idx - 1)}
                style={{ padding: '8px 10px', borderRadius: 8, border: 'none', opacity: idx === 0 ? 0.4 : 1, cursor: 'pointer' }}>
                {t.prev}
              </button>
              <div style={{ flex: 1, textAlign: 'center', fontSize: 12 }}>
                <b>Panel {idx + 1}/{panels.length}</b> {cur.label ? `(${cur.label})` : ''} · {cur.items.map((i) => `${i.role}: ${i.tile_products?.name}`).join(' | ')}
              </div>
              <button type="button" disabled={idx >= panels.length - 1} onClick={() => setIdx(idx + 1)}
                style={{ padding: '8px 10px', borderRadius: 8, border: 'none', background: GOLD, color: '#111', fontWeight: 800, opacity: idx >= panels.length - 1 ? 0.4 : 1, cursor: 'pointer' }}>
                {t.next}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 34, height: 34, borderRadius: 8, border: 'none', fontWeight: 800 }}>−</button>
              <b>{qty} {t.box}</b>
              <button type="button" onClick={() => setQty(qty + 1)} style={{ width: 34, height: 34, borderRadius: 8, border: 'none', fontWeight: 800 }}>+</button>
              <a target="_blank" rel="noreferrer"
                href={orderLink(`Order from ${factoryName} — Panel ${cur.panel_no}: ${cur.items.map((i) => `${i.tile_products?.name} (${i.role}) ${money(i.tile_products?.tile_skus?.[0], country, qty)}`).join('; ')} × ${qty} boxes each`)}
                style={{ flex: 1, textAlign: 'center', textDecoration: 'none', padding: 10, borderRadius: 8, fontWeight: 700, fontSize: 13, color: '#fff', background: 'linear-gradient(90deg,#ff9f00,#fb641b)' }}>
                {t.order}
              </a>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
