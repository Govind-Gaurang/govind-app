import { makeCell, loadFaces } from "../tiles/texture";
import { orientTile } from "../tiles/designer-calc";
import { buildCharacter } from "./character";

export const ROOM = { w: 12, d: 10, h: 4 };
const LIGHT = { hemi: 0.45, spot: 55, env: 1 };
const DESK = { x0: 3.0, x1: 5.6, z0: 2.7, z1: 4.1 };
const MARKERS = [[-3.5, -2.6], [0, -2.6], [3.5, -2.6], [-3.2, 0.4], [0.2, 0.4], [3.5, 0.2], [0, 3.6], [-1.3, 3.0]];

export function finishParams(name) {
  const f = (name || "").toLowerCase();
  if (/high.?gloss|glossy|polish|mirror|gvt|pgvt/.test(f)) return { r: 0.06, env: 1.25 };
  if (/sugar|satin/.test(f)) return { r: 0.4, env: 0.9 };
  if (/carv/.test(f)) return { r: 0.5, env: 0.8 };
  if (/matt|matte|rustic|punch|wood|3d|stone|anti/.test(f)) return { r: 0.82, env: 0.6 };
  return { r: 0.3, env: 1 };
}

const NAME_COLORS = {
  white: 0xf7f7f5, ivory: 0xf2ecd8, cream: 0xefe6cf, black: 0x1a1a1c, grey: 0x9b9ea3,
  gray: 0x9b9ea3, beige: 0xd9c8a8, brown: 0x6b4a2f, blue: 0x3d6fb6, green: 0x3f8f63, red: 0xb83a3a, pink: 0xe9b8c4
};
export const colorFromName = (n) => {
  const k = Object.keys(NAME_COLORS).find((x) => (n || "").toLowerCase().includes(x));
  return k ? NAME_COLORS[k] : 0xf7f7f5;
};

