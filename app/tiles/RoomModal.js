'use client';
import { useEffect, useRef, useState } from 'react';
import { GOLD, faceUrl } from './lib';
import { proceduralTexture } from './textures';
import { kindFor } from './demoPanels';

export default function RoomModal({ product, onClose }) {
  const [tab, setTab] = useState('photo');
  const [photo, setPhoto] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [roomL, setRoomL] = useState(12);
  const [roomW, setRoomW] = useState(10);
  const [tilesAcross, setTilesAcross] = useState(5);
  const [groutPx, setGroutPx] = useState(3);
  const [texUrl, setTexUrl] = useState(faceUrl(product) || product?.image_url || product?.url || '');
  const [pts, setPts] = useState(new Array(
    { x: 0.15, y: 0.22 },
    { x: 0.85, y: 0.22 },
    { x: 0.85, y: 0.85 },
    { x: 0.15, y: 0.85 }
  ));
  const [drag, setDrag] = useState(-1);
  const cv = useRef(null);
  const threeBox = useRef(null);

  const handleFile = (e) => {
    const f = e.target.files?.at(0);
    if (!f) return;
    setPhotoName(f.name || 'Camera Photo');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhoto(reader.result);
    };
    reader.readAsDataURL(f);
  };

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
        setTexUrl(t.image.toDataURL('image/png'));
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
    const tile = new Image();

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
          const minX = Math.min(p.at(0).x, p.at(1).x, p.at(2).x, p.at(3).x);
          const maxX = Math.max(p.at(0).x, p.at(1).x, p.at(2).x, p.at(3).x);
          const boxW = Math.max(120, maxX - minX);
          const tileSize = Math.max(36, Math.round(boxW / Math.max(2, tilesAcross)));
          const off = document.createElement('canvas');
          off.width = tileSize + groutPx;
          off.height = tileSize + groutPx;
          const octx = off.getContext('2d');
          octx.fillStyle = '#e5e0d6';
          octx.fillRect(0, 0, off.width, off.height);
          octx.drawImage(tile, 0, 0, tileSize, tileSize);
          const pat = ctx.createPattern(off, 'repeat');
          if (pat) {
            ctx.globalAlpha = 0.94;
            ctx.fillStyle = pat;
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.globalAlpha = 1.0;
          }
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
          ctx.arc(q.x, q.y, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2.5;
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
  }, [tab, photo, pts, texUrl, tilesAcross, groutPx]);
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
      renderer.setSize(el.clientWidth, 320);
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1b1a17);

      const wScale = Math.max(3.5, Math.min(9, (Number(roomW) || 10) * 0.45));
      const lScale = Math.max(3.5, Math.min(9, (Number(roomL) || 12) * 0.45));

      const cam = new THREE.PerspectiveCamera(56, el.clientWidth / 320, 0.1, 50);
      cam.position.set(0, 1.55, lScale * 0.85);
      cam.lookAt(0, 1.1, 0);
      scene.add(new THREE.AmbientLight(0xffffff, 1.15));
      const dl = new THREE.DirectionalLight(0xffffff, 1.35);
      dl.position.set(2, 4, 3);
      scene.add(dl);

      let tex = null;
      if (texUrl) {
        tex = new THREE.TextureLoader().load(texUrl);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(Math.max(2, Math.round(wScale)), Math.max(2, Math.round(lScale)));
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
      const plainFloorMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c7, roughness: 0.7 });
      const plainWallMat = new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.85 });

      const isStair = room === 'staircase';
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(wScale, lScale), isStair ? plainFloorMat : tileMat);
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(wScale, 3), isStair ? plainWallMat : wallMat);
      back.position.set(0, 1.5, -lScale / 2);
      scene.add(back);

      if (room === 'bathroom') {
        const tub = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 }));
        tub.position.set(-wScale * 0.25, 0.28, -lScale / 2 + 0.5);
        scene.add(tub);
        const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshStandardMaterial({ color: 0xcfe8f5, metalness: 0.85, roughness: 0.05 }));
        mirror.position.set(wScale * 0.2, 1.6, -lScale / 2 + 0.03);
        scene.add(mirror);
      } else if (room === 'kitchen') {
        const cw = Math.min(wScale * 0.8, 3.6);
        const counter = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.9, 0.75), new THREE.MeshStandardMaterial({ color: 0x3a2e25 }));
        counter.position.set(0, 0.45, -lScale / 2 + 0.45);
        scene.add(counter);
        const top = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.1, 0.06, 0.82), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.08 }));
        top.position.set(0, 0.93, -lScale / 2 + 0.45);
        scene.add(top);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.65, 0.4), new THREE.MeshStandardMaterial({ color: 0x4b3b2f }));
        cab.position.set(0, 2.2, -lScale / 2 + 0.25);
        scene.add(cab);
      } else if (room === 'hall') {
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(Math.min(wScale * 0.65, 2.5), 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0x5c4738 }));
        sofa.position.set(0, 0.33, -lScale / 2 + 0.7);
        scene.add(sofa);
      } else {
        const stepW = Math.min(wScale * 0.65, 2.4);
        for (let i = 0; i < 7; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.2, 0.36), tileMat);
          step.position.set(0, 0.1 + i * 0.2, 0.6 - i * 0.36);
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
  }, [tab, room, roomL, roomW, texUrl, product]);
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
    const idx = pts.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 0.09);
    if (idx >= 0) setDrag(idx);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,.94)', color: '#fff', display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, background: '#14110c' }}>
        <button type="button" onClick={() => setTab('photo')} style={{ flex: 1, padding: 9, border: 'none', borderRadius: 8, fontWeight: 700, background: tab === 'photo' ? GOLD : '#2a2a2a', color: tab === 'photo' ? '#111' : '#fff' }}>My Room Photo</button>
        <button type="button" onClick={() => setTab('3d')} style={{ flex: 1, padding: 9, border: 'none', borderRadius: 8, fontWeight: 700, background: tab === '3d' ? GOLD : '#2a2a2a', color: tab === '3d' ? '#111' : '#fff' }}>3D Room</button>
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: '#fff', fontSize: 22, padding: '0 8px' }}>✕</button>
      </div>

      {tab === 'photo' ? (
        <div style={{ flex: 1, overflow: 'auto', padding: 12, textAlign: 'center' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <div onClick={() => document.getElementById('govind-cam-inp')?.click()} style={{ flex: 1, padding: '11px 8px', borderRadius: 10, background: GOLD, color: '#111', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              Take Live Photo (Camera)
            </div>
            <div onClick={() => document.getElementById('govind-gal-inp')?.click()} style={{ flex: 1, padding: '11px 8px', borderRadius: 10, border: `1px solid ${GOLD}`, color: GOLD, fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              Choose From Gallery
            </div>
            <input id="govind-cam-inp" type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFile} />
            <input id="govind-gal-inp" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
          </div>

          {photoName && <div style={{ fontSize: 12, color: '#4ade80', fontWeight: 700, marginBottom: 8 }}>Photo Ready: {photoName}</div>}

          {photo ? (
            <canvas ref={cv} onMouseDown={down} onMouseMove={onMove} onMouseUp={() => setDrag(-1)}
              onTouchStart={down} onTouchMove={onMove} onTouchEnd={() => setDrag(-1)}
              style={{ width: '100%', maxWidth: 480, borderRadius: 10, touchAction: 'none', border: '1px solid #444' }} />
          ) : (
            <div style={{ padding: 26, background: '#1c1810', borderRadius: 10, color: '#bbb', fontSize: 13 }}>
              Tap Camera to snap your wall/floor or choose a photo from Gallery
            </div>
          )}

          <div style={{ textAlign: 'left', maxWidth: 480, margin: '10px auto 0' }}>
            <div style={{ fontSize: 12, color: '#bbb', marginBottom: 8 }}>Drag the 4 gold pins to match your wall or floor corners.</div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Tiles across: {tilesAcross}</div>
            <input type="range" min="2" max="14" value={tilesAcross} onChange={(e) => setTilesAcross(Number(e.target.value))} style={{ width: '100%', marginBottom: 8 }} />
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Grout: {groutPx}px</div>
            <input type="range" min="0" max="12" value={groutPx} onChange={(e) => setGroutPx(Number(e.target.value))} style={{ width: '100%', marginBottom: 10 }} />
          </div>

          {photo && (
            <a download="govind-tile-preview.png" href={cv.current?.toDataURL()}
              onClick={(e) => { if (cv.current) e.currentTarget.href = cv.current.toDataURL(); }}
              style={{ display: 'block', maxWidth: 480, margin: '0 auto', padding: '12px', borderRadius: 10, background: '#1f8f4a', color: '#fff', textDecoration: 'none', fontWeight: 800 }}>
              Save Preview Photo
            </a>
          )}
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            {new Array('bathroom', 'kitchen', 'hall', 'staircase').map((r) => (
              <button key={r} type="button" onClick={() => setRoom(r)}
                style={{ flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none', fontWeight: 700, textTransform: 'capitalize', background: room === r ? GOLD : '#2a2a2a', color: room === r ? '#111' : '#fff' }}>
                {r}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#1c1810', padding: '8px 10px', borderRadius: 8, marginBottom: 8, fontSize: 12 }}>
            <span style={{ color: GOLD, fontWeight: 700 }}>Room Size:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>L (ft):</span>
              <input type="number" min="4" max="60" value={roomL} onChange={(e) => setRoomL(Number(e.target.value) || 10)} style={{ width: 48, padding: 4, borderRadius: 5, border: 0 }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>W (ft):</span>
              <input type="number" min="4" max="60" value={roomW} onChange={(e) => setRoomW(Number(e.target.value) || 10)} style={{ width: 48, padding: 4, borderRadius: 5, border: 0 }} />
            </div>
            <span style={{ marginLeft: 'auto', color: '#4ade80', fontWeight: 700 }}>{(Number(roomL) || 0) * (Number(roomW) || 0)} sq.ft</span>
          </div>

          <div ref={threeBox} style={{ width: '100%', height: 320, borderRadius: 12, overflow: 'hidden' }} />
        </div>
      )}
    </div>
  );
}
