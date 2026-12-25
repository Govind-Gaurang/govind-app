import * as THREE from 'three';
import { safeArr, aspectFor } from './demoPanels';
import { mat, box, tileMaterial, getTex, getSticker } from './showroomScene';

export const POP_Z = 0.9;
export const POP_SCALE = 1.25;

export function linkSticker(tileMesh, stickerMesh) {
  if (tileMesh && tileMesh.userData && stickerMesh) tileMesh.userData.sticker = stickerMesh;
}

export function buildRackFrame(rackGroup) {
  rackGroup.position.set(4.2, 0, -3.5);
  const iron = mat('#111113', { metalness: 0.8, roughness: 0.35 });
  box(0.14, 3.4, 0.5, iron, -2.0, 1.7, 0, rackGroup);
  box(0.14, 3.4, 0.5, iron, 2.0, 1.7, 0, rackGroup);
  box(4.14, 0.14, 0.55, iron, 0, 3.4, 0, rackGroup);
  box(4.14, 0.14, 0.55, iron, 0, 0.07, 0, rackGroup);
  const content = new THREE.Group();
  rackGroup.add(content);
  return content;
}

export async function populateRackPanels(content, flatList, activeIndex, panelObjs, tileMeshes) {
  content.clear();
  panelObjs.length = 0;
  tileMeshes.length = 0;
  const arr = safeArr(flatList);
  const order = arr.map((_, i) => i).sort((a, b) => Math.abs(a - activeIndex) - Math.abs(b - activeIndex));
  let seed = 500;

  for (let oi = 0; oi < order.length; oi++) {
    const pi = order.at(oi);
    const p = arr.at(pi);
    const g = new THREE.Group();
    g.position.set(0, 1.9, -0.1);
    box(1.8, 2.7, 0.05, mat('#18181b', { metalness: 0.6, roughness: 0.4 }), 0, 0, 0, g);
    const isSlab = Boolean(p.is_slab || /slab|counter/i.test(p.size_key));
    const parts = safeArr(p.items).slice(0, isSlab ? 1 : 4);

    for (let k = 0; k < parts.length; k++) {
      const it = parts.at(k);
      const tex = await getTex(it, seed++);
      const st = await getSticker(it);
      let tw, th, cx, cy;
      if (isSlab) {
        const a = aspectFor(it.size);
        th = 2.4;
        tw = Math.min(1.56, Math.max(0.75, th * a));
        cx = 0;
        cy = -0.02;
      } else {
        const a = aspectFor(it.size);
        tw = Math.min(0.8, 1.1 * a);
        th = tw / a;
        if (th > 1.1) { th = 1.1; tw = th * a; }
        cx = k % 2 === 0 ? -0.42 : 0.42;
        cy = k < 2 ? 0.62 : -0.66;
      }
      const tile = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), tileMaterial(tex, it.finish));
      tile.position.set(cx, cy, 0.03);
      tile.userData = { item: it, panelIdx: pi, sticker: null };
      g.add(tile);
      tileMeshes.push(tile);

      if (st) {
        const sw = Math.min(isSlab ? 0.72 : 0.42, tw - 0.06);
        const sh = sw * 96 / 512;
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: st, transparent: true }));
        sm.position.set(cx + tw / 2 - sw / 2 - 0.02, cy - th / 2 + sh / 2 + 0.02, 0.035);
        g.add(sm);
        linkSticker(tile, sm);
      }
    }
    box(0.5, 0.05, 0.08, mat('#d4af37', { metalness: 1, roughness: 0.25 }), 0, 1.33, 0.06, g);
    content.add(g);
    panelObjs.push({ idx: pi, group: g });
  }
}

export function createSelectionRing(scene) {
  const ringGeo = new THREE.BufferGeometry().setFromPoints(new Array(
    new THREE.Vector3(-0.5, -0.5, 0),
    new THREE.Vector3(0.5, -0.5, 0),
    new THREE.Vector3(0.5, 0.5, 0),
    new THREE.Vector3(-0.5, 0.5, 0)
  ));
  const ring = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: '#ffd24a' }));
  ring.visible = false;
  scene.add(ring);
  return ring;
}

export function updateSelectionRing(ring, tileMeshes, key, activeIndex) {
  const m = tileMeshes.find((t) => t.userData.item && t.userData.item.key === key && t.userData.panelIdx === activeIndex);
  if (!m) { ring.visible = false; return; }
  m.add(ring);
  const pr = m.geometry.parameters;
  ring.scale.set(pr.width + 0.04, pr.height + 0.04, 1);
  ring.position.set(0, 0, 0.005);
  ring.visible = true;
}

export function updatePopOut(tileMeshes, popKey, activePanelIdx, dt) {
  const list = Array.isArray(tileMeshes) ? tileMeshes : new Array();
  const k = Math.min(1, (Number(dt) > 0 ? Number(dt) : 0.016) * 7);
  for (let i = 0; i < list.length; i++) {
    const t = list.at(i);
    if (!t || !t.userData || !t.position || !t.scale) continue;
    const u = t.userData;
    if (!u.pop) {
      u.pop = {
        base: t.position.clone(), s: t.scale.clone(), t: 0,
        stBase: u.sticker ? u.sticker.position.clone() : null,
        stScale: u.sticker ? u.sticker.scale.clone() : null,
      };
    }
    const p = u.pop;
    if (u.sticker && !p.stBase) { p.stBase = u.sticker.position.clone(); p.stScale = u.sticker.scale.clone(); }
    const on = Boolean(popKey) && Boolean(u.item) && u.item.key === popKey && u.panelIdx === activePanelIdx;
    p.t += ((on ? 1 : 0) - p.t) * k;
    if (Math.abs(p.t) < 0.0005) p.t = 0;
    const sc = 1 + (POP_SCALE - 1) * p.t;
    t.position.z = p.base.z + POP_Z * p.t;
    t.scale.set(p.s.x * sc, p.s.y * sc, p.s.z);
    if (u.sticker && p.stBase) {
      const ox = (p.stBase.x - p.base.x) * sc, oy = (p.stBase.y - p.base.y) * sc;
      u.sticker.position.set(p.base.x + ox, p.base.y + oy, p.stBase.z + POP_Z * p.t + 0.002 * p.t);
      u.sticker.scale.set(p.stScale.x * sc, p.stScale.y * sc, p.stScale.z);
    }
  }
}
