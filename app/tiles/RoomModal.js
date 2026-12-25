'use client';
import { useEffect, useRef, useState } from 'react';
import { GOLD, faceUrl } from './lib';
import { proceduralTexture } from './textures';
import { kindFor } from './demoPanels';

export default function RoomModal({ product, onClose }) {
  const [tab, setTab] = useState('photo');
  const [photo, setPhoto] = useState(null);
  const [room, setRoom] = useState('bathroom');
  const [texUrl, setTexUrl] = useState(faceUrl(product) || product?.image_url || product?.url || '');
  const [pts, setPts] = useState(new Array(
    { x: 0.25, y: 0.55 },
    { x: 0.75, y: 0.55 },
    { x: 0.9, y: 0.92 },
    { x: 0.1, y: 0.92 }
  ));
  const [drag, setDrag] = useState(-1);
  const cv = useRef(null);
  const threeBox = useRef(null);

  useEffect(() => {
    const direct = faceUrl(product) || product?.image_url || product?.url || product?.texture_url;
    if (direct) {
      setTexUrl(direct);
      return;
    }
    let alive = true;
    proceduralTexture(kindFor(product), 101).then((t) => {
      if (!alive || !t || !t.image) return;
      try {
        const dataUrl = t.image.toDataURL('image/png');
        setTexUrl(dataUrl);
      } catch {}
      t.dispose?.();
    });
    return () => { alive = false; };
  }, [product]);

  useEffect(() => {
    if (tab !== 'photo' || !photo || !cv.current) return;
    const c = cv.current;
    const ctx = c.getContext('2d');
    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    const tile = new Image();
    tile.crossOrigin = 'anonymous';
    bg.onload = () => {
      c.width = 720;
      c.height = Math.round((bg.height / bg.width) * 720);
      ctx.drawImage(bg, 0, 0, c.width, c.height);
      const draw = () => {
        const p = pts.map((v) => ({ x: v.x * c.width, y: v.y * c.height }));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p.at(0).x, p.at(0).y);
        p.slice(1).forEach((q) => ctx.lineTo(q.x, q.y));
        ctx.closePath();
        ctx.clip();
        if (tile.complete && tile.naturalWidth) {
          const pat = ctx.createPattern(tile, 'repeat');
          if (pat) {
            ctx.fillStyle = pat;
            ctx.fillRect(0, 0, c.width, c.height);
          }
        } else {
          ctx.fillStyle = 'rgba(212,175,55,0.28)';
          ctx.fillRect(0, 0, c.width, c.height);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        for (let r = 1; r < 6; r++) {
          const t = r / 6;
          ctx.beginPath();
          ctx.moveTo(p.at(0).x + (p.at(3).x - p.at(0).x) * t, p.at(0).y + (p.at(3).y - p.at(0).y) * t);
          ctx.lineTo(p.at(1).x + (p.at(2).x - p.at(1).x) * t, p.at(1).y + (p.at(2).y - p.at(1).y) * t);
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.at(0).x, p.at(0).y);
        p.slice(1).forEach((q) => ctx.lineTo(q.x, q.y));
        ctx.closePath();
        ctx.stroke();
        p.forEach((q) => {
          ctx.fillStyle = GOLD;
          ctx.beginPath();
          ctx.arc(q.x, q.y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      };
      if (texUrl) {
        tile.onload = draw;
        tile.onerror = draw;
        tile.src = texUrl;
      } else {
        draw();
      }
    };
    bg.src = photo;
  }, [tab, photo, pts, texUrl]);
  useEffect(() => {
    if (tab !== '3d' || !threeBox.current) return;
    let stop = false;
    let renderer;
    let raf;
    (async () => {
      const THREE = await import('three');
      if (stop || !threeBox.current) return;
      const el = threeBox.current;
      el.innerHTML = '';
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(el.clientWidth, 340);
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1b1a17);
      const cam = new THREE.PerspectiveCamera(55, el.clientWidth / 340, 0.1, 50);
      cam.position.set(0, 1.5, 4.2);
      cam.lookAt(0, 1.1, 0);
      scene.add(new THREE.AmbientLight(0xffffff, 1.0));
      const dl = new THREE.DirectionalLight(0xffffff, 1.2);
      dl.position.set(2, 4, 3);
      scene.add(dl);

      let tex = null;
      if (texUrl) {
        tex = new THREE.TextureLoader().load(texUrl);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 4);
      }
      const tileMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: tex ? 0xffffff : 0xd8cfc0,
        roughness: /glossy|polish|crystal/i.test(product?.finish || '') ? 0.08 : 0.65,
      });
      const wallMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: tex ? 0xffffff : 0xebe6dc,
        roughness: 0.25,
      });

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), tileMat);
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), wallMat);
      back.position.set(0, 1.5, -2.5);
      scene.add(back);

      if (room === 'bathroom') {
        const tub = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 }));
        tub.position.set(-1.3, 0.28, -1.9);
        scene.add(tub);
        const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshStandardMaterial({ color: 0xcfe8f5, metalness: 0.85, roughness: 0.05 }));
        mirror.position.set(1.1, 1.6, -2.48);
        scene.add(mirror);
      } else if (room === 'kitchen') {
        const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.75), new THREE.MeshStandardMaterial({ color: 0x3a2e25 }));
        counter.position.set(0, 0.45, -2.0);
        scene.add(counter);
        const top = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.06, 0.82), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.08 }));
        top.position.set(0, 0.93, -2.0);
        scene.add(top);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 0.4), new THREE.MeshStandardMaterial({ color: 0x4b3b2f }));
        cab.position.set(0, 2.2, -2.25);
        scene.add(cab);
      } else if (room === 'hall') {
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0x5c4738 }));
        sofa.position.set(0, 0.33, -1.7);
        scene.add(sofa);
      } else {
        for (let i = 0; i < 6; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.34), tileMat);
          step.position.set(0, 0.09 + i * 0.18, -0.4 - i * 0.34);
          scene.add(step);
        }
      }
      const loop = () => {
        if (stop) return;
        raf = requestAnimationFrame(loop);
        renderer.render(scene, cam);
      };
      loop();
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      renderer?.dispose();
    };
  }, [tab, room, texUrl, product]);

  const onMove = (e) => {
    if (drag < 0 || !cv.current) return;
    const r = cv.current.getBoundingClientRect();
    const t = e.touches ? e.touches.at(0) : e;
    const x = Math.min(0.98, Math.max(0.02, (t.clientX - r.left) / r.width));
    const y = Math.min(0.98, Math.max(0.02, (t.clientY - r.top) / r.height));
    setPts((p) => p.map((v, i) => (i === drag ? { x, y } : v)));
  };

  const down = (e) => {
    if (!cv.current) return;
    const r = cv.current.getBoundingClientRect();
    const t = e.touches ? e.touches.at(0) : e;
    const x = (t.clientX - r.left) / r.width;
    const y = (t.clientY - r.top) / r.height;
    const idx = pts.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 0.08);
    if (idx >= 0) setDrag(idx);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,.92)', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, background: '#14110c' }}>
        <button type="button" onClick={() => setTab('photo')} style={{ flex: 1, padding: 9, border: 'none', borderRadius: 8, fontWeight: 700, background: tab === 'photo' ? GOLD : '#2a2a2a', color: tab === 'photo' ? '#111' : '#fff' }}>My Room Photo</button>
        <button type="button" onClick={() => setTab('3d')} style={{ flex: 1, padding: 9, border: 'none', borderRadius: 8, fontWeight: 700, background: tab === '3d' ? GOLD : '#2a2a2a', color: tab === '3d' ? '#111' : '#fff' }}>3D Room</button>
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: '#fff', fontSize: 22, padding: '0 8px' }}>✕</button>
      </div>

      {tab === 'photo' ? (
        <div style={{ flex: 1, overflow: 'auto', padding: 12, textAlign: 'center' }}>
          <label style={{ display: 'inline-block', padding: '12px 18px', borderRadius: 10, background: GOLD, color: '#111', fontWeight: 700, marginBottom: 10 }}>
            Upload or Take Room Photo
            <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.at(0); if (f) setPhoto(URL.createObjectURL(f)); }} />
          </label>
          {photo && (
            <>
              <div style={{ fontSize: 12, color: '#bbb', marginBottom: 6 }}>Drag the 4 gold corners to match your floor or wall</div>
              <canvas ref={cv} onMouseDown={down} onMouseMove={onMove} onMouseUp={() => setDrag(-1)}
                onTouchStart={down} onTouchMove={onMove} onTouchEnd={() => setDrag(-1)}
                style={{ width: '100%', maxWidth: 480, borderRadius: 10, touchAction: 'none' }} />
              <a download="govind-tile-preview.png" href={cv.current?.toDataURL()}
                onClick={(e) => { if (cv.current) e.currentTarget.href = cv.current.toDataURL(); }}
                style={{ display: 'inline-block', marginTop: 10, padding: '10px 18px', borderRadius: 8, background: '#25d366', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>
                Save Preview Photo
              </a>
            </>
          )}
        </div>
      ) : (
        <div style={{ flex: 1, padding: 12 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {new Array('bathroom', 'kitchen', 'hall', 'staircase').map((r) => (
              <button key={r} type="button" onClick={() => setRoom(r)}
                style={{ flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none', fontWeight: 700, textTransform: 'capitalize', background: room === r ? GOLD : '#2a2a2a', color: room === r ? '#111' : '#fff' }}>
                {r}
              </button>
            ))}
          </div>
          <div ref={threeBox} style={{ width: '100%', height: 340, borderRadius: 12, overflow: 'hidden' }} />
        </div>
      )}
    </div>
  );
}
