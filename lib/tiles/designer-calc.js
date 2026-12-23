export const MM_FT = 304.8;
export const MM_IN = 25.4;
export const SQFT_MM2 = 92903.04;
const r2 = (n) => Math.round(n * 100) / 100;

export const SHAPES = [
  ['rectangle', 'Rectangle'],
  ['l-shape', 'L-Shape'],
  ['bathroom', 'Bathroom'],
  ['hall', 'Hall'],
  ['kitchen', 'Kitchen'],
  ['staircase', 'Staircase']
];

export const SHAPE_START = {
  rectangle: { w: 12, l: 14, h: 10 },
  'l-shape': { w: 14, l: 12, h: 10, nw: 6, nl: 5 },
  bathroom: { w: 5, l: 7, h: 9 },
  hall: { w: 14, l: 18, h: 10 },
  kitchen: { w: 9, l: 11, h: 10 },
  staircase: { w: 4, steps: 12, tread: 10, riser: 6.5 }
};

export function orientTile(size, orientation) {
  const a = Number(size?.width_mm || 600);
  const b = Number(size?.height_mm || 600);
  return orientation === 'horizontal' ? { pw: Math.max(a, b), ph: Math.min(a, b) } : { pw: Math.min(a, b), ph: Math.max(a, b) };
}

export const rectPieces = (wMm, hMm, t, g) => Math.ceil((wMm + g) / (t.pw + g)) * Math.ceil((hMm + g) / (t.ph + g));
export const areaPieces = (areaMm2, t, g) => Math.ceil(areaMm2 / ((t.pw + g) * (t.ph + g)));

function polyArea(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, z1] = p[i];
    const [x2, z2] = p[(i + 1) % p.length];
    s += x1 * z2 - x2 * z1;
  }
  return Math.abs(s) / 2;
}

export function buildRoom(shape, d) {
  if (shape === 'staircase') {
    return { kind: 'stairs', w: d.w, steps: Math.round(d.steps), tread: d.tread, riser: d.riser };
  }
  let poly = [[0, 0], [d.w, 0], [d.w, d.l], [0, d.l]];
  if (shape === 'l-shape') {
    const nw = Math.min(d.nw || 5, d.w - 1);
    const nl = Math.min(d.nl || 5, d.l - 1);
    poly = [[0, 0], [d.w, 0], [d.w, d.l - nl], [d.w - nw, d.l - nl], [d.w - nw, d.l], [0, d.l]];
  }
  const edges = poly.map((a, i) => {
    const b = poly[(i + 1) % poly.length];
    return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
  });
  return { kind: 'room', poly, edges, h: d.h, floorSqft: polyArea(poly) };
}

export function surfaceLines(room, sel, o) {
  const g = o.grout;
  const lines = [];
  if (room.kind === 'stairs') {
    const wMm = room.w * MM_FT;
    const gMm = room.tread * MM_IN;
    const rMm = room.riser * MM_IN;
    const n = room.steps;
    if (sel.floor) {
      lines.push({
        key: 'floor',
        label: 'Treads (Step Top)',
        product: sel.floor,
        areaSqft: room.w * (room.tread / 12) * n,
        pieces: n * rectPieces(wMm, gMm, orientTile(sel.floor.size, o.orient.floor), g)
      });
    }
    if (sel.wall) {
      lines.push({
        key: 'wall',
        label: 'Risers (Step Front)',
        product: sel.wall,
        areaSqft: room.w * (room.riser / 12) * n,
        pieces: n * rectPieces(wMm, rMm, orientTile(sel.wall.size, o.orient.wall), g)
      });
    }
    return lines;
  }

  if (sel.floor) {
    const t = orientTile(sel.floor.size, o.orient.floor);
    lines.push({
      key: 'floor',
      label: 'Floor',
      product: sel.floor,
      areaSqft: room.floorSqft,
      pieces: areaPieces(room.floorSqft * SQFT_MM2, t, g)
    });
  }

  const tileH = Math.min(o.tileH, room.h);
  if (sel.wall) {
    const t = orientTile(sel.wall.size, o.orient.wall);
    let pcs = 0;
    let area = 0;
    room.edges.forEach((e, i) => {
      if (sel.hl && i === o.hlEdge) return;
      pcs += rectPieces(e.len * MM_FT, tileH * MM_FT, t, g);
      area += e.len * tileH;
    });
    const cut = Math.floor((o.cutout * SQFT_MM2) / ((t.pw + g) * (t.ph + g)));
    lines.push({
      key: 'wall',
      label: 'Walls',
      product: sel.wall,
      areaSqft: Math.max(0, area - o.cutout),
      pieces: Math.max(0, pcs - cut)
    });
  }

  if (sel.hl && room.edges[o.hlEdge]) {
    const e = room.edges[o.hlEdge];
    const t = orientTile(sel.hl.size, o.orient.wall);
    lines.push({
      key: 'hl',
      label: `Highlighter (Wall ${o.hlEdge + 1})`,
      product: sel.hl,
      areaSqft: e.len * tileH,
      pieces: rectPieces(e.len * MM_FT, tileH * MM_FT, t, g)
    });
  }
  return lines;
}

export function aggregate(lines, waste) {
  const map = new Map();
  lines.forEach((l) => {
    const m = map.get(l.product.id) || { product: l.product, net: 0, areaSqft: 0 };
    m.net += l.pieces;
    m.areaSqft += l.areaSqft;
    map.set(l.product.id, m);
  });

  const products = [...map.values()].map((m) => {
    const p = m.product;
    const sku = p.sku || {};
    const pcsPerBox = Math.max(1, Number(sku.pcs_per_box || 2));
    const kgPerBox = Math.max(1, Number(sku.kg_per_box || 28));
    const sqftPerBox = Math.max(0.5, Number(sku.sqft_per_box || 15.5));
    const pricePerBox = Number(sku.price_per_box_inr || 0);

    const pieces = Math.ceil(m.net * (1 + waste / 100));
    const boxes = Math.ceil(pieces / pcsPerBox);
    return {
      product: p,
      areaSqft: r2(m.areaSqft),
      pieces,
      boxes,
      weightKg: r2(boxes * kgPerBox),
      coverageSqft: r2(boxes * sqftPerBox),
      cost: Math.round(boxes * pricePerBox)
    };
  });

  const sum = (k) => products.reduce((a, x) => a + x[k], 0);
  const weightKg = r2(sum('weightKg'));
  return {
    products,
    totals: {
      boxes: sum('boxes'),
      pieces: sum('pieces'),
      areaSqft: r2(sum('areaSqft')),
      coverageSqft: r2(sum('coverageSqft')),
      weightKg,
      tonnes: Math.round(weightKg) / 1000,
      cost: sum('cost')
    }
  };
}
