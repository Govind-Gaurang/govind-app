import * as THREE from 'three';
import { proceduralTexture } from './textures';
import { kindFor, safeArr } from './demoPanels';

export const RACK_POS = new Array(4.2, 0, -4.6);

const USE_W = 2.35;
const USE_H = 2.85;
const GAP = 0.08;
const CENTER_Y = 1.72;
const TILE_WINDOW = 2;
const FRAME_WINDOW = 6;

const KNOWN_MM = new Array(
  new Array(300, 450),
  new Array(400, 400),
  new Array(600, 600),
  new Array(600, 1200),
  new Array(1200, 600),
  new Array(800, 2400),
  new Array(1200, 1800),
  new Array(1200, 2400)
);

const GRID = {
  '300x450': new Array(3, 2),
  '400x400': new Array(3, 3),
  '600x600': new Array(2, 2),
  '600x1200': new Array(3, 2),
  '1200x600': new Array(2, 3),
  '800x2400': new Array(3, 1),
  '1200x1800': new Array(2, 1),
  '1200x2400': new Array(2, 1),
};

function parseMm(str) {
  const s = String(str || '').toLowerCase();
  let m = s.match(/(\d{3,4})\s*[x*\u00d7]\s*(\d{3,4})/);
  if (m) return new Array(Number(m[1]), Number(m[2]));
  m = s.match(/(\d+(?:\.\d+)?)\s*[x*\u00d7]\s*(\d+(?:\.\d+)?)\s*(in|inch|inches|ft|feet)/);
  if (m) {
    const f = /^in/.test(m[3]) ? 25.4 : 304.8;
    return new Array(Number(m[1]) * f, Number(m[2]) * f);
  }
  if (/15\s*mm|counter/.test(s)) return new Array(800, 2400);
  return null;
}

function resolveSize(sizeKey, firstItem) {
  const cands = new Array(sizeKey);
  if (firstItem) cands.push(firstItem.size_code, firstItem.size_label, firstItem.size_key, firstItem.size);
  let mm = null;
  for (let i = 0; i < cands.length && !mm; i++) mm = parseMm(cands[i]);
  if (!mm) mm = new Array(600, 600);
  let best = null;
  let bestErr = 1e9;
  KNOWN_MM.forEach((k) => {
    const err = Math.max(Math.abs(k[0] - mm[0]) / k[0], Math.abs(k[1] - mm[1]) / k[1]);
    if (err < bestErr) { bestErr = err; best = k; }
  });
  if (best && bestErr < 0.12) return { mm: best, key: best[0] + 'x' + best[1] };
  return { mm, key: '' };
}

function gridFor(size) {
  if (GRID[size.key]) return GRID[size.key];
  const ar = size.mm[1] / size.mm[0];
  if (ar > 1.6) return new Array(3, 2);
  if (ar < 0.62) return new Array(2, 3);
  return new Array(2, 2);
}

export function slotCapacity(sizeKey, firstItem) {
  const g = gridFor(resolveSize(sizeKey, firstItem));
  return g[0] * g[1];
}

function slotLayout(sizeKey, count, firstItem) {
  const size = resolveSize(sizeKey, firstItem);
  const g = gridFor(size);
  const cols = g[0];
  const rows = g[1];
  const s = Math.min(
    (USE_W - (cols - 1) * GAP) / (cols * size.mm[0]),
    (USE_H - (rows - 1) * GAP) / (rows * size.mm[1])
  );
  const tw = size.mm[0] * s;
  const th = size.mm[1] * s;
  const n = Math.max(0, Math.min(count, cols * rows));
  const usedRows = Math.max(1, Math.ceil(n / cols));
  const blockH = usedRows * th + (usedRows - 1) * GAP;
  const topY = CENTER_Y + blockH / 2 - th / 2;
  const out = new Array();
  for (let r = 0; r < usedRows; r++) {
    const inRow = Math.min(cols, n - r * cols);
    const startX = -((inRow * tw + (inRow - 1) * GAP) / 2) + tw / 2;
    for (let c = 0; c < inRow; c++) {
      out.push({ x: startX + c * (tw + GAP), y: topY - r * (th + GAP), w: tw, h: th, big: size.mm[1] >= 1800 || size.mm[0] >= 1200 });
    }
  }
  return out;
}
function disposeObject(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.userData) o.userData.disposed = true;
    if (o.geometry && o.geometry.dispose) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : (o.material ? new Array(o.material) : new Array());
    mats.forEach((m) => {
      if (!m) return;
      if (m.map && m.map.dispose) m.map.dispose();
      if (m.dispose) m.dispose();
    });
  });
}

