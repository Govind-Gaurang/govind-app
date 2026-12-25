'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, T, SPEECH, faceUrl, money, orderLink } from './lib';
import { loadTileTexture, stickerTexture } from './textures';
import { DEMO_RACKS, SIZE_FILTERS, racksFromSupabase } from './demoPanels';

const GREET = {
  en: (n) => `Welcome to ${n}. I am your showroom executive. Choose any size above and slide our panels one by one.`,
  hi: (n) => `${n} में आपका स्वागत है। मैं आपकी शोरूम एक्ज़ीक्यूटिव हूँ। ऊपर से साइज चुनें और एक-एक पैनल देखें।`,
  gu: (n) => `${n} માં આપનું સ્વાગત છે. હું તમારી શોરૂમ એક્ઝિક્યુટિવ છું. ઉપરથી સાઇઝ પસંદ કરો અને એક પછી એક પેનલ જુઓ.`
};

const SLOTS = {
  LIGHT: new Array(-0.48, 0.82, 0.86, 1.24),
  HIGHLIGHTER: new Array(0.48, 0.82, 0.86, 1.24),
  DARK: new Array(-0.48, -0.58, 0.86, 1.32),
  FLOOR: new Array(0.48, -0.58, 0.86, 1.32)
};

export default function Showroom3D({ factory, lang, country, onClose }) {
  const t = T[lang] || T.en;
  const mount = useRef(null);
  const api = useRef({});
  const safeDemo = Array.isArray(DEMO_RACKS) && DEMO_RACKS.length ? DEMO_RACKS : new Array();
  const safeFilters = Array.isArray(SIZE_FILTERS) ? SIZE_FILTERS : new Array('All Sizes');
  const [racks, setRacks] = useState(safeDemo);
  const [sizeFilter, setSizeFilter] = useState('All Sizes');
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
    const voices = window.speechSynthesis.getVoices() || new Array();
    const v = voices.find((x) => x.lang === u.lang && /female|woman|neerja|heera|swara|google/i.test(x.name)) || voices.find((x) => x.lang === u.lang);
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    if (!factory?.id) return;
    supabase.from('tile_racks')
      .select('*, tile_rack_panels(*, tile_rack_panel_items(*, tile_products(*, tile_skus(*), tile_media(*))))')
      .eq('factory_id', factory.id)
      .then(({ data }) => {
        if (Array.isArray(data) && data.length) {
          const liveRacks = (racksFromSupabase(data) || new Array()).filter((r) => Array.isArray(r.panels) && r.panels.length > 0);
          if (liveRacks.length) {
            const extraDemo = safeDemo.filter((d) => !liveRacks.some((lr) => lr.size_key === d.size_key));
            setRacks(liveRacks.concat(extraDemo));
          }
        }
      });
  }, [factory?.id]);

  const panels = useMemo(() => {
    const base = Array.isArray(racks) ? racks : new Array();
    const chosen = sizeFilter === 'All Sizes' ? base : base.filter((r) => r.size_key === sizeFilter);
    const out = new Array();
    (chosen || new Array()).forEach((r) => {
      (r.panels || new Array()).forEach((p) => {
        out.push({ ...p, size_key: r.size_key });
      });
    });
    return out.length ? out : (safeDemo.at(0)?.panels || new Array());
  }, [racks, sizeFilter]);

  useEffect(() => {
    setIdx(0);
  }, [sizeFilter]);
  useEffect(() => {
    let stop = false;
    let cleanup = () => {};
    const run = async () => {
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
      const cam = new THREE.PerspectiveCamera(62, W / H, 0.1, 100);
      cam.position.set(0, 1.7, 13);

      const M = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
      const add = (g, mt, x, y, z, parent = scene) => {
        const o = new THREE.Mesh(g, mt);
        o.position.set(x, y, z);
        parent.add(o);
        return o;
      };
      const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);

      add(B(16, 0.1, 20), new THREE.MeshPhysicalMaterial({ color: 0xdcd7cc, roughness: 0.12, clearcoat: 1, metalness: 0.1 }), 0, 0, 0);
      add(B(16, 4.2, 0.1), M(0xf1ede4), 0, 2.1, -10);
      add(B(0.1, 4.2, 20), M(0xf1ede4), -8, 2.1, 0);
      add(B(0.1, 4.2, 20), M(0xf1ede4), 8, 2.1, 0);
      add(B(16, 0.1, 20), M(0xffffff), 0, 4.2, 0);
      add(B(6.5, 4.2, 0.1), M(0xf1ede4), -4.75, 2.1, 10);
      add(B(6.5, 4.2, 0.1), M(0xf1ede4), 4.75, 2.1, 10);
      add(B(3, 1.1, 0.1), M(0x14110c), 0, 3.65, 10);

      const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fd8e6, transparent: true, opacity: 0.28, roughness: 0.02, metalness: 0.1 });
      const mkLeaf = (px, dir) => {
        const g = new THREE.Group();
        g.position.set(px, 0, 10);
        add(B(1.5, 3.1, 0.04), glass, dir * 0.75, 1.55, 0, g);
        add(B(0.05, 3.1, 0.07), M(GOLD, 0.3, 1), dir * 1.45, 1.55, 0, g);
        add(B(0.06, 0.5, 0.06), M(GOLD, 0.2, 1), dir * 1.2, 1.4, 0.06, g);
        scene.add(g);
        return g;
      };
      const doorL = mkLeaf(-1.5, 1);
      const doorR = mkLeaf(1.5, -1);

      add(B(2.2, 0.95, 0.72), M(0x3a2a1a, 0.4), -2.2, 0.47, 2.6);
      add(B(2.3, 0.06, 0.82), M(GOLD, 0.2, 1), -2.2, 0.98, 2.6);

      const ex = new THREE.Group();
      ex.position.set(-2.2, -0.35, 1.9);
      scene.add(ex);
      add(new THREE.CylinderGeometry(0.24, 0.34, 1.15, 20), M(0x9b1b30, 0.55), 0, 0.68, 0, ex);
      const sash = add(B(0.14, 0.72, 0.38), M(0xd4af37, 0.35, 0.4), -0.05, 1.0, 0.02, ex);
      sash.rotation.z = 0.35;
      const skin = M(0xd9a47c, 0.65);
      add(new THREE.SphereGeometry(0.15, 24, 24), skin, 0, 1.46, 0, ex);
      add(new THREE.SphereGeometry(0.165, 24, 24), M(0x120a08, 0.8), 0, 1.49, -0.04, ex);
      const armL = add(new THREE.CylinderGeometry(0.04, 0.035, 0.48, 8), skin, -0.3, 1.05, 0.08, ex);
      const armR = add(new THREE.CylinderGeometry(0.04, 0.035, 0.48, 8), skin, 0.3, 1.05, 0.08, ex);
      ex.rotation.y = Math.PI * 0.16;

      const bath = new THREE.Group();
      bath.position.set(-5.2, 0, -6.2);
      scene.add(bath);
      add(B(4.6, 3.2, 0.1), M(0xe8e2d5), 0, 1.6, -2.2, bath);
      add(B(0.1, 3.2, 4.4), M(0xe8e2d5), -2.25, 1.6, 0, bath);
      add(B(1.4, 0.75, 0.48), M(0x4b3320, 0.35), 1.0, 0.42, -1.9, bath);
      add(new THREE.CylinderGeometry(0.28, 0.22, 0.14, 20), M(0xffffff, 0.06), 1.0, 0.86, -1.85, bath);
      add(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshStandardMaterial({ color: 0xdff6ff, metalness: 0.95, roughness: 0.05 }), 1.0, 1.75, -2.14, bath);
      add(new THREE.CylinderGeometry(0.2, 0.16, 0.38, 18), M(0xffffff, 0.06), -0.9, 0.22, -1.75, bath);
      add(B(0.45, 0.45, 0.18), M(0xffffff, 0.06), -0.9, 0.62, -2.05, bath);
      const rack = new THREE.Group();
      rack.position.set(1.5, 0, -1.4);
      rack.rotation.y = -0.32;
      scene.add(rack);
      const iron = M(0x1c1c1f, 0.4, 0.9);
      const posts = new Array(new Array(-1.1, -0.45), new Array(1.1, -0.45), new Array(-1.1, 0.95), new Array(1.1, 0.95));
      posts.forEach((pt) => add(B(0.08, 3.6, 0.08), iron, pt.at(0), 1.8, pt.at(1), rack));
      add(B(2.3, 0.08, 1.5), iron, 0, 3.6, 0.25, rack);
      add(B(2.3, 0.08, 1.5), iron, 0, 0.05, 0.25, rack);

      const ceiling = new Array();
      new Array(-3.5, 0, 3.5).forEach((x) => {
        new Array(-5, 0, 5).forEach((z) => {
          add(B(1.4, 0.04, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), x, 4.12, z);
          const s = new THREE.SpotLight(0xffffff, 0, 14, 0.7, 0.5, 2);
          s.position.set(x, 4.05, z);
          s.target.position.set(x, 0, z);
          scene.add(s, s.target);
          ceiling.push(s);
        });
      });
      const amb = new THREE.AmbientLight(0xffffff, 1.05);
      const dir = new THREE.DirectionalLight(0xffffff, 1.4);
      dir.position.set(0, 4.0, 3.5);
      scene.add(amb, dir);

      const panelGroups = new Array();
      let buildToken = 0;
      api.current.build = async (list = new Array()) => {
        const myToken = ++buildToken;
        panelGroups.forEach((g) => {
          rack.remove(g);
          g.traverse((o) => {
            o.geometry?.dispose();
            o.material?.map?.dispose?.();
            o.material?.dispose?.();
          });
        });
        panelGroups.length = 0;
        let seed = 1;
        const safeList = Array.isArray(list) ? list : new Array();
        for (let i = 0; i < safeList.length; i++) {
          if (myToken !== buildToken) return;
          const p = safeList.at(i);
          const g = new THREE.Group();
          g.position.set(0, 1.85, 0.85 - i * 0.22);
          add(B(1.95, 3.35, 0.06), iron, 0, 0, 0, g);
          add(B(0.06, 0.45, 0.14), M(GOLD, 0.3, 0.9), -1.0, 0, 0.05, g);

          const items = Array.isArray(p?.items) ? p.items : new Array();
          for (let k = 0; k < items.length; k++) {
            const it = items.at(k);
            const roleKey = String(it?.role || '').toUpperCase();
            const s = SLOTS[roleKey];
            if (!s) continue;
            const prod = it?.tile_products || {};
            const texItem = { kind: it?.kind || 'marble-light', texture_url: it?.texture_url || faceUrl(prod) };
            const tex = await loadTileTexture(texItem, seed++);
            if (myToken !== buildToken) return;
            const fin = prod.finish || it?.finish || 'High-Glossy';
            const glossy = /glossy|double|carv|polish|crystal/i.test(fin);
            const m = new THREE.MeshPhysicalMaterial({ map: tex, color: 0xffffff, roughness: glossy ? 0.08 : 0.62, clearcoat: glossy ? 1 : 0, metalness: 0.05 });
            add(new THREE.PlaneGeometry(s.at(2), s.at(3)), m, s.at(0), s.at(1), 0.04, g);

            const code = prod.design_code || it?.design_code || `D-${100 + seed}`;
            const sz = p?.size_key || it?.size || '2x4 ft';
            const stTex = await stickerTexture(`${sz} • ${fin} • ${code}`);
            if (myToken !== buildToken) return;
            const stMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.14), new THREE.MeshBasicMaterial({ map: stTex, transparent: true }));
            stMesh.position.set(s.at(0), s.at(1) - s.at(3) * 0.5 + 0.1, 0.055);
            g.add(stMesh);
          }
          rack.add(g);
          panelGroups.push(g);
        }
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
        const walk = Math.min(1, Math.max(0, (t0 - 1.0) / 2.8));
        const e = walk * walk * (3 - 2 * walk);
        cam.position.z = 13 - 7.5 * e;
        cam.lookAt(-0.25, 1.55, -2.5);
        const a = Math.min(1, Math.max(0, (t0 - 0.3) / 1.3)) * 1.7;
        doorL.rotation.y = a;
        doorR.rotation.y = -a;
        const stand = Math.min(1, Math.max(0, (t0 - 1.4) / 1.0));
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
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      window.addEventListener('resize', onResize);
      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        scene.traverse((o) => {
          o.geometry?.dispose();
          new Array().concat(o.material || new Array()).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
        });
        renderer.dispose();
        el.innerHTML = '';
      };
    };
    run();
    return () => { stop = true; cleanup(); window.speechSynthesis?.cancel(); };
  }, []);

  useEffect(() => { if (ready) api.current.build?.(panels); }, [ready, panels]);
  useEffect(() => { if (api.current) api.current.active = idx; }, [idx]);
  useEffect(() => { api.current.light?.(light); }, [light, ready]);
  useEffect(() => { api.current.swipe = (d) => setIdx((i) => Math.min(panels.length - 1, Math.max(0, i + d))); }, [panels.length]);
  useEffect(() => {
    if (!ready) return;
    const fn = GREET[lang] || GREET.en;
    const id = setTimeout(() => speak(fn(factoryName)), 1800);
    return () => clearTimeout(id);
  }, [ready, lang, factoryName]);

  const cur = panels.at(idx);
  const lb = (k, l) => (
    <button key={k} type="button" onClick={() => setLight(k)}
      style={{ flex: 1, padding: '7px 4px', border: 'none', borderRadius: 8, fontSize: 10.5, fontWeight: 700, background: light === k ? GOLD : '#2a2a2a', color: light === k ? '#111' : '#ddd', cursor: 'pointer' }}>
      {l}
    </button>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#000', display: 'flex', flexDirection: 'column', color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#14110c' }}>
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: GOLD, fontSize: 22, cursor: 'pointer', fontWeight: 900 }}>←</button>
        <b style={{ flex: 1, color: GOLD, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{factoryName}</b>
        <button type="button" onClick={() => speak((GREET[lang] || GREET.en)(factoryName))}
          style={{ border: 'none', borderRadius: 14, padding: '6px 11px', background: '#2a2418', color: '#fff', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}>
          Executive Voice
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 10px', background: '#1c1810' }}>
        {safeFilters.map((sz) => (
          <button key={sz} type="button" onClick={() => setSizeFilter(sz)}
            style={{ whiteSpace: 'nowrap', border: `1px solid ${sizeFilter === sz ? GOLD : '#444'}`, background: sizeFilter === sz ? GOLD : '#262117', color: sizeFilter === sz ? '#111' : '#eee', borderRadius: 16, padding: '4px 11px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}>
            {sz}
          </button>
        ))}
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
                style={{ padding: '7px 10px', borderRadius: 8, border: 'none', opacity: idx === 0 ? 0.4 : 1, cursor: 'pointer', fontWeight: 700 }}>
                {t.prev}
              </button>
              <div style={{ flex: 1, textAlign: 'center', fontSize: 11.5 }}>
                <b>Panel {idx + 1}/{panels.length}</b> ({cur.size_key || cur.label}) · {(cur.items || new Array()).map((i) => `${i.role}: ${i.tile_products?.design_code || i.design_code}`).join(' | ')}
              </div>
              <button type="button" disabled={idx >= panels.length - 1} onClick={() => setIdx(idx + 1)}
                style={{ padding: '7px 10px', borderRadius: 8, border: 'none', background: GOLD, color: '#111', fontWeight: 800, opacity: idx >= panels.length - 1 ? 0.4 : 1, cursor: 'pointer' }}>
                {t.next}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 34, height: 34, borderRadius: 8, border: 'none', fontWeight: 800 }}>−</button>
              <b>{qty} {t.box}</b>
              <button type="button" onClick={() => setQty(qty + 1)} style={{ width: 34, height: 34, borderRadius: 8, border: 'none', fontWeight: 800 }}>+</button>
              <a target="_blank" rel="noreferrer"
                href={orderLink(`Order from ${factoryName} — Panel ${cur.panel_no || idx + 1} (${cur.size_key}): ${(cur.items || new Array()).map((i) => `${i.tile_products?.name || i.design_code} (${i.role}) ${money(i.tile_products?.tile_skus?.at(0), country, qty)}`).join('; ')} × ${qty} boxes each`)}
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
