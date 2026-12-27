let _THREE = null;
async function getThree() {
  if (!_THREE) _THREE = await import('three');
  return _THREE;
}

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function mk(w = 1024, h = 1024) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return new Array(c, c.getContext('2d'));
}

async function finish(c, aniso = 8) {
  const THREE = await getThree();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

function veins(ctx, r, n, color, w, W, H, glow) {
  for (let i = 0; i < n; i++) {
    let x = r() * W;
    let y = r() * H;
    let a = r() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const len = 40 + r() * 70;
    for (let k = 0; k < len; k++) {
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * 12;
      y += Math.sin(a) * 12;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = w * (0.4 + r() * 1.6);
    ctx.globalAlpha = 0.15 + r() * 0.5;
    ctx.shadowColor = glow || 'transparent';
    ctx.shadowBlur = glow ? 6 : 0;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

const MARBLE_BASE = {
  light: new Array('#f6f3ee', '#e5e0d8'),
  dark: new Array('#1d1d20', '#34343a'),
  green: new Array('#1f4a3a', '#2f6a55'),
  beige: new Array('#e9dcc6', '#cdb99a')
};

export async function marble(seed = 1, tone = 'light') {
  const r = rng(seed);
  const pair = mk();
  const c = pair.at(0);
  const x = pair.at(1);
  const base = MARBLE_BASE[tone] || MARBLE_BASE.light;
  const g = x.createLinearGradient(0, 0, 1024, 1024);
  g.addColorStop(0, base.at(0));
  g.addColorStop(1, base.at(1));
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 1024);
  const dark = tone === 'dark' || tone === 'green';
  veins(x, r, 14, dark ? 'rgba(235,225,200,1)' : 'rgba(90,90,100,1)', 3, 1024, 1024);
  veins(x, r, 40, dark ? 'rgba(200,190,170,1)' : 'rgba(130,130,140,1)', 1, 1024, 1024);
  if (dark) veins(x, r, 6, '#d4af37', 2, 1024, 1024, '#d4af37');
  x.globalAlpha = 0.05;
  for (let i = 0; i < 3000; i++) {
    x.fillStyle = r() > 0.5 ? '#fff' : '#000';
    x.fillRect(r() * 1024, r() * 1024, 2, 2);
  }
  x.globalAlpha = 1;
  return finish(c);
}

const CORNERS = new Array(
  new Array(0, 0),
  new Array(1024, 0),
  new Array(0, 1024),
  new Array(1024, 1024)
);

export async function goldCarving(seed = 2) {
  const r = rng(seed);
  const pair = mk();
  const c = pair.at(0);
  const x = pair.at(1);
  x.fillStyle = '#17120c';
  x.fillRect(0, 0, 1024, 1024);
  const gr = x.createRadialGradient(512, 512, 50, 512, 512, 720);
  gr.addColorStop(0, '#3a2c14');
  gr.addColorStop(1, '#0e0a05');
  x.fillStyle = gr;
  x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = '#d9b45a';
  x.shadowColor = '#f5d98a';
  x.shadowBlur = 8;
  x.lineWidth = 3;
  for (let ring = 0; ring < 6; ring++) {
    const R = 60 + ring * 80;
    x.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.02) {
      const rr = R + Math.sin(a * (6 + ring * 2)) * (14 + ring * 3);
      const px = 512 + Math.cos(a) * rr;
      const py = 512 + Math.sin(a) * rr;
      if (a === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  }
  CORNERS.forEach((pt) => {
    for (let i = 1; i < 6; i++) {
      x.beginPath();
      x.arc(pt.at(0), pt.at(1), i * 55, 0, Math.PI * 2);
      x.stroke();
    }
  });
  x.shadowBlur = 0;
  x.globalAlpha = 0.5;
  for (let i = 0; i < 60; i++) {
    x.fillStyle = '#d9b45a';
    x.beginPath();
    x.arc(r() * 1024, r() * 1024, 1 + r() * 2, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
  return finish(c);
}
const WOOD_TONES = new Array(
  new Array('#a9763f', '#8a5a2b'),
  new Array('#c49a63', '#a47a45'),
  new Array('#7b5230', '#5f3d22'),
  new Array('#b88a55', '#96683a')
);

export async function woodPlank(seed = 3, faces = 4) {
  const r = rng(seed);
  const pair = mk(1024, 1024);
  const c = pair.at(0);
  const x = pair.at(1);
  const t = WOOD_TONES.at((seed % faces) % WOOD_TONES.length) || WOOD_TONES.at(0);
  const g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, t.at(0));
  g.addColorStop(1, t.at(1));
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const y = r() * 1024;
    x.beginPath();
    x.moveTo(0, y);
    for (let k = 0; k <= 1024; k += 32) x.lineTo(k, y + Math.sin(k * 0.01 + i) * (2 + r() * 3));
    x.strokeStyle = r() > 0.5 ? 'rgba(40,20,5,.28)' : 'rgba(255,225,170,.18)';
    x.lineWidth = 0.6 + r() * 1.6;
    x.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const kx = r() * 900 + 60;
    const ky = r() * 900 + 60;
    for (let k = 1; k < 6; k++) {
      x.beginPath();
      x.ellipse(kx, ky, k * 9, k * 4, 0, 0, 7);
      x.strokeStyle = 'rgba(40,20,5,.35)';
      x.lineWidth = 1.2;
      x.stroke();
    }
  }
  return finish(c);
}

const MOR_PAL = new Array(
  new Array('#0f4c81', '#f2e9d8', '#c9a227'),
  new Array('#7a1f2b', '#f2e9d8', '#2c6e6a'),
  new Array('#1b6b6b', '#f7f1e3', '#d98c2b')
);

export async function moroccan(seed = 4) {
  const pair = mk();
  const c = pair.at(0);
  const x = pair.at(1);
  const p = MOR_PAL.at(seed % MOR_PAL.length);
  x.fillStyle = p.at(1);
  x.fillRect(0, 0, 1024, 1024);
  const N = 4;
  const s = 1024 / N;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const cx = i * s + s / 2;
      const cy = j * s + s / 2;
      x.save();
      x.translate(cx, cy);
      x.fillStyle = p.at(0);
      x.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rr = k % 2 ? s * 0.22 : s * 0.46;
        x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      x.closePath();
      x.fill();
      x.fillStyle = p.at(1);
      x.beginPath();
      x.arc(0, 0, s * 0.14, 0, 7);
      x.fill();
      x.fillStyle = p.at(2);
      x.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        x.lineTo(Math.cos(a) * s * 0.09, Math.sin(a) * s * 0.09);
      }
      x.fill();
      x.strokeStyle = p.at(2);
      x.lineWidth = 3;
      x.strokeRect(-s / 2 + 6, -s / 2 + 6, s - 12, s - 12);
      x.restore();
    }
  }
  return finish(c);
}

const STONE_TONES = new Array('slate', 'sand', 'rust');

export async function naturalStone(seed = 5, tone = 'slate') {
  const r = rng(seed);
  const pair = mk();
  const c = pair.at(0);
  const x = pair.at(1);
  const b = { slate: '#585c60', sand: '#bfae8d', rust: '#8e5a3c' }[tone] || '#585c60';
  x.fillStyle = b;
  x.fillRect(0, 0, 1024, 1024);
  const img = x.getImageData(0, 0, 1024, 1024);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * 46;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < 70; i++) {
    const w = 40 + r() * 140;
    const h = 20 + r() * 80;
    const px = r() * 1024;
    const py = r() * 1024;
    x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.08})`;
    x.beginPath();
    x.ellipse(px, py, w, h, r() * 3, 0, 7);
    x.fill();
  }
  veins(x, r, 18, 'rgba(0,0,0,.45)', 1.5, 1024, 1024);
  return finish(c);
}

export async function proceduralTexture(kind = 'stone', seed = 1) {
  if (kind.startsWith('marble')) return marble(seed, kind.split('-').at(1) || 'light');
  if (kind === 'gold') return goldCarving(seed);
  if (kind === 'wood') return woodPlank(seed);
  if (kind === 'moroccan') return moroccan(seed);
  return naturalStone(seed, STONE_TONES.at(seed % 3));
}

export async function loadTileTexture(item, seed) {
  const THREE = await getThree();
  if (!item.texture_url) return proceduralTexture(item.kind || 'stone', seed);
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  return new Promise((res) => loader.load(
    item.texture_url,
    (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      res(t);
    },
    undefined,
    async () => res(await proceduralTexture(item.kind || 'stone', seed))
  ));
}

export async function stickerTexture(text) {
  const pair = mk(512, 96);
  const c = pair.at(0);
  const x = pair.at(1);
  x.fillStyle = 'rgba(15,12,8,.92)';
  x.fillRect(0, 0, 512, 96);
  x.strokeStyle = '#d9b45a';
  x.lineWidth = 4;
  x.strokeRect(2, 2, 508, 92);
  x.fillStyle = '#fff';
  x.font = 'bold 26px Arial';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(String(text || '').toUpperCase(), 256, 50, 490);
  return finish(c, 4);
}
export function createTileTexture(kind) { return proceduralTexture(kind); }