export function disposeRack(rackGroup) {
  if (!rackGroup) return;
  const kids = rackGroup.children.slice();
  kids.forEach((k) => { disposeObject(k); rackGroup.remove(k); });
}

export function buildRackFrame(rackGroup) {
  rackGroup.position.set(RACK_POS[0], RACK_POS[1], RACK_POS[2]);
  const steel = new THREE.MeshStandardMaterial({ color: '#1b1b1e', metalness: 0.6, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 });
  const glow = new THREE.MeshBasicMaterial({ color: '#fff3d6' });

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 1.5), steel);
  topRail.position.set(0, 3.45, 0.45);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.5), steel);
  botRail.position.set(0, 0.08, 0.45);
  const header = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 0.12), gold);
  header.position.set(0, 3.74, 1.15);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 0.05), glow);
  strip.position.set(0, 3.5, 1.2);

  const lCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.95, 1.5), steel);
  lCol.position.set(-2.85, 1.98, 0.45);
  const rCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.95, 1.5), steel);
  rCol.position.set(2.85, 1.98, 0.45);
  rackGroup.add(topRail, botRail, header, strip, lCol, rCol);

  const spot = new THREE.SpotLight(0xfff2dc, 1.05, 0, 0.85, 0.7, 0);
  spot.position.set(0, 4.2, 3.4);
  spot.target.position.set(0, 1.7, 1.2);
  const washL = new THREE.PointLight(0xfff6e8, 0.35, 0, 0);
  washL.position.set(-2.6, 2.0, 2.6);
  const washR = new THREE.PointLight(0xfff6e8, 0.35, 0, 0);
  washR.position.set(2.6, 2.0, 2.6);
  rackGroup.add(spot, spot.target, washL, washR);

  const content = new THREE.Group();
  rackGroup.add(content);
  return content;
}

function finishParams(it) {
  const f = String(it && (it.finish || it.body_type || '')).toLowerCase();
  if (/matt|rustic|anti.?skid|parking/.test(f)) return { rough: 0.74, coat: 0 };
  if (/gloss|polish|pgvt|mirror/.test(f)) return { rough: 0.14, coat: 0.7 };
  return { rough: 0.35, coat: 0.15 };
}

