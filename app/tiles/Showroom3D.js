'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { supabase } from '../../lib/supabase';
import { useCurrency } from '../../lib/currency';
import * as LIB from './lib';
import { arr } from './itemUtils';
import { buildShell, buildDecorGroups } from './showroomScene';
import {
  buildRackFrame,
  populateRackPanels,
  createSelectionRing,
  updateSelectionRing,
  updatePopOut,
} from './showroomRacks';
import RoomModal from './RoomModal';
import CurrencySwitcher from './CurrencySwitcher';
import PriceBlock from './PriceBlock';
import AskAIDrawer from './AskAIDrawer';
import AddToHouseModal from './AddToHouseModal';
import WholeHouse3DModal from './WholeHouse3DModal';
import LiveVideoHelpModal from './LiveVideoHelpModal';
import { useHousePlan } from './housePlanStore';
import { trackActivity } from './track';
import {
  DEMO_RACKS,
  SIZE_FILTERS,
  ROOM_TYPES,
  DEFAULT_SQFT_PER_BOX,
  WASTAGE_PCT,
  safeArr,
  flattenPanels,
  racksFromSupabase,
  calcBoxes,
  bestFor,
  sizeLabelOf,
  sizeKeyOf,
  SIZE_INFO,
  itemTitle,
  toRoomProduct,
} from './demoPanels';
import {
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

THREE.ColorManagement.enabled = true;

const GREET = {
  en: {
    text:
      'Welcome to the Morbi Ceramic showroom. Tap any tile to pull it out, shortlist samples, or build your 3D house.',
    lang: 'en-IN',
  },
  gu: {
    text:
      'નમસ્તે! મોરબી સિરામિક શોરૂમમાં આપનું સ્વાગત છે. કોઈ પણ ટાઇલ પર ટચ કરીને બહાર ઉતારો, નમૂના શોર્ટલિસ્ટ કરો અને 3D ઘર બનાવો.',
    lang: 'gu-IN',
  },
  hi: {
    text:
      'नमस्ते! मोरबी सिरेमिक शोरूम में आपका स्वागत है। किसी भी टाइल को छूकर बाहर निकालें, सैंपल चुनें और अपना 3D घर बनाएं।',
    lang: 'hi-IN',
  },
};

const LIGHTS = {
  daylight: {
    label: 'Daylight',
    bg: '#dfe6ec',
    hemi: 1.0,
    dir: 1.05,
    spot: 13,
    color: '#ffffff',
  },
  warm: {
    label: 'Warm',
    bg: '#e8d8c2',
    hemi: 0.9,
    dir: 0.92,
    spot: 12,
    color: '#ffd9a8',
  },
  spot: {
    label: 'Spot',
    bg: '#221d18',
    hemi: 0.62,
    dir: 1.2,
    spot: 17,
    color: '#fff2d6',
  },
};

const FINISH_TABS = [
  { key: 'all', label: 'All Finishes' },
  { key: 'gvt', label: 'GVT' },
  { key: 'pgvt', label: 'PGVT' },
  { key: 'gloss', label: 'High-Glossy' },
  { key: 'carving', label: 'Carving' },
  { key: 'sugar', label: 'Sugar' },
  { key: 'matt', label: 'Matt' },
  { key: 'rustic', label: 'Rustic' },
  { key: 'elevation', label: 'Elevation' },
  { key: 'parking', label: 'Parking' },
];

function matchFinish(it, key) {
  if (key === 'all') return true;

  const t = [it && it.finish, it && it.body_type, it && it.kind, it && it.name]
    .join(' ')
    .toLowerCase();

  if (key === 'gvt') return /(^|[^p])gvt/.test(t);
  if (key === 'pgvt') return /pgvt/.test(t);
  if (key === 'gloss') return /gloss|polish|mirror/.test(t);
  if (key === 'carving') return /carving|gold|vein/.test(t);
  if (key === 'sugar') return /sugar|satin|lappato/.test(t);
  if (key === 'matt') return /matt/.test(t);
  if (key === 'rustic') return /rustic/.test(t);
  if (key === 'elevation') return /elevation|facade|front/.test(t);
  if (key === 'parking') return /parking|outdoor|anti.?skid|faliyu|heavy|paver/.test(t);

  return true;
}

function panelsFor(racks, size, finishKey) {
  const base = flattenPanels(racks, size);

  if (finishKey === 'all') return base;

  return base
    .map((p) => ({
      ...p,
      items: safeArr(p.items).filter((it) => matchFinish(it, finishKey)),
    }))
    .filter((p) => p.items.length > 0);
}

function startSize(initialSize) {
  const s = initialSize ? sizeKeyOf(initialSize) : '2x4 ft';
  return arr(SIZE_FILTERS).indexOf(s) >= 0 ? s : '2x4 ft';
}

const normLang = (l) =>
  /gu|ગુ/i.test(String(l)) ? 'gu' : /hi|हि/i.test(String(l)) ? 'hi' : 'en';

export default function Showroom3D({
  factory,
  racks: propRacks,
  lang = 'en',
  initialDesignCode,
  initialSize,
  onClose,
}) {
  const { code, setCode, rates, live } = useCurrency();
  const house = useHousePlan();
  const mountRef = useRef(null);
  const api = useRef({});

  const [racks, setRacks] = useState(
    Array.isArray(propRacks) && propRacks.length ? propRacks : DEMO_RACKS
  );
  const [filter, setFilter] = useState(startSize(initialSize));
  const [finishTab, setFinishTab] = useState('all');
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
  const [aiOpen, setAiOpen] = useState(false);
  const [bookView, setBookView] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [houseOpen, setHouseOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);

  const factoryName =
    (factory && (factory.name || factory.business_name)) || 'Govind Morbi Showroom';

  useEffect(() => {
    if (!factory || !factory.id) return;

    supabase
      .from('tile_racks')
      .select(
        '*, tile_rack_panels(*, tile_rack_panel_items(*, tile_products(*, tile_skus(*), tile_media(*))))'
      )
      .eq('factory_id', factory.id)
      .then(({ data }) => {
        const mapped = racksFromSupabase(data);
        if (mapped.length) setRacks(mapped);
      });
  }, [factory && factory.id]);

  const flat = useMemo(
    () => panelsFor(racks, filter, finishTab),
    [racks, filter, finishTab]
  );

  function chooseSize(size) {
    if (finishTab !== 'all' && panelsFor(racks, size, finishTab).length === 0) {
      setFinishTab('all');
    }
    setFilter(size);
  }

  useEffect(() => {
    if (
      finishTab !== 'all' &&
      flat.length === 0 &&
      flattenPanels(racks, filter).length > 0
    ) {
      setFinishTab('all');
    }
  }, [flat, finishTab, racks, filter]);

  const safeIdx = Math.min(panelIdx, Math.max(0, flat.length - 1));
  const activePanel = flat[safeIdx] || null;
  const items = safeArr(activePanel && activePanel.items);
  const selected = items.find((i) => i.key === selKey) || items[0] || null;

  useEffect(() => {
    if (!initialDesignCode || !flat.length) return;

    const q = String(initialDesignCode).toLowerCase();

    for (let i = 0; i < flat.length; i++) {
      const hit = safeArr(flat[i].items).find(
        (x) => String(x.design_code || '').toLowerCase() === q
      );

      if (hit) {
        setPanelIdx(i);
        setSelKey(hit.key);
        setPopOn(true);
        break;
      }
    }
  }, [initialDesignCode, flat]);

  const activeRef = useRef(0);
  activeRef.current = safeIdx;

  const popRef = useRef('');
  popRef.current = popOn && selKey ? selKey : '';

  const gLangRef = useRef(gLang);
  gLangRef.current = gLang;

  const keysRef = useRef({});

  useEffect(() => {
    setPanelIdx(0);
    setSelKey('');
  }, [filter, finishTab]);

  useEffect(() => {
    setSelKey('');
  }, [safeIdx]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;

    let disposed = false;
    let raf = 0;

    const W = el.clientWidth || 360;
    const H = el.clientHeight || 480;

    const ren = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });

    ren.setSize(W, H);
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ren.outputColorSpace = THREE.SRGBColorSpace;
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.08;
    ren.domElement.style.imageRendering = 'auto';
    el.appendChild(ren.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTS.daylight.bg);

    const pmrem = new THREE.PMREMGenerator(ren);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const cam = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
    cam.position.set(0, 1.75, 17.5);

    const clampCamera = () => {
      cam.position.x = Math.max(-11.2, Math.min(11.2, cam.position.x));
      cam.position.z = Math.max(-14.2, Math.min(13.8, cam.position.z));
      cam.position.y = Math.max(1.45, Math.min(2.15, cam.position.y));
    };

    const onResize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 2 || h < 2) return;
      ren.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };

    let ro = null;

    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(el);
    }

    const hemi = new THREE.HemisphereLight('#ffffff', '#c8c0b0', 1.0);
    const dir = new THREE.DirectionalLight('#ffffff', 1.05);
    dir.position.set(4, 8, 6);

    const rackSpot = new THREE.PointLight('#ffffff', 13, 15);
    rackSpot.position.set(4.2, 3.2, 0.5);
    scene.add(hemi, dir, rackSpot);

    api.current.applyLight = (mode) => {
      const L = LIGHTS[mode] || LIGHTS.daylight;
      hemi.intensity = L.hemi;
      dir.intensity = L.dir;
      rackSpot.intensity = L.spot || 13;
      dir.color.set(L.color);
      rackSpot.color.set(L.color);
      scene.background = new THREE.Color(L.bg);
    };

    api.current.applyLight(lightMode);
    api.current.clampCamera = clampCamera;

    const { doorL, doorR, lady, chair } = buildShell(scene);
    const slabGroup = new THREE.Group();
    const bathGroup = new THREE.Group();
    const rackGroup = new THREE.Group();
    scene.add(slabGroup, bathGroup, rackGroup);

    const content = buildRackFrame(rackGroup);
    const panelObjs = [];
    const tileMeshes = [];
    const ring = createSelectionRing(scene);

    api.current.buildDecor = (r) => buildDecorGroups(slabGroup, bathGroup, r);
    api.current.buildRack = (f) =>
      populateRackPanels(content, f, activeRef.current, panelObjs, tileMeshes);
    api.current.select = (k) =>
      updateSelectionRing(ring, tileMeshes, k, activeRef.current);

    const speak = (msgText) => {
      const g = GREET[gLangRef.current] || GREET.en;
      const t = msgText || g.text;
      setSub(t);

      if (!msgText) {
        try {
          if (window.speechSynthesis) {
            const u = new SpeechSynthesisUtterance(t);
            u.lang = g.lang;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(u);
          }
        } catch (e) {}
      }

      setTimeout(() => {
        if (!disposed) setSub('');
      }, 5500);
    };

    api.current.greet = speak;

    const keys = keysRef.current;

    let yaw = 0;
    let pitch = 0;
    let drag = false;
    let moved = 0;
    let lx = 0;
    let ly = 0;
    let introT = 0;
    let manual = false;
    let greeted = false;
    let standT = 0;
    let doorK = 0;
    let last = performance.now();

    api.current.zoom = (d) => {
      cam.position.z = Math.max(6, Math.min(13.5, cam.position.z + d));
      clampCamera();
      manual = true;
    };

    const pd = (e) => {
      drag = true;
      moved = 0;
      lx = e.clientX;
      ly = e.clientY;
    };

    const pm = (e) => {
      if (!drag) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      moved += Math.abs(dx) + Math.abs(dy);

      if (moved > 10) {
        manual = true;
        yaw -= dx * 0.004;
        pitch = Math.max(-0.8, Math.min(0.8, pitch - dy * 0.004));
      }

      lx = e.clientX;
      ly = e.clientY;
    };

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const pu = (e) => {
      const was = drag;
      drag = false;
      if (!was || moved > 10) return;

      const r = ren.domElement.getBoundingClientRect();
      mouse.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );

      ray.setFromCamera(mouse, cam);

      const hit = ray.intersectObjects(
        tileMeshes.filter((t) => t.userData.panelIdx === activeRef.current),
        false
      )[0];

      if (hit && hit.object.userData.item) {
        setSelKey(hit.object.userData.item.key);
        setPopOn(true);
        trackActivity(factory, hit.object.userData.item, 'select');
      }
    };

    ren.domElement.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      introT += dt;

      const sp = 3.5 * dt;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);

      if (keys.w) {
        manual = true;
        cam.position.x -= fx * sp;
        cam.position.z -= fz * sp;
      }

      if (keys.s) {
        manual = true;
        cam.position.x += fx * sp;
        cam.position.z += fz * sp;
      }

      if (keys.a) {
        manual = true;
        cam.position.x -= fz * sp;
        cam.position.z += fx * sp;
      }

      if (keys.d) {
        manual = true;
        cam.position.x += fz * sp;
        cam.position.z -= fx * sp;
      }

      if (keys.w || keys.s || keys.a || keys.d) {
        clampCamera();
      }

      if (!manual && introT < 2.6) {
        const p = Math.min(1, introT / 2.3);
        const e = p * p * (3 - 2 * p);
        cam.position.x = 4.2 * e;
        cam.position.z = 17.5 - 16.2 * e;
      }

      clampCamera();
      cam.rotation.set(pitch, yaw, 0, 'YXZ');

      doorK += ((introT < 2.4 ? 1 : 0) - doorK) * Math.min(1, dt * 4);
      doorL.rotation.y = doorK * 1.55;
      doorR.rotation.y = -doorK * 1.55;

      if (introT > 1.2 && !greeted) {
        greeted = true;
        setTimeout(() => {
          if (!disposed) speak();
        }, 400);
      }

      standT += ((greeted ? 1 : 0) - standT) * Math.min(1, dt * 3);
      lady.userData.torso.position.y = -0.35 + 0.35 * standT;
      chair.position.z = -1.0 - 0.3 * standT;

      const a = activeRef.current;

      for (let k = 0; k < panelObjs.length; k++) {
        const po = panelObjs[k];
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
      if (ro) ro.disconnect();

      ren.domElement.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);

      try {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (e) {}

      const seen = new Set();

      scene.traverse((o) => {
        if (o.geometry && o.geometry.dispose) o.geometry.dispose();

        const mats = Array.isArray(o.material)
          ? o.material
          : o.material
          ? [o.material]
          : [];

        mats.forEach((m) => {
          if (!m || seen.has(m)) return;
          seen.add(m);

          Object.keys(m).forEach((k) => {
            const v = m[k];
            if (v && v.isTexture && v.dispose) v.dispose();
          });

          if (m.dispose) m.dispose();
        });
      });

      if (scene.environment && scene.environment.dispose) {
        scene.environment.dispose();
      }

      pmrem.dispose();
      ren.dispose();

      if (ren.forceContextLoss) ren.forceContextLoss();

      el.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    if (api.current.buildDecor) api.current.buildDecor(racks);
  }, [racks]);

  useEffect(() => {
    if (api.current.buildRack) api.current.buildRack(flat);
  }, [flat]);

  useEffect(() => {
    if (api.current.applyLight) api.current.applyLight(lightMode);
  }, [lightMode]);

  useEffect(() => {
    if (selected && api.current.select) api.current.select(selected.key);
  }, [selected && selected.key, safeIdx, flat]);

  const sizeKey = sizeKeyOf(selected && selected.size);
  const sizeInfo = SIZE_INFO[sizeKey] || null;

  const sqftPerBox =
    Number(selected && selected.sqft_per_box) > 0
      ? Number(selected.sqft_per_box)
      : DEFAULT_SQFT_PER_BOX;

  const calc = calcBoxes({
    lengthFt: lenFt,
    widthFt: widFt,
    sqftPerBox,
    wastagePct: WASTAGE_PCT,
  });

  const roomProd = useMemo(
    () => (selected ? toRoomProduct(selected) : null),
    [selected]
  );

  const shortlistArr = arr(house.shortlist);

  const shortlisted = !!(
    roomProd &&
    shortlistArr.some(
      (x) =>
        String(x.id) === String(roomProd.id) &&
        x.design_code === (roomProd.design_code || '')
    )
  );

  function toggleShortlist() {
    if (!roomProd) return;

    if (shortlisted) {
      house.removeFromShortlist(roomProd);
      if (api.current.greet) {
        api.current.greet(
          'Removed from Sample Tray (' +
            Math.max(0, shortlistArr.length - 1) +
            '/20).'
        );
      }
      return;
    }

    const res = house.addToShortlist(roomProd, factory);

    if (res === 'full') {
      if (api.current.greet) {
        api.current.greet(
          'Sample Tray is full (20/20). Remove one sample to add another.'
        );
      }
      return;
    }

    trackActivity(factory, selected, 'shortlist');

    if (api.current.greet) {
      api.current.greet(
        'Added to Sample Tray (' +
          (shortlistArr.length + 1) +
          '/20). Open Fit in Room to compare live!'
      );
    }
  }

  const pullOut = () => {
    if (!selected) return;

    if (!selKey) {
      setSelKey(selected.key);
      setPopOn(true);
      trackActivity(factory, selected, 'pull_out');
      return;
    }

    const next = !popOn;
    setPopOn(next);

    if (next) trackActivity(factory, selected, 'pull_out');
  };

  const applyCalc = () => {
    if (calc.boxes > 0) {
      setQty(Math.min(9999, calc.boxes));
      trackActivity(factory, selected, 'calc_boxes', {
        boxes: calc.boxes,
        roomType,
        area: calc.area,
      });
    }
  };

  const pickRoom = (name) => {
    setRoomType(name);
    const r = ROOM_TYPES[name];
    if (r) {
      setLenFt(r.len);
      setWidFt(r.wid);
    }
  };

  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  const aiContext = selected
    ? `Factory: ${factoryName}; Design: ${itemTitle(selected)} (${
        selected.design_code || ''
      }); Size: ${sizeLabelOf(sizeKey)}; Finish: ${
        selected.finish || '-'
      }; Room: ${roomType} ${lenFt}x${widFt} ft; Calculated boxes: ${calc.boxes}`
    : `Factory: ${factoryName}; No tile selected yet.`;

  const chip = (on) => ({
    flex: '0 0 auto',
    padding: '5px 10px',
    borderRadius: 20,
    border: '1px solid #d4a84b',
    background: on ? '#d4a84b' : '#262117',
    color: on ? '#111' : '#eee',
    cursor: 'pointer',
    fontSize: 11.5,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  });

  const nb = (dis) => ({
    padding: '8px 10px',
    borderRadius: 9,
    border: 0,
    background: dis ? '#555' : '#d4a84b',
    color: dis ? '#ccc' : '#111',
    fontWeight: 800,
    cursor: dis ? 'default' : 'pointer',
    opacity: dis ? 0.6 : 1,
    fontSize: 11.5,
  });

  const ctrl = {
    width: 38,
    height: 38,
    borderRadius: 19,
    border: '1px solid #fff',
    background: 'rgba(0,0,0,.6)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  };

  const hold = (k, v) => () => {
    keysRef.current[k] = v;
  };

  const shortBtn = shortlisted
    ? {
        ...nb(!selected),
        background: '#fff3ee',
        color: '#9a2f1f',
        border: '1.5px solid #c9503c',
      }
    : {
        ...nb(!selected),
        background: '#14110c',
        color: LIB.GOLD,
        border: `1px solid ${LIB.GOLD}`,
      };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: '#14110c',
        display: 'flex',
        flexDirection: 'column',
        color: '#fff',
        fontFamily: 'system-ui, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          position: 'relative',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          padding: '6px 8px',
          background: '#14110c',
          overflowX: 'auto',
        }}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              color: LIB.GOLD,
              cursor: 'pointer',
              padding: 2,
            }}
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <b
          style={{
            flex: 1,
            minWidth: 100,
            color: LIB.GOLD,
            fontSize: 13,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {factoryName}
        </b>

        <CurrencySwitcher code={code} setCode={setCode} live={live} />

        <select
          value={gLang}
          onChange={(e) => setGLang(e.target.value)}
          style={{
            padding: '4px 6px',
            borderRadius: 8,
            background: '#262117',
            color: '#fff',
            border: '1px solid #554830',
            fontSize: 11.5,
          }}
        >
          <option value="en">EN</option>
          <option value="gu">ગુજ</option>
          <option value="hi">हिं</option>
        </select>

        <button
          type="button"
          style={chip(false)}
          onClick={() => {
            setLiveOpen(true);
            trackActivity(factory, selected, 'live_help_open');
          }}
        >
          Live Video
        </button>

        <button
          type="button"
          style={chip(true)}
          onClick={() => {
            setAiOpen(true);
            trackActivity(factory, selected, 'ask_ai');
          }}
        >
          Ask AI
        </button>
      </div>

      <div
        style={{
          flexShrink: 0,
          position: 'relative',
          zIndex: 30,
          display: 'flex',
          gap: 5,
          overflowX: 'auto',
          padding: '5px 8px',
          background: '#1c1810',
          borderTop: '1px solid #2c2518',
        }}
      >
        {arr(SIZE_FILTERS).map((s) => (
          <button
            key={s}
            type="button"
            style={chip(filter === s)}
            onClick={() => chooseSize(s)}
          >
            {sizeLabelOf(s)}
          </button>
        ))}

        {arr(FINISH_TABS).map((t) => (
          <button
            key={t.key}
            type="button"
            style={{
              ...chip(finishTab === t.key),
              borderColor: finishTab === t.key ? '#fff' : '#665a40',
              background: finishTab === t.key ? '#fff' : '#18140d',
              color: finishTab === t.key ? '#111' : '#ddd',
            }}
            onClick={() => setFinishTab(t.key)}
          >
            {t.label}
          </button>
        ))}

        {Object.keys(LIGHTS).map((k) => (
          <button
            key={k}
            type="button"
            style={chip(lightMode === k)}
            onClick={() => setLightMode(k)}
          >
            {LIGHTS[k].label}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', zIndex: 1, flex: 1, minHeight: 190, overflow: 'hidden' }}>
        <div
          ref={mountRef}
          style={{
            position: 'absolute',
            inset: 0,
            background: '#222',
            touchAction: 'none',
          }}
        />

        {sizeInfo && sizeInfo.note ? (
          <div
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              zIndex: 5,
              background: '#8a5a12',
              color: '#fff',
              padding: '5px 9px',
              borderRadius: 8,
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {sizeInfo.note}
          </div>
        ) : null}

        {activePanel && (
          <div
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              zIndex: 5,
              background: 'rgba(0,0,0,.76)',
              padding: '4px 9px',
              borderRadius: 8,
              fontSize: 11,
              textAlign: 'right',
            }}
          >
            <div style={{ fontWeight: 700, color: LIB.GOLD }}>
              {sizeLabelOf(activePanel.size_key)} • Panel {safeIdx + 1}/{flat.length}
            </div>
            <div>Tap tile • Shortlist 20 • Build 3D House</div>
          </div>
        )}

        {sub && (
          <div
            style={{
              position: 'absolute',
              top: 50,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 5,
              background: 'rgba(0,0,0,.86)',
              padding: '7px 12px',
              borderRadius: 12,
              maxWidth: '88%',
              textAlign: 'center',
              fontSize: 12,
            }}
          >
            {sub}
          </div>
        )}

        <button
          type="button"
          onClick={() => setHouseOpen(true)}
          style={{
            position: 'absolute',
            right: 8,
            top: 52,
            zIndex: 15,
            padding: '8px 13px',
            background: '#d4a84b',
            color: '#111',
            fontWeight: 900,
            fontSize: 12,
            border: '2px solid #111',
            borderRadius: 20,
            boxShadow: '0 4px 12px rgba(0,0,0,.6)',
          }}
        >
          My 3D House ({house.totals.rooms})
        </button>

        <div
          style={{
            position: 'absolute',
            left: 8,
            bottom: 8,
            zIndex: 10,
            display: 'grid',
            gridTemplateColumns: '38px 38px 38px',
            gap: 4,
          }}
        >
          <button
            type="button"
            aria-label="Zoom In"
            onClick={() => api.current.zoom?.(1.4)}
            style={ctrl}
          >
            <Plus size={18} />
          </button>

          <button
            type="button"
            aria-label="Move Forward"
            onPointerDown={hold('w', true)}
            onPointerUp={hold('w', false)}
            onPointerLeave={hold('w', false)}
            style={ctrl}
          >
            <ArrowUp size={18} />
          </button>

          <button
            type="button"
            aria-label="Zoom Out"
            onClick={() => api.current.zoom?.(-1.4)}
            style={ctrl}
          >
            <Minus size={18} />
          </button>

          <button
            type="button"
            aria-label="Move Left"
            onPointerDown={hold('a', true)}
            onPointerUp={hold('a', false)}
            onPointerLeave={hold('a', false)}
            style={ctrl}
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Move Back"
            onPointerDown={hold('s', true)}
            onPointerUp={hold('s', false)}
            onPointerLeave={hold('s', false)}
            style={ctrl}
          >
            <ArrowDown size={18} />
          </button>

          <button
            type="button"
            aria-label="Move Right"
            onPointerDown={hold('d', true)}
            onPointerUp={hold('d', false)}
            onPointerLeave={hold('d', false)}
            style={ctrl}
          >
            <ArrowRight size={18} />
          </button>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 8,
            bottom: 8,
            zIndex: 10,
            display: 'flex',
            gap: 5,
            background: 'rgba(0,0,0,.7)',
            padding: '5px 8px',
            borderRadius: 12,
          }}
        >
          <button
            type="button"
            style={nb(safeIdx <= 0)}
            disabled={safeIdx <= 0}
            onClick={() => setPanelIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={14} />
          </button>

          <button
            type="button"
            style={nb(safeIdx >= flat.length - 1)}
            disabled={safeIdx >= flat.length - 1}
            onClick={() => setPanelIdx((i) => Math.min(flat.length - 1, i + 1))}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          maxHeight: '42vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 30,
          background: '#fff',
          color: '#14110c',
          padding: 9,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
          <div style={{ flex: '1 1 170px' }}>
            <div style={{ fontSize: 13, fontWeight: 900 }}>
              {selected
                ? `${itemTitle(selected)} (${selected.design_code || '-'})`
                : 'Tap a tile'}
            </div>

            {selected && (
              <div style={{ fontSize: 11, color: '#3d3526', lineHeight: 1.3 }}>
                <span>
                  {sizeLabelOf(sizeKey)} • {selected.finish || '-'}
                </span>{' '}
                • <b style={{ color: '#0b6b4f' }}>{bestFor(selected, sizeKey)}</b>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <button type="button" style={nb(qty <= 1)} onClick={() => setQty((q) => Math.max(1, q - 1))}>
              -
            </button>
            <span style={{ minWidth: 64, textAlign: 'center', fontWeight: 800, fontSize: 12 }}>
              {qty} Boxes
            </span>
            <button type="button" style={nb(false)} onClick={() => setQty((q) => Math.min(9999, q + 1))}>
              +
            </button>
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 2 }}>
            My Shortlisted Samples ({shortlistArr.length}/20)
          </div>

          {shortlistArr.length === 0 ? (
            <div style={{ fontSize: 11, color: '#7a705c' }}>
              Tap a tile in the rack, then press + Shortlist Sample.
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                gap: 8,
                overflowX: 'auto',
                padding: '8px 0 2px',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {shortlistArr.map((sm, i) => (
                <div
                  key={String(sm.id) + '|' + String(sm.design_code) + '|' + i}
                  style={{ position: 'relative', flex: '0 0 auto', width: 62, textAlign: 'center' }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      margin: '0 auto',
                      borderRadius: 8,
                      border: '1px solid #cfc8b8',
                      boxSizing: 'border-box',
                      backgroundColor: '#ddd',
                      backgroundImage: sm.texture_url ? 'url(' + sm.texture_url + ')' : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />

                  <div
                    style={{
                      fontSize: 9,
                      marginTop: 2,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {i + 1 + '. ' + (sm.design_code || sm.name)}
                  </div>

                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: '#8a5a12',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {sm.size || sm.size_code || '-'}
                  </div>

                  <button
                    type="button"
                    aria-label="Remove sample"
                    onClick={() => house.removeFromShortlist(sm)}
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: 0,
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      border: '1px solid #000',
                      background: '#e5e7eb',
                      color: '#000',
                      padding: 0,
                      cursor: 'pointer',
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 7 }}>
          <button type="button" style={nb(!selected)} disabled={!selected} onClick={pullOut}>
            {popOn && selKey ? 'Push Back' : 'Pull Out'}
          </button>

          <button type="button" style={shortBtn} disabled={!selected} onClick={toggleShortlist}>
            {shortlisted
              ? `Remove Sample (${shortlistArr.length}/20)`
              : `+ Shortlist Sample (${shortlistArr.length}/20)`}
          </button>

          <button
            type="button"
            style={{
              ...nb(!selected),
              background: selected ? '#14110c' : '#777',
              color: LIB.GOLD,
              border: `1px solid ${LIB.GOLD}`,
            }}
            disabled={!selected}
            onClick={() => setAddOpen(true)}
          >
            + Add to House
          </button>

          <button
            type="button"
            style={{ ...nb(!selected), background: selected ? '#1a56db' : '#777', color: '#fff' }}
            disabled={!selected}
            onClick={() => {
              setBookView(false);
              setRoomOpen(true);
            }}
          >
            Fit in Room
          </button>

          <button
            type="button"
            style={{ ...nb(!selected), background: selected ? '#6d28d9' : '#777', color: '#fff' }}
            disabled={!selected}
            onClick={() => {
              setBookView(true);
              setRoomOpen(true);
            }}
          >
            Bookmatch
          </button>

          <button
            type="button"
            style={{ ...nb(false), background: calcOpen ? '#444' : '#6b4e1d', color: '#fff' }}
            onClick={() => setCalcOpen((v) => !v)}
          >
            {calcOpen ? 'Close Calc' : 'Box Calc'}
          </button>
        </div>

        {selected && (
          <PriceBlock
            item={selected}
            factory={factory}
            boxes={qty}
            code={code}
            rates={rates}
            onTrackOrder={() =>
              trackActivity(factory, selected, 'whatsapp_order', { boxes: qty })
            }
          />
        )}

        {calcOpen && (
          <div
            style={{
              borderTop: '1px solid #e5e0d6',
              marginTop: 8,
              background: '#faf7f0',
              borderRadius: 8,
              padding: 10,
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 6, fontSize: 13 }}>Box Calculator</div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {Object.keys(ROOM_TYPES).map((r) => (
                <button key={r} type="button" style={chip(roomType === r)} onClick={() => pickRoom(r)}>
                  {r}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                <div>Length (ft)</div>
                <input
                  type="number"
                  min="0"
                  value={lenFt}
                  onChange={(e) => setLenFt(num(e.target.value))}
                  style={{ width: 76, padding: 6, borderRadius: 6, border: '1px solid #cfc8b8' }}
                />
              </div>

              <span style={{ fontWeight: 800, marginTop: 14 }}>×</span>

              <div style={{ fontSize: 12, fontWeight: 700 }}>
                <div>Width (ft)</div>
                <input
                  type="number"
                  min="0"
                  value={widFt}
                  onChange={(e) => setWidFt(num(e.target.value))}
                  style={{ width: 76, padding: 6, borderRadius: 6, border: '1px solid #cfc8b8' }}
                />
              </div>

              <div style={{ fontSize: 12, lineHeight: 1.5 }}>
                <div>
                  Area: <b>{calc.area.toFixed(1)} sq ft</b> (+{WASTAGE_PCT}% ={' '}
                  <b>{calc.withWaste.toFixed(1)} sq ft</b>)
                </div>
                <div>
                  Required boxes ({calc.per} sq ft/box): <b>{calc.boxes}</b>
                </div>
              </div>

              <button
                type="button"
                style={{
                  ...nb(calc.boxes <= 0),
                  background: calc.boxes > 0 ? '#1f8f4a' : '#777',
                  color: '#fff',
                }}
                disabled={calc.boxes <= 0}
                onClick={applyCalc}
              >
                Use {calc.boxes} boxes
              </button>
            </div>
          </div>
        )}
      </div>

      {addOpen && roomProd ? (
        <AddToHouseModal
          item={roomProd}
          factory={factory}
          onClose={() => setAddOpen(false)}
          onOpenHouse={() => {
            setAddOpen(false);
            setHouseOpen(true);
          }}
          onSaved={() => {
            if (api.current.greet) {
              api.current.greet('Saved! Pick another tile for Wall/Next Room or tap My 3D House.');
            }
          }}
        />
      ) : null}

      {houseOpen ? <WholeHouse3DModal onClose={() => setHouseOpen(false)} /> : null}

      {roomOpen && roomProd ? (
        <RoomModal
          item={roomProd}
          factory={factory}
          initialBookmatch={bookView}
          onClose={() => setRoomOpen(false)}
        />
      ) : null}

      {liveOpen ? (
        <LiveVideoHelpModal
          factory={factory}
          item={selected}
          onClose={() => setLiveOpen(false)}
        />
      ) : null}

      {aiOpen ? <AskAIDrawer context={aiContext} onClose={() => setAiOpen(false)} /> : null}
    </div>
  );
}
