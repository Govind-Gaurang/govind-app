import * as THREE from 'three';
import { proceduralTexture } from './textures';
import { kindFor, safeArr } from './demoPanels';

export const RACK_POS = [4.2, 0, -4.6];

function slotLayout(sizeKey) {
  if (sizeKey === '12x18 in' || sizeKey === '16x16 in') {
    const out = new Array();
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        out.push({ x: -0.78 + c * 0.78, y: 2.38 - r * 1.18, w: 0.72, h: 1.1 });
      }
    }
    return out;
  }
  if (sizeKey === '4x6 ft' || sizeKey === '4x8 ft' || sizeKey === '15mm Slab') {
    return [{ x: 0, y: 1.78, w: 2.28, h: 2.48 }];
  }
  return [
    { x: -0.59, y: 2.38, w: 1.12, h: 1.18 },
    { x: 0.59, y: 2.38, w: 1.12, h: 1.18 },
    { x: -0.59, y: 1.12, w: 1.12, h: 1.18 },
    { x: 0.59, y: 1.12, w: 1.12, h: 1.18 },
  ];
}

export function buildRackFrame(rackGroup) {
  rackGroup.position.set(RACK_POS[0], RACK_POS[1], RACK_POS[2]);
  const steel = new THREE.MeshStandardMaterial({ color: '#1b1b1e', metalness: 0.6, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 });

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

export function populateRackPanels(content, flatPanels, activeIdx, panelObjs, tileMeshes) {
  while (content.children.length) content.remove(content.children[0]);
  panelObjs.length = 0;
  tileMeshes.length = 0;

  for (let i = 0; i < flatPanels.length; i++) {
    const p = flatPanels.at(i);
    if (!p) continue;
    const g = new THREE.Group();
    const d = i - activeIdx;
    g.position.set(d === 0 ? 0 : d * 0.12 + (d > 0 ? 1.05 : -1.05), 0, d === 0 ? 1.15 : -0.1);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 3.05, 0.07),
      new THREE.MeshStandardMaterial({ color: '#141416', metalness: 0.5, roughness: 0.4 })
    );
    frame.position.set(0, 1.72, 0);
    g.add(frame);

    const items = safeArr(p.items);
    const slots = slotLayout(p.size_key);
    for (let j = 0; j < Math.min(items.length, slots.length); j++) {
      const it = items.at(j);
      const sl = slots.at(j);
      const mat = new THREE.MeshStandardMaterial({
        color: '#f2f2f2',
        roughness: /matt|rustic/i.test(String(it.finish)) ? 0.72 : 0.35,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sl.w, sl.h, 0.045), mat);
      mesh.position.set(sl.x, sl.y, 0.06);
      mesh.userData = { item: it, panelIdx: i, baseZ: 0.06, origY: sl.y };
      g.add(mesh);
      tileMeshes.push(mesh);

      if (it.image_url) {
        new THREE.TextureLoader().load(it.image_url, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          mat.map = t;
          mat.needsUpdate = true;
        });
      } else {
        proceduralTexture(kindFor(it)).then((t) => {
          mat.map = t;
          mat.needsUpdate = true;
        });
      }
    }

    content.add(g);
    panelObjs.push({ group: g, idx: i });
  }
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
  const hit = tileMeshes.find((m) => m.userData.panelIdx === activeIdx && m.userData.item && m.userData.item.key === selectedKey);
  if (!hit) { ring.visible = false; return; }
  const wp = new THREE.Vector3();
  hit.getWorldPosition(wp);
  const gp = hit.geometry.parameters;
  ring.scale.set((gp.width + 0.08) / 1.22, (gp.height + 0.08) / 1.28, 1);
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
    m.position.y += ((m.userData.origY ?? m.position.y) + ty - m.position.y) * k;
  }
}