function cropTexture(src, tileAr) {
  const t = src.clone();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  const img = src.image || {};
  const iw = img.naturalWidth || img.videoWidth || img.width || 1;
  const ih = img.naturalHeight || img.videoHeight || img.height || 1;
  const ia = ih / iw;
  t.repeat.set(1, 1);
  t.offset.set(0, 0);
  if (Math.abs(ia / tileAr - 1) > 0.08) {
    if (ia < tileAr) {
      const rx = ia / tileAr;
      t.repeat.x = rx;
      t.offset.x = (1 - rx) / 2;
    } else {
      const ry = tileAr / ia;
      t.repeat.y = ry;
      t.offset.y = (1 - ry) / 2;
    }
  }
  t.needsUpdate = true;
  return t;
}
export function populateRackPanels(content, flatPanels, activeIdx, panelObjs, tileMeshes) {
  const old = content.children.slice();
  old.forEach((k) => { disposeObject(k); content.remove(k); });
  panelObjs.length = 0;
  tileMeshes.length = 0;

  const panels = safeArr(flatPanels);
  const frameGeo = new THREE.BoxGeometry(2.55, 3.05, 0.07);
  const frameMat = new THREE.MeshStandardMaterial({ color: '#141416', metalness: 0.5, roughness: 0.4 });
  const holder = new THREE.Group();
  holder.add(new THREE.Mesh(frameGeo, frameMat));
  content.add(holder);
  holder.visible = false;

  for (let i = 0; i < panels.length; i++) {
    const p = panels[i];
    if (!p) continue;
    const g = new THREE.Group();
    const d = i - activeIdx;
    const ad = Math.abs(d);
    const cd = Math.max(-FRAME_WINDOW, Math.min(FRAME_WINDOW, d));
    g.position.set(d === 0 ? 0 : cd * 0.12 + (d > 0 ? 1.05 : -1.05), 0, d === 0 ? 1.15 : -0.1);
    g.visible = ad <= FRAME_WINDOW;

    if (ad <= FRAME_WINDOW) {
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, 1.72, 0);
      g.add(frame);
    }

    if (ad <= TILE_WINDOW) {
      const items = safeArr(p.items);
      const cap = slotCapacity(p.size_key, items[0]);
      const count = Math.min(items.length, cap);
      const slots = slotLayout(p.size_key, count, items[0]);
      for (let j = 0; j < Math.min(count, slots.length); j++) {
        const it = items[j];
        const sl = slots[j];
        if (!it) continue;
        const fp = finishParams(it);
        const mat = new THREE.MeshPhysicalMaterial({
          color: '#f2f2f2',
          roughness: fp.rough,
          metalness: 0.02,
          clearcoat: fp.coat,
          clearcoatRoughness: 0.12,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(sl.w, sl.h, sl.big ? 0.07 : 0.045), mat);
        mesh.position.set(sl.x, sl.y, 0.06);
        mesh.userData = { item: it, panelIdx: i, baseZ: 0.06, origY: sl.y, disposed: false };
        g.add(mesh);
        tileMeshes.push(mesh);

        const ar = sl.h / sl.w;
        const apply = (t) => {
          if (!t || mesh.userData.disposed) return;
          const tc = cropTexture(t, ar);
          if (mat.map && mat.map.dispose) mat.map.dispose();
          mat.map = tc;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;
        };
        const fallback = () => {
          Promise.resolve(proceduralTexture(kindFor(it))).then(apply).catch(() => {});
        };
        if (it.image_url) {
          const loader = new THREE.TextureLoader();
          loader.setCrossOrigin('anonymous');
          loader.load(
            it.image_url,
            (t) => { apply(t); if (t && t.dispose) t.dispose(); },
            undefined,
            fallback
          );
        } else {
          fallback();
        }
      }
    }

    content.add(g);
    panelObjs.push({ group: g, idx: i });
  }
  content.remove(holder);
}
export function createSelectionRing(scene) {
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 1.28),
    new THREE.MeshBasicMaterial({ color: '#d4af37', side: THREE.DoubleSide })
  );
  ring.visible = false;
  scene.add(ring);
  return ring;
}

export function updateSelectionRing(ring, tileMeshes, selectedKey, activeIdx) {
  if (!ring) return;
  const hit = safeArr(tileMeshes).find((m) => m.userData.panelIdx === activeIdx && m.userData.item && m.userData.item.key === selectedKey);
  if (!hit) { ring.visible = false; return; }
  const wp = new THREE.Vector3();
  hit.getWorldPosition(wp);
  const gp = hit.geometry.parameters;
  ring.scale.set((gp.width * hit.scale.x + 0.08) / 1.22, (gp.height * hit.scale.y + 0.08) / 1.28, 1);
  ring.position.set(wp.x, wp.y, wp.z - 0.04);
  ring.visible = true;
}

export function linkSticker(mesh, sticker) {
  if (mesh && mesh.userData) mesh.userData.sticker = sticker || null;
  return mesh || null;
}

export function updatePopOut(tileMeshes, popKey, activeIdx, dt) {
  const k = 1 - Math.exp(-Math.max(0, Math.min(0.1, dt || 0.016)) * 10);
  const list = safeArr(tileMeshes);
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    if (!m) continue;
    const isOut = m.userData.panelIdx === activeIdx && m.userData.item && m.userData.item.key === popKey;
    const tz = isOut ? 0.85 : m.userData.baseZ;
    const ty = isOut ? -0.12 : 0;
    const ts = isOut ? 1.05 : 1;
    m.position.z += (tz - m.position.z) * k;
    m.position.y += ((m.userData.origY === undefined ? m.position.y : m.userData.origY) + ty - m.position.y) * k;
    m.scale.x += (ts - m.scale.x) * k;
    m.scale.y += (ts - m.scale.y) * k;
  }
}
