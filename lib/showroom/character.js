export function buildCharacter(THREE, o = {}) {
  const c = { skin: 0xf0c4a0, shirt: 0xe23744, pants: 0x2b2f3a, hair: 0x1c1c1c, helmet: null, ...o };
  const L = (color) => new THREE.MeshLambertMaterial({ color });
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const put = (geo, mat, x, y, z, parent = body) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const skin = L(c.skin);
  const shirt = L(c.shirt);
  const pants = L(c.pants);
  put(new THREE.CapsuleGeometry(0.23, 0.5, 4, 12), shirt, 0, 1.05, 0);
  [-0.11, 0.11].forEach((x) => {
    put(new THREE.CylinderGeometry(0.09, 0.085, 0.62, 10), pants, x, 0.32, 0);
    put(new THREE.BoxGeometry(0.15, 0.08, 0.26), L(0x15151a), x, 0.04, 0.05);
  });

  const head = new THREE.Group();
  head.position.set(0, 1.68, 0);
  body.add(head);
  put(new THREE.SphereGeometry(0.21, 20, 16), skin, 0, 0, 0, head);
  if (c.helmet) {
    put(new THREE.SphereGeometry(0.235, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), L(c.helmet), 0, 0.02, 0, head);
    put(new THREE.BoxGeometry(0.34, 0.07, 0.1), L(0x20242c), 0, 0.06, 0.17, head);
  } else {
    put(new THREE.SphereGeometry(0.218, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), L(c.hair), 0, 0.025, -0.01, head);
  }
  const eye = L(0x111111);
  [-0.075, 0.075].forEach((x) => put(new THREE.SphereGeometry(0.025, 8, 8), eye, x, -0.01, 0.195, head));
  const smile = put(new THREE.TorusGeometry(0.07, 0.014, 6, 14, Math.PI), L(0x8a2a2a), 0, -0.08, 0.2, head);
  smile.rotation.z = Math.PI;

  const arm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.31, 1.36, 0);
    body.add(pivot);
    put(new THREE.CapsuleGeometry(0.06, 0.4, 4, 8), shirt, 0, -0.27, 0, pivot);
    put(new THREE.SphereGeometry(0.07, 10, 8), skin, 0, -0.55, 0, pivot);
    pivot.rotation.z = side * 0.12;
    return pivot;
  };
  const armL = arm(-1);
  const armR = arm(1);
  const state = { wave: true };

  return {
    group,
    head,
    setWave(v) { state.wave = v; },
    update(t) {
      body.scale.y = 1 + 0.014 * Math.sin(t * 2.1);
      head.rotation.z = 0.04 * Math.sin(t * 1.1);
      armR.rotation.z = state.wave ? 2.45 + 0.32 * Math.sin(t * 6.5) : 0.12 + 0.03 * Math.sin(t * 2.1);
      armL.rotation.z = -0.12 - 0.03 * Math.sin(t * 2.1);
    }
  };
}
