import * as THREE from 'three';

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

function finish(c, aniso = 8) {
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

export function marble(seed = 1, tone = 'light') {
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

export function goldCarving(seed = 2) {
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
const T = (kind, code, finish, size, role, priceInr = 680) => ({
  kind,
  design_code: code,
  finish,
  size,
  role,
  tile_products: {
    name: `${code} ${finish}`,
    design_code: code,
    finish,
    tile_skus: new Array({ price_inr: priceInr, price_usd: Number((priceInr / 84.5).toFixed(2)) })
  }
});

export const DEMO_RACKS = new Array(
  {
    id: 'r1',
    size_key: '2x4 ft',
    panels: new Array(
      {
        id: 'p1',
        panel_no: 1,
        label: '2x4 ft Carving Concept',
        items: new Array(
          T('marble-light', 'D-101', 'High-Glossy', '2x4 ft', 'LIGHT', 680),
          T('gold', 'D-102', 'Carving', '2x4 ft', 'HIGHLIGHTER', 760),
          T('marble-dark', 'D-103', 'High-Glossy', '2x4 ft', 'DARK', 710),
          T('marble-beige', 'D-104', 'Polished', '2x4 ft', 'FLOOR', 620)
        )
      },
      {
        id: 'p2',
        panel_no: 2,
        label: '2x4 ft Emerald Concept',
        items: new Array(
          T('marble-green', 'D-105', 'High-Glossy', '2x4 ft', 'LIGHT', 720),
          T('gold', 'D-106', 'Carving', '2x4 ft', 'HIGHLIGHTER', 790),
          T('marble-dark', 'D-107', 'Polished', '2x4 ft', 'DARK', 700),
          T('stone', 'D-108', 'Matt', '2x4 ft', 'FLOOR', 610)
        )
      }
    )
  },
  {
    id: 'r2',
    size_key: '2x2 ft',
    panels: new Array(
      {
        id: 'p3',
        panel_no: 1,
        label: '2x2 ft Double Charge',
        items: new Array(
          T('marble-light', 'S-201', 'Polished', '2x2 ft', 'LIGHT', 540),
          T('moroccan', 'S-202', 'Matt', '2x2 ft', 'HIGHLIGHTER', 610),
          T('stone', 'S-203', 'Rustic', '2x2 ft', 'DARK', 580),
          T('marble-beige', 'S-204', 'Crystal Polished', '2x2 ft', 'FLOOR', 590)
        )
      }
    )
  },
  {
    id: 'r3',
    size_key: '12x18 in',
    panels: new Array(
      {
        id: 'p4',
        panel_no: 1,
        label: '12x18 in Bathroom Concept',
        items: new Array(
          T('marble-light', 'W-301', 'Matt', '12x18 in', 'LIGHT', 340),
          T('moroccan', 'W-302', 'Carving', '12x18 in', 'HIGHLIGHTER', 390),
          T('stone', 'W-303', '3D Elevation', '12x18 in', 'DARK', 360),
          T('wood', 'W-304', 'Matt', '12x18 in', 'FLOOR', 330)
        )
      }
    )
  },
  {
    id: 'r4',
    size_key: '4x2 ft',
    panels: new Array(
      {
        id: 'p5',
        panel_no: 1,
        label: '4x2 ft Wooden Plank Series',
        items: new Array(
          T('wood', 'WP-401', 'Matt', '4x2 ft', 'LIGHT', 740),
          T('wood', 'WP-402', 'Matt', '4x2 ft', 'HIGHLIGHTER', 760),
          T('wood', 'WP-403', 'Rustic', '4x2 ft', 'DARK', 780),
          T('wood', 'WP-404', 'Rustic', '4x2 ft', 'FLOOR', 750)
        )
      }
    )
  },
  {
    id: 'r5',
    size_key: '16x16 in',
    panels: new Array(
      {
        id: 'p6',
        panel_no: 1,
        label: '16x16 in Heavy Parking',
        items: new Array(
          T('moroccan', 'P-501', 'Matt', '16x16 in', 'LIGHT', 460),
          T('moroccan', 'P-502', 'Matt', '16x16 in', 'HIGHLIGHTER', 490),
          T('stone', 'P-503', 'Rustic', '16x16 in', 'DARK', 510),
          T('stone', 'P-504', 'Cleft', '16x16 in', 'FLOOR', 530)
        )
      }
    )
  },
  {
    id: 'r6',
    size_key: '4x6 Slabs',
    panels: new Array(
      {
        id: 'p7',
        panel_no: 1,
        label: '4x6 ft 15mm Full-Body Slabs',
        items: new Array(
          T('marble-light', 'SL-601', 'High-Glossy', '4x6 ft', 'LIGHT', 1450),
          T('marble-green', 'SL-602', 'High-Glossy', '4x6 ft', 'HIGHLIGHTER', 1550),
          T('marble-dark', 'SL-603', 'Polished', '4x6 ft', 'DARK', 1490),
          T('marble-beige', 'SL-604', 'Polished', '4x6 ft', 'FLOOR', 1420)
        )
      }
    )
  }
);

export const SIZE_FILTERS = new Array('All Sizes', '12x18 in', '2x2 ft', '2x4 ft', '4x2 ft', '16x16 in', '4x6 Slabs');

export function racksFromSupabase(rows = new Array()) {
  return rows.map((r) => ({
    id: r.id,
    size_key: r.size_key || r.title || r.name || '2x4 ft',
    panels: (r.tile_rack_panels || new Array())
      .sort((a, b) => (a.panel_no ?? a.position ?? 0) - (b.panel_no ?? b.position ?? 0))
      .map((p, idx) => ({
        id: p.id,
        panel_no: p.panel_no || idx + 1,
        label: `${r.size_key || r.title || 'Morbi'} Concept`,
        items: (p.tile_rack_panel_items || new Array())
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .map((i) => {
            const pr = i.tile_products || {};
            const media = pr.tile_media || new Array();
            return {
              id: i.id,
              kind: 'stone',
              role: i.role,
              design_code: pr.design_code || pr.name,
              finish: pr.finish || 'High-Glossy',
              size: r.size_key || pr.size_code || '2x4 ft',
              texture_url: media.at(0)?.url || media.at(0)?.image_url || '',
              tile_products: pr
            };
          })
      }))
  }));
}
