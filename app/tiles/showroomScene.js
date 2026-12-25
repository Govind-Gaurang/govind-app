import * as THREE from 'three';
import * as TX from './textures';
import { SLAB_ITEMS, BATH_ITEMS, safeArr, kindFor } from './demoPanels';

export const mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, ...(o || {}) });

export function box(w, h, d, m, x, y, z, parent) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  if (parent) parent.add(o);
  return o;
}

export function tileMaterial(tex, finish) {
  const glossy = /glossy|polish|crystal|double/i.test(finish || '');
  const rough = glossy ? 0.06 : /rustic|cleft|3d|carv/i.test(finish || '') ? 0.68 : 0.42;
  return new THREE.MeshPhysicalMaterial({
    map: tex || null,
    color: '#ffffff',
    roughness: rough,
    metalness: glossy ? 0.06 : 0.02,
    clearcoat: glossy ? 1.0 : 0.0,
    clearcoatRoughness: glossy ? 0.05 : 0.5,
    envMapIntensity: glossy ? 1.5 : 0.6,
  });
}

export async function getTex(item, seed) {
  const kind = kindFor(item);
  try {
    return await TX.loadTileTexture({ kind, texture_url: item && item.texture_url }, seed);
  } catch {
    try { return await TX.proceduralTexture(kind, seed); } catch { return null; }
  }
}

export async function getSticker(item) {
  const text = `${item.size || ''} • ${item.finish || ''} • ${item.design_code || ''}`.toUpperCase();
  try { return await TX.stickerTexture(text); } catch { return null; }
}

export function buildReceptionist() {
  const g = new THREE.Group();
  const skin = mat('#d6a079', { roughness: 0.6 });
  const saree = mat('#8e1730', { roughness: 0.4 });
  const gold = mat('#d4af37', { roughness: 0.3, metalness: 0.7 });
  const hair = mat('#120a06', { roughness: 0.5 });
  const torso = new THREE.Group();
  g.add(torso);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.75, 24), saree);
  body.position.y = 1.05;
  torso.add(body);
  const blouse = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.28, 24), mat('#c9a227', { roughness: 0.4 }));
  blouse.position.y = 1.32;
  torso.add(blouse);
  const pallu = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.46), gold);
  pallu.position.set(-0.04, 1.0, 0.0);
  pallu.rotation.z = 0.32;
  torso.add(pallu);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 12), skin);
  neck.position.y = 1.5;
  torso.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), skin);
  head.position.y = 1.64;
  torso.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2), hair);
  cap.position.set(0, 1.65, -0.01);
  cap.rotation.x = -0.3;
  torso.add(cap);
  const mkArm = (x) => {
    const piv = new THREE.Group();
    piv.position.set(x, 1.4, 0.02);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.55, 12), skin);
    a.position.y = -0.27;
    piv.add(a);
    torso.add(piv);
    return piv;
  };
  const armL = mkArm(-0.25);
  const armR = mkArm(0.25);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.7, 28), saree);
  skirt.position.y = 0.4;
  g.add(skirt);
  g.userData = { torso, armL, armR, skirt };
  return g;
}

export function buildShell(scene) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), mat('#e5dfd3', { roughness: 0.15, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const wallM = mat('#f5f1e8', { roughness: 0.85 });
  box(24, 4.2, 0.2, wallM, 0, 2.1, -15, scene);
  box(0.2, 4.2, 30, wallM, -12, 2.1, 0, scene);
  box(0.2, 4.2, 30, wallM, 12, 2.1, 0, scene);
  box(24, 0.2, 30, mat('#ffffff', { roughness: 0.7 }), 0, 4.3, 0, scene);
  box(10, 4.2, 0.2, wallM, -7, 2.1, 15, scene);
  box(10, 4.2, 0.2, wallM, 7, 2.1, 15, scene);
  box(4, 1.0, 0.2, wallM, 0, 3.7, 15, scene);
  for (let i = 0; i < 4; i++) {
    box(0.14, 0.06, 28, mat('#ffffff', { emissive: '#fff6dc', emissiveIntensity: 1.5 }), -9 + i * 6, 4.18, 0, scene);
  }
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.3, roughness: 0.03, side: THREE.DoubleSide });
  const goldM = mat('#d4af37', { metalness: 1, roughness: 0.25 });
  const mkLeaf = (px, side) => {
    const piv = new THREE.Group();
    piv.position.set(px, 0, 15);
    scene.add(piv);
    box(1.95, 3.2, 0.05, glass, side * 1.0, 1.6, 0, piv);
    box(1.95, 0.08, 0.07, goldM, side * 1.0, 3.2, 0, piv);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 12), goldM);
    h.position.set(side * 1.8, 1.5, 0.07);
    piv.add(h);
    return piv;
  };
  const doorL = mkLeaf(-2, 1);
  const doorR = mkLeaf(2, -1);

  const desk = new THREE.Group();
  desk.position.set(-6.5, 0, 9.5);
  scene.add(desk);
  box(3.8, 1.0, 1.0, mat('#5b3a22', { roughness: 0.4 }), 0, 0.5, 0, desk);
  box(3.9, 0.07, 1.1, mat('#e6dfcd', { roughness: 0.1 }), 0, 1.03, 0, desk);
  const chair = box(0.55, 0.08, 0.55, mat('#1b1b1b'), 0.5, 0.45, -1.0, desk);
  const lady = buildReceptionist();
  lady.position.set(0.5, 0, -0.95);
  desk.add(lady);

  getTex({ kind: 'marble-light' }, 91).then((t) => {
    if (!t) return;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 7);
    floor.material.map = t;
    floor.material.needsUpdate = true;
  });

  return { doorL, doorR, lady, chair };
}

