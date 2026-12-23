'use client';

import { useEffect, useRef, useState } from 'react';
import { makeCell, loadFaces } from '../../../lib/tiles/texture';
import { orientTile, MM_FT } from '../../../lib/tiles/designer-calc';

function quad(THREE, p0, p1, p2, p3, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...p0, ...p1, ...p2, ...p3], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}

function inPoly(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) {
      c = !c;
    }
  }
  return c;
}

export default function Room3D({ room, sel, orient, grout, groutColor, tileH, hlEdge, paint, view }) {
  const host = useRef(null);
  const S = useRef({});
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let dead = false;
    let ro = null;
    (async () => {
      const THREE = await import('three');
      if (dead) return;
      const el = host.current;
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0xeceff1);
      const cv = renderer.domElement;
      cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
      el.appendChild(cv);

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xa0a0a0, 1.15));
      const dl = new THREE.DirectionalLight(0xffffff, 0.7);
      dl.position.set(6, 12, 4);
      scene.add(dl);

      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
      const world = new THREE.Group();
      scene.add(world);
      const cam = { yaw: 0.6, pitch: 0.5, dist: 30, target: new THREE.Vector3(), eye: new THREE.Vector3(), inside: false, min: 1, max: 500 };

      const render = () => {
        if (cam.inside) {
          camera.position.copy(cam.eye);
          const d = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch));
          camera.lookAt(cam.eye.clone().add(d));
        } else {
          camera.position.set(
            cam.target.x + cam.dist * Math.sin(cam.yaw) * Math.cos(cam.pitch),
            cam.target.y + cam.dist * Math.sin(cam.pitch),
            cam.target.z + cam.dist * Math.cos(cam.yaw) * Math.cos(cam.pitch)
          );
          camera.lookAt(cam.target);
        }
        renderer.render(scene, camera);
      };

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        render();
      };
      ro = new ResizeObserver(resize);
      ro.observe(el);

      const ptrs = new Map();
      let pinch = 0;
      cv.addEventListener('pointerdown', (e) => {
        cv.setPointerCapture(e.pointerId);
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        pinch = 0;
      });
      cv.addEventListener('pointermove', (e) => {
        const p = ptrs.get(e.pointerId);
        if (!p) return;
        if (ptrs.size === 2) {
          ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const [a, b] = [...ptrs.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch) {
            if (cam.inside) {
              camera.fov = Math.min(95, Math.max(35, camera.fov * (pinch / d)));
              camera.updateProjectionMatrix();
            } else {
              cam.dist = Math.min(cam.max, Math.max(cam.min, cam.dist * (pinch / d)));
            }
            render();
          }
          pinch = d;
          return;
        }
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        cam.yaw += dx * (cam.inside ? -0.006 : -0.008);
        cam.pitch = Math.min(cam.inside ? 1.2 : 1.35, Math.max(cam.inside ? -1.2 : 0.05, cam.pitch + dy * (cam.inside ? -0.006 : 0.006)));
        render();
      });
      const end = (e) => {
        ptrs.delete(e.pointerId);
        pinch = 0;
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);
      cv.addEventListener('wheel', (e) => {
        e.preventDefault();
        cam.dist = Math.min(cam.max, Math.max(cam.min, cam.dist * (1 + e.deltaY * 0.001)));
        render();
      }, { passive: false });

      S.current = { THREE, renderer, scene, camera, world, cam, render, el, cv };
      setReady(true);
    })();

    return () => {
      dead = true;
      ro && ro.disconnect();
      const s = S.current;
      if (s.renderer) {
        s.world.traverse((o) => {
          o.geometry && o.geometry.dispose();
          [].concat(o.material || []).forEach((m) => {
            m.map && m.map.dispose();
            m.dispose();
          });
        });
        s.renderer.dispose();
        s.cv.remove();
      }
      S.current = {};
    };
  }, []);
  const lastKey = useRef('');
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    (async () => {
      const { THREE, world, cam, camera, renderer, render } = S.current;
      setBusy(true);
      setErr('');
      try {
        const aniso = renderer.capabilities.getMaxAnisotropy();
        const makeTex = async (product, ori) => {
          const imgs = await loadFaces(product);
          const t = orientTile(product.size, ori);
          const cell = makeCell(imgs, t, grout, groutColor, ori);
          const tx = new THREE.CanvasTexture(cell.canvas);
          tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = aniso;
          tx.repeat.set(MM_FT / (cell.cellWmm * cell.bc), MM_FT / (cell.cellHmm * cell.br));
          return tx;
        };

        const [floorTx, wallTx, hlTx] = await Promise.all([
          sel.floor ? makeTex(sel.floor, orient.floor) : null,
          sel.wall ? makeTex(sel.wall, orient.wall) : null,
          sel.hl ? makeTex(sel.hl, orient.wall) : null
        ]);
        if (stale) return;

        world.children.slice().forEach((o) => {
          world.remove(o);
          o.geometry && o.geometry.dispose();
          [].concat(o.material || []).forEach((m) => {
            m.map && m.map.dispose();
            m.dispose();
          });
        });

        const matOf = (tx, side) => new THREE.MeshLambertMaterial(tx ? { map: tx, side } : { color: 0xd9d9dc, side });
        const paintMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(paint), side: THREE.FrontSide });
        let cx, cz, span, midY;

        if (room.kind === 'stairs') {
          const W = room.w;
          const g = room.tread / 12;
          const r = room.riser / 12;
          const n = room.steps;
          const tread = matOf(floorTx, THREE.DoubleSide);
          const riser = matOf(wallTx, THREE.DoubleSide);
          for (let i = 0; i < n; i++) {
            const y = (i + 1) * r;
            const y0 = i * r;
            const z0 = i * g;
            const z1 = (i + 1) * g;
            world.add(new THREE.Mesh(quad(THREE, [0, y, z0], [W, y, z0], [W, y, z1], [0, y, z1], [0, z0, W, z0, W, z1, 0, z1]), tread));
            world.add(new THREE.Mesh(quad(THREE, [0, y0, z0], [W, y0, z0], [W, y, z0], [0, y, z0], [0, y0, W, y0, W, y, 0, y]), riser));
          }
          const prof = [[n * g, 0], [n * g, n * r]];
          for (let i = n - 1; i >= 0; i--) {
            prof.push([i * g, (i + 1) * r]);
            prof.push([i * g, i * r]);
          }
          const shape = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
          [0, W].forEach((x) => {
            const sg = new THREE.ShapeGeometry(shape);
            sg.rotateY(-Math.PI / 2);
            sg.translate(x, 0, 0);
            world.add(new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ color: 0xb9b9bd, side: THREE.DoubleSide })));
          });
          cx = W / 2;
          cz = (n * g) / 2;
          midY = (n * r) / 2;
          span = Math.max(W, n * g, n * r);
        } else {
          const { poly, edges } = room;
          const h = room.h;
          const th = Math.min(tileH, h);
          const pts = poly.map(([x, z]) => new THREE.Vector2(x, z));
          const tris = THREE.ShapeUtils.triangulateShape(pts, []);
          const fg = new THREE.BufferGeometry();
          fg.setAttribute('position', new THREE.Float32BufferAttribute(poly.flatMap(([x, z]) => [x, 0, z]), 3));
          fg.setAttribute('uv', new THREE.Float32BufferAttribute(poly.flatMap(([x, z]) => [x, z]), 2));
          const idx = [];
          tris.forEach(([i, j, k]) => {
            const ax = poly[j][0] - poly[i][0];
            const az = poly[j][1] - poly[i][1];
            const bx = poly[k][0] - poly[i][0];
            const bz = poly[k][1] - poly[i][1];
            if (az * bx - ax * bz >= 0) idx.push(i, j, k);
            else idx.push(i, k, j);
          });
          fg.setIndex(idx);
          fg.computeVertexNormals();
          world.add(new THREE.Mesh(fg, matOf(floorTx, THREE.DoubleSide)));

          const wallMat = matOf(wallTx, THREE.FrontSide);
          const hlMat = matOf(hlTx, THREE.FrontSide);
          edges.forEach((e, i) => {
            const [ax, az] = e.a;
            const [bx, bz] = e.b;
            const useHl = sel.hl && i === hlEdge;
            const tileTop = sel.wall || useHl ? th : 0;
            if (tileTop > 0) {
              world.add(new THREE.Mesh(quad(THREE, [ax, 0, az], [bx, 0, bz], [bx, tileTop, bz], [ax, tileTop, az], [0, 0, e.len, 0, e.len, tileTop, 0, tileTop]), useHl ? hlMat : wallMat));
            }
            if (h > tileTop) {
              world.add(new THREE.Mesh(quad(THREE, [ax, tileTop, az], [bx, tileTop, bz], [bx, h, bz], [ax, h, az], [0, 0, 1, 0, 1, 1, 0, 1]), paintMat));
            }
          });
          const xs = poly.map((p) => p[0]);
          const zs = poly.map((p) => p[1]);
          cx = (Math.min(...xs) + Math.max(...xs)) / 2;
          cz = (Math.min(...zs) + Math.max(...zs)) / 2;
          midY = h * 0.35;
          span = Math.max(Math.max(...xs), Math.max(...zs), h);
          if (!inPoly(poly, cx, cz)) {
            cx = Math.max(...xs) / 4;
            cz = Math.max(...zs) / 4;
          }
        }

        cam.inside = view === 'inside' && room.kind === 'room';
        cam.target.set(cx, midY, cz);
        cam.eye.set(cx, Math.min(5.3, (room.h || 6) - 0.7), cz);
        cam.min = span * 0.6;
        cam.max = span * 4;
        const key = JSON.stringify([room.kind === 'room' ? room.poly : [room.w, room.steps, room.tread, room.riser], room.h, cam.inside]);
        if (key !== lastKey.current) {
          lastKey.current = key;
          cam.dist = span * 1.9;
          if (cam.inside) {
            cam.yaw = 0.4;
            cam.pitch = 0;
            camera.fov = 70;
          } else {
            cam.yaw = room.kind === 'stairs' ? Math.PI - 0.6 : 0.6;
            cam.pitch = 0.5;
            camera.fov = 45;
          }
          camera.updateProjectionMatrix();
        }
        render();
      } catch (e) {
        if (!stale) setErr(e.message);
      }
      if (!stale) setBusy(false);
    })();
    return () => { stale = true; };
  }, [ready, room, sel.floor, sel.wall, sel.hl, orient.floor, orient.wall, grout, groutColor, tileH, hlEdge, paint, view]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={host} style={{ width: '100%', height: '100%' }} />
      {busy && <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 12, padding: '4px 10px', borderRadius: 8 }}>Rendering 3D…</div>}
      {err && <div style={{ position: 'absolute', top: 8, left: 8, right: 8, background: '#E23744', color: '#fff', fontSize: 12, padding: '6px 10px', borderRadius: 8 }}>{err}</div>}
      <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center', fontSize: 11, color: '#475569', pointerEvents: 'none', fontWeight: 700 }}>
        Drag to rotate 360° • Pinch to zoom
      </div>
    </div>
  );
}
