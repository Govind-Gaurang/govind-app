import * as THREE from 'three';
import { proceduralTexture } from './textures';
import { kindFor, safeArr } from './demoPanels';

export const RACK_POS = [4.2, 0, -4.6];
const PANEL_W = 2.55;
const PANEL_H = 3.05;

export function buildRackFrame(rackGroup) {
  rackGroup.position.set(RACK_POS[0], RACK_POS[1], RACK_POS[2]);
  const steel = new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.75, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: '#c8a24a', metalness: 0.85, roughness: 0.25 });

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 1.5), steel);
  topRail.position.set(0, 3.45, 0.45);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.5), steel);
  botRail.position.set(0, 0.08, 0.45);
  const header = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 0.12), gold);
  header.position.set(0, 3.74, 1.15);

  const lCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.95, 1.5), steel);
  lCol.position.set(-2.85, 1.98, 0.45);
  const rCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.95, 1.5), steel);
  rCol.position.set(2.85, 1.98, 0.45);
  rackGroup.add(topRail, botRail, header, lCol, rCol);

  const content = new THREE.Group();
  rackGroup.add(content);
  return content;
}

function disposeGroup(group) {
  while (group.children.length) {
    const child = group.children.pop();
    child.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
        else { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      }
    });
  }
}

function panelLayout(sizeKey, count) {
  const k = String(sizeKey || '').toLowerCase();
  if (k.includes('4x8') || k.includes('4x6') || k.includes('15mm') || k.includes('slab') || count === 1) {
    return [{ x: 0, y: 1.72, w: 2.15, h: 2.65 }];
  }
  if (k.includes('12x18') || k.includes('16x16') || count >= 6) {
    const cols = 3, rows = 2, cw = 0.72, ch = 1.12;
    const out = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out.push({ x: (c - 1) * (cw + 0.06), y: 2.34 - r * (ch + 0.08), w: cw, h: ch });
      }
    }
    return out;
  }
  const cw = 1.06, ch = 1.24;
  return [
    { x: -0.57, y: 2.38, w: cw, h: ch },
    { x: 0.57, y: 2.38, w: cw, h: ch },
    { x: -0.57, y: 1.06, w: cw, h: ch },
    { x: 0.57, y: 1.06, w: cw, h: ch },
  ];
}
export function populateRackPanels(content, flatPanels, activeIdx, panelObjs, tileMeshes) {
  disposeGroup(content);
  panelObjs.length = 0;
  tileMeshes.length = 0;
  const loader = new THREE.TextureLoader();

  for (let i = 0; i < flatPanels.length; i++) {
    const p = flatPanels.at(i);
    if (!p) continue;
    const g = new THREE.Group();
    const d = i - activeIdx;
    g.position.set(d === 0 ? 0 : d * 0.12 + (d > 0 ? 1.05 : -1.05), 0, d === 0 ? 1.15 : -0.1);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(PANEL_W, PANEL_H, 0.07),
      new THREE.MeshStandardMaterial({ color: '#181818', metalness: 0.5, roughness: 0.45 })
    );
    frame.position.set(0, 1.72, 0);
    g.add(frame);

    const items = safeArr(p.items);
    const slots = panelLayout(p.size_key, items.length);
    for (let j = 0; j < Math.min(items.length, slots.length); j++) {
      const it = items.at(j);
      const sl = slots.at(j);
      const tex = proceduralTexture(kindFor(it));
      const isGloss = /gloss|polish|pgvt|carving/i.test(String(it.finish || ''));
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        color: '#e8e8e8',
        roughness: isGloss ? 0.38 : 0.68,
        metalness: 0.02,
        envMapIntensity: isGloss ? 0.35 : 0.15,
      });
      if (it.image_url) {
        loader.load(it.image_url, (loaded) => {
          loaded.colorSpace = THREE.SRGBColorSpace;
          tex.dispose();
          mat.map = loaded;
          mat.color.set('#f2f2f2');
          mat.needsUpdate = true;
        });
      }
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sl.w, sl.h, 0.045), mat);
      mesh.position.set(sl.x, sl.y, 0.06);
      mesh.userData = { item: it, panelIdx: i, baseZ: 0.06 };
      g.add(mesh);
      tileMeshes.push(mesh);
    }

    content.add(g);
    panelObjs.push({ group: g, idx: i });
  }
}

export function createSelectionRing(scene) {
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 1.34),
    new THREE.MeshBasicMaterial({ color: '#d4af37', side: THREE.DoubleSide })
  );
  ring.visible = false;
  scene.add(ring);
  return ring;
}

export function updateSelectionRing(ring, tileMeshes, selectedKey, activeIdx) {
  if (!ring) return;
  const hit = tileMeshes.find((m) => m.userData.panelIdx === activeIdx && m.userData.item && m.userData.item.key === selectedKey);
  if (!hit) { ring.visible = false; return; }
  const wp = new THREE.Vector3();
  hit.getWorldPosition(wp);
  const gp = hit.geometry.parameters;
  ring.scale.set((gp.width + 0.08) / 1.16, (gp.height + 0.08) / 1.34, 1);
  ring.position.set(wp.x, wp.y, wp.z - 0.026);
  ring.visible = true;
}

export function updatePopOut(tileMeshes, popKey, activeIdx, dt) {
  const k = Math.min(1, dt * 9);
  for (let i = 0; i < tileMeshes.length; i++) {
    const m = tileMeshes.at(i);
    if (!m) continue;
    const isOut = m.userData.panelIdx === activeIdx && m.userData.item && m.userData.item.key === popKey;
    const tz = isOut ? 0.85 : m.userData.baseZ;
    const ty = isOut ? -0.18 : 0;
    m.position.z += (tz - m.position.z) * k;
    m.position.y += ((m.userData.origY ?? (m.userData.origY = m.position.y)) + ty - m.position.y) * k;
  }
}