export async function buildDecorGroups(slabGroup, bathGroup, list) {
  slabGroup.clear();
  bathGroup.clear();
  const real = new Array();
  safeArr(list).forEach((r) => {
    if (/slab|2x4/i.test(r.size_key)) safeArr(r.panels).forEach((p) => safeArr(p.items).forEach((i) => real.push(i)));
  });
  const slabs = real.length >= 4 ? real.slice(0, 6).map((i, k) => ({ ...i, w: k < 3 ? 1.2 : 0.6, h: k < 3 ? 1.8 : 1.2 })) : SLAB_ITEMS;
  box(2.4, 0.1, 16.5, mat('#2f7a2f', { roughness: 0.9 }), -10.6, 0.05, 0.5, slabGroup);

  for (let i = 0; i < slabs.length; i++) {
    const s = slabs.at(i), w = s.w || 1.2, h = s.h || 1.8;
    const tex = await getTex(s, 200 + i);
    const st = await getSticker(s);
    const g = new THREE.Group();
    g.position.set(-10.5, 0.1, -6.5 + i * 2.6);
    g.rotation.y = Math.PI / 4;
    slabGroup.add(g);
    const edge = mat('#e9e6df', { roughness: 0.4 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), new Array(edge, edge, edge, edge, tileMaterial(tex, s.finish), edge));
    slab.position.y = h / 2 + 0.03;
    g.add(slab);
    if (st) {
      const sw = Math.min(0.5, w * 0.85), sh = sw * 96 / 512;
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: st, transparent: true }));
      sm.position.set(w / 2 - sw / 2 - 0.03, 0.12 + sh / 2, 0.025);
      g.add(sm);
    }
  }

  const pick = (role) => { const f = real.find((i) => i.role === role); return f ? { ...f } : { ...BATH_ITEMS[role], role }; };
  const txArr = await Promise.all(new Array(getTex(pick('LIGHT'), 301), getTex(pick('HIGHLIGHTER'), 302), getTex(pick('DARK'), 303), getTex(pick('FLOOR'), 304), getTex({ kind: 'wood' }, 305)));
  const rep = (t, a, b) => { if (!t) return t; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
  const tL = rep(txArr.at(0), 4, 2), tH = rep(txArr.at(1), 4, 1), tD = rep(txArr.at(2), 5, 3), tF = rep(txArr.at(3), 3, 3), tW = rep(txArr.at(4), 2, 1);
  bathGroup.position.set(-9, 0, -12);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), tileMaterial(tF, 'Matt')); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; bathGroup.add(fl);
  const backLow = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), tileMaterial(tL, 'High-Glossy')); backLow.position.set(0, 1.1, -2.95); bathGroup.add(backLow);
  const backHi = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), tileMaterial(tH, 'Carving')); backHi.position.set(0, 2.7, -2.95); bathGroup.add(backHi);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.2), tileMaterial(tD, 'Polished')); side.rotation.y = Math.PI / 2; side.position.set(-2.95, 2.1, 0); bathGroup.add(side);
  box(1.7, 0.78, 0.55, mat('#fff', { map: tW || null, roughness: 0.35 }), 0.3, 0.42, -2.65, bathGroup);
  box(1.8, 0.05, 0.6, mat('#ffffff', { roughness: 0.05 }), 0.3, 0.84, -2.65, bathGroup);
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), mat('#e8f6ff', { metalness: 0.9, roughness: 0.03 })); mirror.position.set(0.3, 1.95, -2.93); bathGroup.add(mirror);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), mat('#ffffff', { roughness: 0.04 })); bowl.scale.set(1.5, 0.75, 0.95); bowl.position.set(-2.6, 0.5, 0.2); bathGroup.add(bowl);
}