function textTexture(THREE, text, sub) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 576;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1024, 576);
  g.addColorStop(0, "#1c1c1c");
  g.addColorStop(1, "#3a1015");
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 576);
  x.fillStyle = "#E23744";
  x.beginPath();
  x.arc(512, 210, 90, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#fff";
  x.font = "bold 120px system-ui, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("G", 512, 215);
  x.font = "bold 58px system-ui, sans-serif";
  x.fillText(text, 512, 380);
  x.font = "36px system-ui, sans-serif";
  x.fillStyle = "#cfcfd4";
  x.fillText(sub, 512, 450);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function createShowroom(container, cb = {}) {
  const THREE = await import("three");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 2, powerPreference: "high-performance" });
  } catch {
    cb.onError && cb.onError("This phone could not start 3D graphics (WebGL).");
    return null;
  }
  let pr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const cv = renderer.domElement;
  cv.style.cssText = "width:100%;height:100%;display:block;touch-action:none;outline:none";
  container.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfe3e8);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = LIGHT.env;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, LIGHT.hemi));

  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 60);
  camera.rotation.order = "YXZ";
  const eye = { x: 0, z: 4.0, yaw: 0, pitch: -0.05, y: 1.6 };
  let target = null;

  const std = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const scaleUV = (geo, w, h) => {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
    return geo;
  };

  const { w: RW, d: RD, h: RH } = ROOM;
  const surfaces = {};
  const addSurface = (key, label, wM, hM, pos, rot, color, rough) => {
    const mat = std(color, rough);
    const mesh = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(wM, hM), wM, hM), mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.userData = { surface: key };
    scene.add(mesh);
    surfaces[key] = { mesh, mat, label, wM, hM, token: 0 };
  };
  addSurface("floor", "Floor", RW, RD, [0, 0, 0], [-Math.PI / 2, 0, 0], 0xd9d7d2, 0.5);
  addSurface("left", "Left wall", RD, RH, [-RW / 2, RH / 2, 0], [0, Math.PI / 2, 0], 0xf1eee8, 0.9);
  addSurface("back", "Back wall", RW, RH, [0, RH / 2, -RD / 2], [0, 0, 0], 0xf1eee8, 0.9);
  addSurface("right", "Right wall", RD, RH, [RW / 2, RH / 2, 0], [0, -Math.PI / 2, 0], 0xf1eee8, 0.9);
  const plain = (geo, color, pos, rot, rough = 0.9) => {
    const m = new THREE.Mesh(geo, std(color, rough));
    m.position.set(...pos);
    m.rotation.set(...rot);
    scene.add(m);
    return m;
  };
  plain(new THREE.PlaneGeometry(RW, RH), 0xeceae6, [0, RH / 2, RD / 2], [0, Math.PI, 0]);
  plain(new THREE.PlaneGeometry(RW, RD), 0xfbfbfa, [0, RH, 0], [Math.PI / 2, 0, 0]);
  surfaces.floor.mesh.userData.floor = true;
  const lamp = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,244,214,.55)");
    g.addColorStop(1, "rgba(255,244,214,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  [-4, 0, 4].forEach((x) => [-3, 0, 3].forEach((z) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 14), lamp);
    d.position.set(x, RH - 0.02, z);
    scene.add(d);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.012, z);
    scene.add(p);
  }));
  [[-3, -2], [3, 0]].forEach(([x, z]) => {
    const s = new THREE.SpotLight(0xfff1d6, LIGHT.spot, 14, 0.85, 0.6, 2);
    s.position.set(x, RH - 0.1, z);
    s.target.position.set(x, 0, z);
    scene.add(s, s.target);
  });

  const markers = MARKERS.map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.26, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
    m.position.set(x, 0.03, z);
    m.userData = { marker: [x, z] };
    scene.add(m);
    return m;
  });

  const desk = new THREE.Group();
  const dw = DESK.x1 - DESK.x0;
  const dd = DESK.z1 - DESK.z0;
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(dw, 1.0, dd), std(0x2a2d34, 0.5));
  deskBody.position.y = 0.5;
  desk.add(deskBody);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.1, 0.06, dd + 0.1), std(0xe8e6e1, 0.2));
  deskTop.position.y = 1.03;
  desk.add(deskTop);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshBasicMaterial({ map: textTexture(THREE, "GOVIND", "Morbi Tiles & Sanitaryware") }));
  logo.position.set(0, 0.55, dd / 2 + 0.01);
  desk.add(logo);
  desk.position.set((DESK.x0 + DESK.x1) / 2, 0, (DESK.z0 + DESK.z1) / 2);
  scene.add(desk);

  const host = buildCharacter(THREE, { shirt: 0xe23744 });
  host.group.position.set(2.4, 0, 3.3);
  scene.add(host.group);
  host.group.traverse((o) => { if (o.isMesh) o.userData.host = true; });

  const tvGroup = new THREE.Group();
  tvGroup.position.set(0, 2.25, -RD / 2 + 0.05);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.34, 1.94, 0.08), std(0x0b0b0d, 0.3, 0.4));
  tvGroup.add(bezel);
  const logoTex = textTexture(THREE, "GOVIND SHOWROOM", "Morbi Factory Video Ads");
  const screenMat = new THREE.MeshBasicMaterial({ map: logoTex, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), screenMat);
  screen.position.z = 0.045;
  screen.userData.tv = true;
  tvGroup.add(screen);
  scene.add(tvGroup);

  const video = document.createElement("video");
  video.crossOrigin = "anonymous";
  video.playsInline = true;
  video.muted = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  let ads = [];
  let adIdx = -1;
  let failures = 0;
  const showLogo = () => { screenMat.map = logoTex; screenMat.needsUpdate = true; };
  const playAd = (i) => {
    if (!ads.length) return showLogo();
    adIdx = i % ads.length;
    const ad = ads[adIdx];
    video.src = ad.video_url;
    video.loop = false;
    video.currentTime = 0;
    screenMat.map = videoTex;
    screenMat.needsUpdate = true;
    video.play().then(() => { failures = 0; cb.onAdStart && cb.onAdStart(ad); }).catch(() => {});
  };
  video.addEventListener("ended", () => { cb.onAdComplete && cb.onAdComplete(ads[adIdx]); playAd(adIdx + 1); });
  video.addEventListener("error", () => { failures++; if (failures >= ads.length) showLogo(); else playAd(adIdx + 1); });

  const at = (mesh, x, y, z) => { mesh.position.set(x, y, z); return mesh; };
  const fixtures = {};
  const mkFix = (cat, build) => {
    const g = new THREE.Group();
    const mats = [];
    const M = (c, r = 0.08) => { const m = std(c, r); m.userData.ware = true; mats.push(m); return m; };
    build(g, M);
    g.traverse((o) => { if (o.isMesh) o.userData.fixture = cat; });
    scene.add(g);
    fixtures[cat] = { g, mats };
    return g;
  };
  const ceramic = 0xf7f7f5;
  mkFix("closet", (g, M) => {
    const m = M(ceramic);
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), m);
    base.scale.set(0.34, 0.3, 0.48);
    base.position.set(0, 0.34, 0.05);
    g.add(base);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.3, 14), m);
    ped.position.set(0, 0.15, -0.05);
    ped.name = "pedestal";
    g.add(ped);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.2), m);
    tank.position.set(0, 0.62, -0.32);
    g.add(tank);
    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), std(0xeeeeee, 0.3));
    seat.rotation.x = Math.PI / 2;
    seat.scale.y = 1.35;
    seat.position.set(0, 0.49, 0.08);
    g.add(seat);
    g.position.set(-5.55, 0, 4.2);
    g.rotation.y = Math.PI / 2;
  });
  mkFix("cistern", (g, M) => {
    const m = M(ceramic);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.16), m), 0, 1.55, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), std(0xcccccc, 0.3, 0.8)), 0, 1.05, 0.02));
    g.position.set(-5.9, 0, 4.2);
    g.rotation.y = Math.PI / 2;
  });
  mkFix("urinal", (g, M) => {
    const m = M(ceramic);
    const u = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.75), m);
    u.scale.set(0.3, 0.55, 0.28);
    u.position.set(0, 1.0, 0.1);
    g.add(u);
    g.position.set(-5.85, 0, 3.0);
    g.rotation.y = Math.PI / 2;
  });
  mkFix("basin", (g, M) => {
    const m = M(ceramic);
    const cab = std(0x5b4636, 0.5);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.62, 0.45), cab), 0, 0.31, 0));
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m);
    bowl.scale.set(0.34, 0.2, 0.26);
    bowl.position.set(0, 0.7, 0.02);
    g.add(bowl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.5), m);
    top.position.y = 0.65;
    g.add(top);
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.25, 8), std(0xd8d8dc, 0.15, 0.9)), 0, 0.82, -0.17));
    g.position.set(-5.7, 0, 1.9);
    g.rotation.y = Math.PI / 2;
  });
  const kitchen = new THREE.Group();
  kitchen.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.86, 0.62), std(0x3b3f47, 0.5)), 0, 0.43, 0));
  kitchen.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.05, 0.68), std(0xe9e7e2, 0.15)), 0, 0.885, 0));
  kitchen.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.4), std(0xb8bcc4, 0.2, 0.9)), -0.5, 0.91, 0));
  kitchen.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), std(0x151517, 0.3, 0.5)), 0.6, 0.91, 0));
  kitchen.position.set(-3.3, 0, RD / 2 - 0.4);
  scene.add(kitchen);
  async function applyTile(key, product, o) {
    const s = surfaces[key];
    if (!s) return;
    const token = ++s.token;
    const imgs = await loadFaces(product);
    if (token !== s.token) return;
    const t = orientTile(product.size, o.orientation);
    const cell = makeCell(imgs, t, o.grout, o.groutColor, o.orientation);
    const tx = new THREE.CanvasTexture(cell.canvas);
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tx.repeat.set(1000 / (cell.cellWmm * cell.bc), 1000 / (cell.cellHmm * cell.br));
    const old = s.mat.map;
    const p = finishParams(product.finish);
    s.mat.map = tx;
    s.mat.color.set(0xffffff);
    s.mat.roughness = p.r;
    s.mat.envMapIntensity = p.env;
    s.mat.needsUpdate = true;
    old && old.dispose();
  }

  function clearTile(key, color) {
    const s = surfaces[key];
    if (!s) return;
    s.token++;
    s.mat.map && s.mat.map.dispose();
    s.mat.map = null;
    s.mat.color.set(color);
    s.mat.needsUpdate = true;
  }

  function setSanitary(item) {
    const cats = {
      ONE_PIECE_CLOSET: "closet",
      WALL_HUNG: "closet",
      WASH_BASIN_TABLE: "basin",
      WASH_BASIN_PEDESTAL: "basin",
      URINAL: "urinal",
      CISTERN: "cistern"
    };
    const key = cats[String(item.sub_type || "").toUpperCase()] || "closet";
    const f = fixtures[key];
    if (!f) return null;
    const col = colorFromName(item.color_family || item.name);
    const matt = /matt|matte/i.test(item.finish || "");
    f.mats.forEach((m) => {
      m.color.set(col);
      m.roughness = matt ? 0.7 : 0.08;
      m.emissive.set(0x331a1a);
    });
    setTimeout(() => f.mats.forEach((m) => m.emissive.set(0x000000)), 700);
    if (key === "closet") {
      const ped = f.g.getObjectByName("pedestal");
      const hung = String(item.sub_type || "").toUpperCase() === "WALL_HUNG";
      if (ped) ped.visible = !hung;
      f.g.position.y = hung ? 0.35 : 0;
    }
    return key;
  }

  const clampPos = (x, z) => [Math.max(-RW / 2 + 0.6, Math.min(RW / 2 - 0.6, x)), Math.max(-RD / 2 + 0.9, Math.min(RD / 2 - 0.6, z))];
  const inDesk = (x, z) => x > DESK.x0 - 0.45 && x < DESK.x1 + 0.45 && z > DESK.z0 - 0.45 && z < DESK.z1 + 0.45;
  function moveTo(x, z) {
    const [cx, cz] = clampPos(x, z);
    if (!inDesk(cx, cz)) target = [cx, cz];
  }

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pickables = () => [...markers, screen, ...Object.values(surfaces).map((s) => s.mesh), ...Object.values(fixtures).map((f) => f.g), host.group];

  function tap(cx, cy) {
    const r = cv.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables(), true)[0];
    if (!hit) return;
    const o = hit.object;
    const u = o.userData;
    if (u.marker) return moveTo(u.marker[0], u.marker[1]);
    if (u.tv) return cb.onTV && cb.onTV(ads[adIdx] || null);
    if (u.fixture) return cb.onFixture && cb.onFixture(u.fixture);
    if (u.host) return cb.onHost && cb.onHost();
    if (u.floor) {
      moveTo(hit.point.x, hit.point.z);
      return cb.onSelectSurface && cb.onSelectSurface("floor");
    }
    if (u.surface) return cb.onSelectSurface && cb.onSelectSurface(u.surface);
  }

  const ptrs = new Map();
  let down = null;
  let pinch = 0;
  const onDown = (e) => {
    cv.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    pinch = 0;
  };
  const onMove = (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    if (ptrs.size === 2) {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) {
        camera.fov = Math.max(45, Math.min(88, camera.fov * (pinch / d)));
        camera.updateProjectionMatrix();
      }
      pinch = d;
      if (down) down.moved = 99;
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (down) down.moved += Math.abs(dx) + Math.abs(dy);
    const k = (camera.fov / 68) * 0.0045;
    eye.yaw += dx * k;
    eye.pitch = Math.max(-1.1, Math.min(1.1, eye.pitch + dy * k));
  };
  const onUp = (e) => {
    ptrs.delete(e.pointerId);
    if (down && ptrs.size === 0 && down.moved < 8 && performance.now() - down.t < 450) tap(e.clientX, e.clientY);
    if (ptrs.size === 0) down = null;
    pinch = 0;
  };
  cv.addEventListener("pointerdown", onDown);
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerup", onUp);
  cv.addEventListener("pointercancel", onUp);

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let raf = 0;
  let last = performance.now();
  let frame = 0;
  let slow = 0;
  let alive = true;
  const headV = new THREE.Vector3();

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame++;
    if (target) {
      const dx = target[0] - eye.x;
      const dz = target[1] - eye.z;
      const dist = Math.hypot(dx, dz);
      const step = Math.min(dist, (1.2 + Math.min(dist, 3) * 0.6) * dt);
      if (dist < 0.02) target = null;
      else {
        const nx = eye.x + (dx / dist) * step;
        const nz = eye.z + (dz / dist) * step;
        if (!inDesk(nx, eye.z)) eye.x = nx;
        if (!inDesk(eye.x, nz)) eye.z = nz;
      }
    }
    camera.position.set(eye.x, eye.y + (target ? Math.sin(now * 0.012) * 0.015 : 0), eye.z);
    camera.rotation.set(eye.pitch, eye.yaw, 0);

    host.update(now / 1000);
    host.group.rotation.y += (Math.atan2(eye.x - host.group.position.x, eye.z - host.group.position.z) - host.group.rotation.y) * Math.min(1, dt * 2);
    const pulse = 1 + 0.12 * Math.sin(now * 0.004);
    markers.forEach((m) => m.scale.setScalar(pulse));

    if (frame % 3 === 0 && cb.onHostScreen) {
      headV.set(host.group.position.x, 2.1, host.group.position.z).project(camera);
      const w = container.clientWidth;
      const h = container.clientHeight;
      cb.onHostScreen((headV.x * 0.5 + 0.5) * w, (-headV.y * 0.5 + 0.5) * h, headV.z < 1 && Math.abs(headV.x) < 1.1 && headV.y > -1.1 && headV.y < 1.1);
    }
    slow = slow * 0.95 + dt * 0.05;
    if (frame % 90 === 0 && slow > 0.028 && pr > 0.75) {
      pr -= 0.25;
      renderer.setPixelRatio(pr);
      resize();
    }
    renderer.render(scene, camera);
  }

  const onVis = () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; video.pause(); }
    else if (alive && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); video.play().catch(() => {}); }
  };
  document.addEventListener("visibilitychange", onVis);
  raf = requestAnimationFrame(loop);
  cb.onReady && cb.onReady();

  return {
    ROOM,
    surfaces: Object.fromEntries(Object.entries(surfaces).map(([k, s]) => [k, { label: s.label, wM: s.wM, hM: s.hM }])),
    applyTile,
    clearTile,
    setSanitary,
    moveTo,
    lookAtHost() {
      eye.yaw = Math.atan2(-(host.group.position.x - eye.x), -(host.group.position.z - eye.z));
      eye.pitch = 0;
    },
    setAds(list) {
      ads = list || [];
      failures = 0;
      if (ads.length) playAd(0);
      else { video.pause(); showLogo(); }
    },
    setMuted(m) { video.muted = m; },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      video.pause();
      video.removeAttribute("src");
      video.load();
      videoTex.dispose();
      logoTex.dispose();
      glowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        o.geometry && o.geometry.dispose();
        [].concat(o.material || []).forEach((m) => { m.map && m.map.dispose(); m.dispose(); });
      });
      renderer.dispose();
      renderer.forceContextLoss();
      cv.remove();
    }
  };
}
