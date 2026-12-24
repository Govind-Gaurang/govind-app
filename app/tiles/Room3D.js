'use client';
import { useEffect, useRef, useState } from 'react';
import { GOLD, faceUrl } from './lib';

export default function Room3D({ product }) {
  const mount = useRef(null);
  const [room, setRoom] = useState('bathroom');

  useEffect(() => {
    let stop = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
      if (stop || !mount.current) return;
      const el = mount.current;
      const W = el.clientWidth || 360;
      const H = el.clientHeight || 360;
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H);
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xeeeeee);
      const cam = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
      cam.position.set(3.2, 2.2, 4.2);
      const ctl = new OrbitControls(cam, renderer.domElement);
      ctl.target.set(0, 1, 0);
      ctl.maxPolarAngle = Math.PI / 2.05;
      scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.1));
      const sun = new THREE.DirectionalLight(0xffffff, 1.4);
      sun.position.set(3, 6, 4);
      scene.add(sun);

      const url = faceUrl(product);
      const tex = url ? await new THREE.TextureLoader().loadAsync(url).catch(() => null) : null;
      const mk = (rx, ry) => {
        if (!tex) return null;
        const t = tex.clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rx, ry);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };
      const tileMat = (rx, ry) => new THREE.MeshPhysicalMaterial({
        map: mk(rx, ry),
        color: tex ? 0xffffff : 0xcccccc,
        roughness: /glossy/i.test(product.finish || '') ? 0.1 : 0.6,
        clearcoat: /glossy/i.test(product.finish || '') ? 1 : 0
      });
      const mat = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
      const box = (w, h, d, m, x, y, z) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        o.position.set(x, y, z);
        scene.add(o);
        return o;
      };

      box(6, 0.05, 6, tileMat(6, 6), 0, 0, 0);
      box(6, 3, 0.05, room === 'bathroom' ? tileMat(5, 3) : mat(0xf3efe6), 0, 1.5, -3);
      box(0.05, 3, 6, room === 'bathroom' ? tileMat(5, 3) : mat(0xf3efe6), -3, 1.5, 0);

      if (room === 'bathroom') {
        const wc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 24), mat(0xffffff, 0.1));
        wc.position.set(-1.5, 0.25, -2.4);
        scene.add(wc);
        box(0.5, 0.7, 0.22, mat(0xffffff, 0.1), -1.5, 0.75, -2.85);
        box(0.7, 0.12, 0.5, mat(0xffffff, 0.1), 1.2, 0.85, -2.7);
        box(0.1, 0.85, 0.1, mat(0xffffff, 0.1), 1.2, 0.42, -2.8);
        box(0.04, 0.2, 0.04, mat(0xcccccc, 0.2, 1), 1.2, 1.0, -2.9);
      } else if (room === 'kitchen') {
        box(4, 0.9, 0.7, mat(0x5a4632), 0, 0.45, -2.6);
        box(4.05, 0.05, 0.75, mat(0x1b1b1b, 0.2), 0, 0.92, -2.6);
        box(0.8, 0.03, 0.5, mat(0xbfc4c8, 0.2, 1), 0.8, 0.95, -2.6);
        box(0.04, 0.3, 0.04, mat(0xcccccc, 0.2, 1), 0.8, 1.1, -2.85);
        box(4, 0.7, 0.35, mat(0x6b543a), 0, 2.2, -2.8);
      } else if (room === 'hall') {
        box(2.2, 0.45, 0.9, mat(0x7a2e2e, 0.9), 0, 0.25, -1.8);
        box(2.2, 0.5, 0.2, mat(0x7a2e2e, 0.9), 0, 0.65, -2.2);
        box(1, 0.05, 0.6, mat(0x3a2a1a, 0.3), 0, 0.35, -0.6);
        [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([a, b]) => box(0.05, 0.33, 0.05, mat(0x222222), a, 0.17, -0.6 + b));
      } else {
        for (let i = 0; i < 8; i++) {
          box(1.4, 0.06, 0.4, tileMat(2, 1), 1, 0.18 * (i + 1), 1.6 - i * 0.4);
          box(1.4, 0.18, 0.04, tileMat(2, 0.5), 1, 0.18 * i + 0.09, 1.4 - i * 0.4);
        }
        box(0.05, 1.2, 3.4, mat(0x555555, 0.3, 1), 1.75, 0.9, 0.1);
      }

      let raf;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        ctl.update();
        renderer.render(scene, cam);
      };
      loop();
      cleanup = () => {
        cancelAnimationFrame(raf);
        ctl.dispose();
        scene.traverse((o) => {
          o.geometry && o.geometry.dispose();
          [].concat(o.material || []).forEach((m) => { m.map && m.map.dispose(); m.dispose(); });
        });
        renderer.dispose();
        el.innerHTML = '';
      };
    })();
    return () => { stop = true; cleanup(); };
  }, [product, room]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ display: 'flex', gap: 6, padding: 8 }}>
        {[['bathroom', 'Bathroom'], ['kitchen', 'Kitchen'], ['hall', 'Hall'], ['stairs', 'Staircase']].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setRoom(k)}
            style={{ flex: 1, padding: 8, border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, background: room === k ? GOLD : '#2a2a2a', color: room === k ? '#111' : '#ddd', cursor: 'pointer' }}>
            {l}
          </button>
        ))}
      </div>
      <div ref={mount} style={{ flex: 1, minHeight: 300 }} />
    </div>
  );
}
