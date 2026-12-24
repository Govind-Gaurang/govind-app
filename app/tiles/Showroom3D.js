'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, T, SPEECH, faceUrl, money, orderLink } from './lib';

const GREET = {
  en: (n) => `Welcome to ${n}. I am your showroom executive. Let me show you our sliding panels one by one.`,
  hi: (n) => `${n} में आपका स्वागत है। मैं आपकी शोरूम एक्ज़ीक्यूटिव हूँ। चलिए, एक-एक करके स्लाइडिंग पैनल देखते हैं।`,
  gu: (n) => `${n} માં આપનું સ્વાગત છે. હું તમારી શોરૂમ એક્ઝિક્યુટિવ છું. ચાલો, એક પછી એક સ્લાઇડિંગ પેનલ જોઈએ.`
};
const ROLES = ['LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR'];

const DEMO_PANELS = [
  { id: 'd1', panel_no: 1, label: '2x4 ft Carving Concept', items: [
    { id: 'i1', role: 'LIGHT', color: 0xf4efe6, tile_products: { name: 'Statuario White 2x4', finish: 'High-Glossy', tile_skus: [{ price_inr: 680, price_usd: 8.5 }] } },
    { id: 'i2', role: 'HIGHLIGHTER', color: 0xc59b27, tile_products: { name: 'Gold Vein Carving 2x4', finish: 'Carving', tile_skus: [{ price_inr: 760, price_usd: 9.5 }] } },
    { id: 'i3', role: 'DARK', color: 0x3b332b, tile_products: { name: 'Armani Brown 2x4', finish: 'High-Glossy', tile_skus: [{ price_inr: 710, price_usd: 8.9 }] } },
    { id: 'i4', role: 'FLOOR', color: 0xd8cfc2, tile_products: { name: 'Satvario Matt Floor 2x2', finish: 'Matt', tile_skus: [{ price_inr: 590, price_usd: 7.4 }] } }
  ]},
  { id: 'd2', panel_no: 2, label: '12x18 in Bathroom Concept', items: [
    { id: 'i5', role: 'LIGHT', color: 0xeef3f7, tile_products: { name: 'Aqua Wave Light 12x18', finish: 'Glossy', tile_skus: [{ price_inr: 340, price_usd: 4.2 }] } },
    { id: 'i6', role: 'HIGHLIGHTER', color: 0x2c6e91, tile_products: { name: 'Moroccan Blue HL 12x18', finish: '3D Elevation', tile_skus: [{ price_inr: 390, price_usd: 4.8 }] } },
    { id: 'i7', role: 'DARK', color: 0x1e3a4c, tile_products: { name: 'Oceanic Dark 12x18', finish: 'Glossy', tile_skus: [{ price_inr: 350, price_usd: 4.4 }] } },
    { id: 'i8', role: 'FLOOR', color: 0x7d8a92, tile_products: { name: 'Anti-Skid Bath 12x12', finish: 'Matt', tile_skus: [{ price_inr: 320, price_usd: 4.0 }] } }
  ]},
  { id: 'd3', panel_no: 3, label: '4x2 ft Double Charge Hall', items: [
    { id: 'i9', role: 'LIGHT', color: 0xf2e9dc, tile_products: { name: 'Crema Marfil 4x2', finish: 'Double Charge', tile_skus: [{ price_inr: 840, price_usd: 10.5 }] } },
    { id: 'i10', role: 'HIGHLIGHTER', color: 0x8f6b43, tile_products: { name: 'Onyx Bookmatch 4x2', finish: 'High-Glossy', tile_skus: [{ price_inr: 920, price_usd: 11.5 }] } },
    { id: 'i11', role: 'DARK', color: 0x2b2623, tile_products: { name: 'Nero Marquina 4x2', finish: 'Double Charge', tile_skus: [{ price_inr: 880, price_usd: 11.0 }] } },
    { id: 'i12', role: 'FLOOR', color: 0xe5dccf, tile_products: { name: 'Nano Ivory 2x2', finish: 'Double Charge', tile_skus: [{ price_inr: 620, price_usd: 7.8 }] } }
  ]},
  { id: 'd4', panel_no: 4, label: '16x16 in Heavy Parking', items: [
    { id: 'i13', role: 'LIGHT', color: 0xa8a39d, tile_products: { name: 'Cobble Stone Grey 16x16', finish: 'Rustic Punch', tile_skus: [{ price_inr: 460, price_usd: 5.8 }] } },
    { id: 'i14', role: 'HIGHLIGHTER', color: 0x8c583a, tile_products: { name: 'Terracotta Brick 16x16', finish: 'Rustic', tile_skus: [{ price_inr: 480, price_usd: 6.0 }] } },
    { id: 'i15', role: 'DARK', color: 0x454548, tile_products: { name: 'Basalt Black 16x16', finish: 'Full-Body', tile_skus: [{ price_inr: 510, price_usd: 6.4 }] } },
    { id: 'i16', role: 'FLOOR', color: 0x6c6b68, tile_products: { name: 'Heavy Duty 12mm 16x16', finish: 'Full-Body', tile_skus: [{ price_inr: 530, price_usd: 6.6 }] } }
  ]}
];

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
          g.userData = { i };
          add(B(1.95, 3.35, 0.06), iron, 0, 0, 0, g);
          add(B(0.06, 0.45, 0.14), M(GOLD, 0.3, 0.9), -1.0, 0, 0.05, g);
          const slots = {
            LIGHT: [-0.48, 0.82, 0.86, 1.24],
            HIGHLIGHTER: [0.48, 0.82, 0.86, 1.24],
            DARK: [-0.48, -0.58, 0.86, 1.32],
            FLOOR: [0.48, -0.58, 0.86, 1.32]
          };
          p.items.forEach((it) => {
            const prod = it.tile_products;
            const roleKey = String(it.role || '').toUpperCase();
            const s = slots[roleKey];
            if (!s) return;
            const glossy = /glossy|double|carv/i.test(prod?.finish || '');
            const m = new THREE.MeshPhysicalMaterial({ color: it.color || 0xe5e0d8, roughness: glossy ? 0.08 : 0.65, clearcoat: glossy ? 1 : 0, metalness: 0.05 });
            const u = faceUrl(prod || {});
            if (u) {
              loader.load(u, (tx) => {
                tx.colorSpace = THREE.SRGBColorSpace;
                tx.anisotropy = 8;
                m.map = tx;
                m.color.set(0xffffff);
                m.needsUpdate = true;
              });
            }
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
        cam.position.z = 13 - 8.2 * e;
        cam.lookAt(-0.2, 1.55, -2.5);
        const open = Math.min(1, Math.max(0, (t0 - 0.3) / 1.3));
        const a = open * 1.7;
        doorL.rotation.y = a;
        doorR.rotation.y = -a;

        const stand = Math.min(1, Math.max(0, (t0 - 1.5) / 1.0));
        ex.position.y = -0.35 + stand * 0.35;
        if (stand >= 1) {
          armR.rotation.z = -2.3 + Math.sin(t0 * 6) * 0.28;
          armL.rotation.z = 0.25;
        } else {
          armL.rotation.z = 0.3;
          armR.rotation.z = -0.3;
        }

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
      const pd = (e) => { sx = e.clientX; };
      const pu = (e) => {
        if (sx !== null && Math.abs(e.clientX - sx) > 50) api.current.swipe?.(e.clientX < sx ? 1 : -1);
        sx = null;
      };
      renderer.domElement.addEventListener('pointerdown', pd);
      renderer.domElement.addEventListener('pointerup', pu);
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
          o.geometry && o.geometry.dispose();
          [].concat(o.material || []).forEach((m) => { m.map && m.map.dispose(); m.dispose(); });
        });
        renderer.dispose();
        el.innerHTML = '';
      };
    })();
    return () => {
      stop = true;
      cleanup();
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => { if (ready) api.current.build?.(panels); }, [ready, panels]);
  useEffect(() => { if (api.current) api.current.active = idx; }, [idx]);
  useEffect(() => { api.current.light?.(light); }, [light, ready]);
  useEffect(() => { api.current.swipe = (d) => setIdx((i) => Math.min(panels.length - 1, Math.max(0, i + d))); }, [panels.length]);
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => speak(GREET[lang](factoryName)), 1800);
    return () => clearTimeout(id);
  }, [ready, lang, factoryName]);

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
