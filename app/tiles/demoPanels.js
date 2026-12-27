import { shortSize } from '../../lib/tiles/specs';

export const SIZE_INFO = {
  '12x18 in': { mm: '300x450 mm', ft: '12x18 in', w: 300, h: 450, uses: new Array('Bathroom Wall', 'Kitchen Wall', 'Balcony Wall'), note: '' },
  '2x2 ft': { mm: '600x600 mm', ft: '2x2 ft', w: 600, h: 600, uses: new Array('Living Hall', 'Bedroom', 'Shop Floor'), note: '' },
  '2x4 ft': { mm: '600x1200 mm', ft: '2x4 ft', w: 600, h: 1200, uses: new Array('Living Hall', 'Showroom Floor', 'Large Bedroom'), note: '' },
  '4x2 ft': { mm: '1200x600 mm', ft: '4x2 ft', w: 1200, h: 600, uses: new Array('Living Hall', 'Wall Cladding', 'Office'), note: '' },
  '16x16 in': { mm: '400x400 mm', ft: '16x16 in', w: 400, h: 400, uses: new Array('Heavy Parking', 'Terrace', 'Outdoor Driveway'), note: '' },
  '15mm Counter': { mm: '800x2400 mm', ft: '15mm Counter', w: 800, h: 2400, uses: new Array('Heavy Kitchen Countertop', 'Staircase'), note: '15mm Heavy Kitchen Countertop & Staircase' },
  '4x6 Slabs': { mm: '1200x1800 mm', ft: '4x6 Slab', w: 1200, h: 1800, uses: new Array('Feature Wall', 'Large Hall Floor', 'Reception'), note: '' },
  '4x8 Slabs': { mm: '1200x2400 mm', ft: '4x8 Slab', w: 1200, h: 2400, uses: new Array('Premium Wall Cladding', 'Hotel Lobby', 'Showroom'), note: '' },
};

export const SIZE_FILTERS = new Array('All Sizes', '12x18 in', '2x2 ft', '2x4 ft', '4x2 ft', '16x16 in', '15mm Counter', '4x6 Slabs', '4x8 Slabs');
export const ROLES = new Array('LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR');
export function safeArr(v) { return Array.isArray(v) ? v : new Array(); }

export function sizeKeyOf(s) {
  const t = String(s || '').trim();
  if (SIZE_INFO[t]) return t;
  const l = t.toLowerCase().replace(/\s+/g, '');
  if (/^4x6|1200x1800/.test(l)) return '4x6 Slabs';
  if (/^4x8|1200x2400/.test(l)) return '4x8 Slabs';
  if (/15mm|counter|800x2400/.test(l)) return '15mm Counter';
  if (/2x4|600x1200/.test(l)) return '2x4 ft';
  if (/4x2|1200x600/.test(l)) return '4x2 ft';
  if (/2x2|600x600/.test(l)) return '2x2 ft';
  if (/12x18|300x450/.test(l)) return '12x18 in';
  if (/16x16|400x400/.test(l)) return '16x16 in';
  return t;
}

export function sizeLabelOf(key) {
  if (key === 'All Sizes') return 'All Sizes';
  const i = SIZE_INFO[sizeKeyOf(key)];
  if (!i) return String(key || '');
  return `${i.mm} (${i.ft})`;
}

export function bestFor(item, sizeKey) {
  const info = SIZE_INFO[sizeKeyOf(sizeKey || (item && item.size))];
  if (info && info.note) return info.note;
  const f = String((item && item.finish) || '').toLowerCase();
  const out = new Array();
  if (/rustic|cleft/.test(f)) out.push('Heavy Parking');
  if (/3d|carv/.test(f)) out.push('Feature Wall');
  safeArr(info && info.uses).forEach((u) => out.push(u));
  if (/matt/.test(f)) out.push('Bathroom Floor');
  const uniq = out.filter((v, i) => out.indexOf(v) === i).slice(0, 3);
  return uniq.length ? uniq.join(', ') : 'Living Hall';
}

export function itemTitle(item) {
  if (!item) return '';
  return item.name && String(item.name).trim() ? String(item.name).trim() : `Design ${item.design_code || ''}`.trim();
}

export function toRoomProduct(item) {
  if (!item) return null;
  return {
    id: item.product_id || item.key, product_id: item.product_id, name: itemTitle(item), design_code: item.design_code,
    finish: item.finish, body_type: item.body_type, size: item.size, size_label: sizeLabelOf(sizeKeyOf(item.size)), sku_code: item.sku_code,
    image_url: item.texture_url || null, url: item.texture_url || null, texture_url: item.texture_url || null,
    tile_media: item.texture_url ? new Array({ url: item.texture_url }) : new Array(),
    kind: item.kind || null, factory_id: item.factory_id,
    price_inr: item.price_inr, price_usd: item.price_usd, sqft_per_box: item.sqft_per_box,
    pcs_per_box: item.pcs_per_box, kg_per_box: item.kg_per_box, boxes_20ft: item.boxes_20ft,
    tile_skus: new Array({
      sku_code: item.sku_code, price_per_box_inr: item.price_inr, price_inr: item.price_inr, price_usd: item.price_usd,
      sqft_per_box: item.sqft_per_box, pcs_per_box: item.pcs_per_box, kg_per_box: item.kg_per_box, boxes_20ft: item.boxes_20ft,
    }),
  };
}
export const DEFAULT_SQFT_PER_BOX = 15.5;
export const WASTAGE_PCT = 10;
export const ROOM_TYPES = {
  'Living Hall': { len: 15, wid: 12 }, 'Kitchen': { len: 10, wid: 8 }, 'Bathroom': { len: 8, wid: 5 },
  'Bedroom': { len: 12, wid: 10 }, 'Parking': { len: 18, wid: 10 },
};

export function calcBoxes({ lengthFt, widthFt, sqftPerBox, wastagePct }) {
  const L = Number(lengthFt), W = Number(widthFt);
  const per = Number(sqftPerBox) > 0 ? Number(sqftPerBox) : DEFAULT_SQFT_PER_BOX;
  const pct = Number.isFinite(Number(wastagePct)) ? Number(wastagePct) : WASTAGE_PCT;
  if (!(L > 0) || !(W > 0)) return { area: 0, withWaste: 0, boxes: 0, per };
  const area = L * W, withWaste = area * (1 + pct / 100);
  return { area, withWaste, boxes: Math.ceil(withWaste / per), per };
}

export function aspectFor(size) {
  const info = SIZE_INFO[sizeKeyOf(size)];
  if (info && info.w && info.h) return info.w / info.h;
  const m = String(size || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (!m) return 1;
  const a = Number(m[1]), b = Number(m[2]);
  return a > 0 && b > 0 ? a / b : 1;
}

export function kindFor(item) {
  const k = String((item && item.kind) || '');
  if (/^(marble|gold|wood|moroccan|stone)/.test(k)) return k;
  const t = `${(item && item.name) || ''} ${(item && item.finish) || ''}`.toLowerCase();
  if (/gold|carv/.test(t)) return 'gold';
  if (/wood|plank/.test(t)) return 'wood';
  if (/moroccan|cement|pattern/.test(t)) return 'moroccan';
  if (/stone|rustic|cleft|slate/.test(t)) return 'stone';
  const role = item && item.role;
  if (role === 'DARK') return 'marble-dark';
  if (role === 'HIGHLIGHTER') return 'marble-green';
  if (role === 'FLOOR') return 'marble-beige';
  return 'marble-light';
}
const K = {
  marbleSet: new Array('marble-light', 'gold', 'marble-dark', 'marble-beige'),
  greenSet: new Array('marble-green', 'gold', 'marble-dark', 'stone'),
  patSet: new Array('marble-light', 'moroccan', 'stone', 'marble-beige'),
  woodSet: new Array('wood', 'wood', 'wood', 'wood'),
  stoneSet: new Array('stone', 'moroccan', 'stone', 'marble-beige'),
};

function panel(id, size, codes, kinds, finishes, no, isSlab = false) {
  const list = isSlab ? new Array('FULL_SLAB') : ROLES;
  return {
    id, panel_no: no, is_slab: isSlab,
    concept: isSlab ? 'FULL SINGLE SLAB DISPLAY' : 'LIGHT / HIGHLIGHTER / DARK / FLOOR',
    items: list.map((role, i) => ({
      key: `${id}-${role}`, role, kind: kinds[i], size, finish: finishes[i], design_code: codes[i],
      name: '', texture_url: null, price_inr: isSlab ? 1850 + i * 200 : 520 + i * 40,
      price_usd: isSlab ? 22 + i * 2.5 : 6.5 + i * 0.5, sqft_per_box: isSlab ? 20.66 : 15.5, sku_code: codes[i],
    })),
  };
}

export const DEMO_RACKS = new Array(
  { id: 'r-2x4', size_key: '2x4 ft', title: '2x4 ft Glossy Rack', panels: new Array(
    panel('p-2x4-1', '2x4 ft', new Array('D-101', 'D-102', 'D-103', 'D-104'), K.marbleSet, new Array('High-Glossy', 'Carving', 'High-Glossy', 'Polished'), 1),
    panel('p-2x4-2', '2x4 ft', new Array('D-105', 'D-106', 'D-107', 'D-108'), K.greenSet, new Array('High-Glossy', 'Carving', 'Polished', 'Matt'), 2)
  ) },
  { id: 'r-12x18', size_key: '12x18 in', title: '12x18 in Wall Rack', panels: new Array(
    panel('p-12x18-1', '12x18 in', new Array('W-301', 'W-302', 'W-303', 'W-304'), K.patSet, new Array('Matt', 'Carving', '3D Elevation', 'Matt'), 1)
  ) },
  { id: 'r-2x2', size_key: '2x2 ft', title: '2x2 ft Floor Rack', panels: new Array(
    panel('p-2x2-1', '2x2 ft', new Array('S-201', 'S-202', 'S-203', 'S-204'), K.patSet, new Array('Polished', 'Matt', 'Rustic', 'Crystal Polished'), 1)
  ) },
  { id: 'r-4x2', size_key: '4x2 ft', title: '4x2 ft Wooden Plank Rack', panels: new Array(
    panel('p-4x2-1', '4x2 ft', new Array('WP-401', 'WP-402', 'WP-403', 'WP-404'), K.woodSet, new Array('Matt', 'Matt', 'Rustic', 'Rustic'), 1)
  ) },
  { id: 'r-16x16', size_key: '16x16 in', title: '16x16 in Parking Rack', panels: new Array(
    panel('p-16x16-1', '16x16 in', new Array('P-501', 'P-502', 'P-503', 'P-504'), K.stoneSet, new Array('Matt', 'Matt', 'Rustic', 'Cleft'), 1)
  ) },
  { id: 'r-15mm', size_key: '15mm Counter', title: '15mm Counter and Stair Rack', panels: new Array(
    panel('p-15mm-1', '15mm Counter', new Array('CT-701'), new Array('marble-dark'), new Array('15mm Full-Body Glossy'), 1, true),
    panel('p-15mm-2', '15mm Counter', new Array('CT-702'), new Array('marble-light'), new Array('15mm Full-Body Polished'), 2, true)
  ) },
  { id: 'r-4x6', size_key: '4x6 Slabs', title: '4x6 ft Slab Rack', panels: new Array(
    panel('p-4x6-1', '4x6 Slabs', new Array('SL-601'), new Array('marble-light'), new Array('High-Glossy'), 1, true),
    panel('p-4x6-2', '4x6 Slabs', new Array('SL-602'), new Array('marble-green'), new Array('High-Glossy'), 2, true)
  ) },
  { id: 'r-4x8', size_key: '4x8 Slabs', title: '4x8 ft Slab Rack', panels: new Array(
    panel('p-4x8-1', '4x8 Slabs', new Array('SL-801'), new Array('marble-dark'), new Array('Mirror High-Glossy'), 1, true)
  ) }
);
export const SLAB_ITEMS = new Array(
  { key: 'sl-1', kind: 'marble-light', size: '4x6 ft', finish: 'High-Glossy', design_code: 'SL-101', w: 1.2, h: 1.8 },
  { key: 'sl-2', kind: 'marble-green', size: '4x6 ft', finish: 'High-Glossy', design_code: 'SL-102', w: 1.2, h: 1.8 },
  { key: 'sl-3', kind: 'marble-dark', size: '4x6 ft', finish: 'Polished', design_code: 'SL-103', w: 1.2, h: 1.8 },
  { key: 'sl-4', kind: 'marble-beige', size: '2x4 ft', finish: 'High-Glossy', design_code: 'D-104', w: 0.6, h: 1.2 },
  { key: 'sl-5', kind: 'gold', size: '2x4 ft', finish: 'Carving', design_code: 'D-102', w: 0.6, h: 1.2 },
  { key: 'sl-6', kind: 'marble-light', size: '2x4 ft', finish: 'Crystal Polished', design_code: 'D-109', w: 0.6, h: 1.2 }
);

export const BATH_ITEMS = {
  LIGHT: { kind: 'marble-light', size: '2x4 ft', finish: 'High-Glossy', design_code: 'B-201' },
  HIGHLIGHTER: { kind: 'moroccan', size: '2x4 ft', finish: 'Carving', design_code: 'B-202' },
  DARK: { kind: 'marble-dark', size: '2x4 ft', finish: 'Polished', design_code: 'B-203' },
  FLOOR: { kind: 'stone', size: '2x2 ft', finish: 'Matt', design_code: 'B-204' },
};

export function racksFromSupabase(rows) {
  return safeArr(rows).map((r) => {
    const sizeKey = sizeKeyOf(r.size_key || r.title || '');
    const isSlab = /slab|counter/i.test(sizeKey);
    const panels = safeArr(r.tile_rack_panels).slice().sort((a, b) => (a.panel_no || 0) - (b.panel_no || 0)).map((p) => ({
      id: p.id, panel_no: p.panel_no, is_slab: isSlab,
      concept: isSlab ? 'FULL SINGLE SLAB DISPLAY' : (p.concept || 'LIGHT / HIGHLIGHTER / DARK / FLOOR'),
      items: safeArr(p.tile_rack_panel_items).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0)).map((i) => {
        const pr = i.tile_products || {};
        const sku = safeArr(pr.tile_skus)[0] || {};
        const media = safeArr(pr.tile_media).slice().sort((a, b) => (a.sort ?? a.sort_order ?? 0) - (b.sort ?? b.sort_order ?? 0));
        const m = media.find((x) => x.kind === 'design') || media[0] || {};
        return {
          key: `${p.id}-${i.role}-${i.id}`, role: isSlab ? 'FULL_SLAB' : i.role, product_id: pr.id,
          name: pr.name || '', design_code: pr.design_code || '', finish: pr.finish || '',
          size: sizeKey || shortSize(pr.size_label || ''), body_type: pr.body_type,
          texture_url: m.image_url || m.url || null, price_inr: sku.price_per_box_inr ?? sku.price_inr ?? null,
          price_usd: sku.price_usd ?? null, sqft_per_box: sku.sqft_per_box ?? null,
          pcs_per_box: sku.pcs_per_box ?? null, kg_per_box: sku.kg_per_box ?? null, boxes_20ft: sku.boxes_20ft ?? null,
          sku_code: sku.sku_code || pr.design_code || '', factory_id: pr.factory_id, kind: null,
        };
      }),
    })).filter((p) => p.items.length > 0);
    return { id: r.id, size_key: sizeKey, title: r.title || sizeKey, factory_id: r.factory_id, panels };
  }).filter((r) => r.panels.length > 0);
}

export function flattenPanels(racks, filter) {
  const out = new Array();
  safeArr(racks).forEach((r) => {
    if (filter && filter !== 'All Sizes' && sizeKeyOf(r.size_key) !== sizeKeyOf(filter)) return;
    safeArr(r.panels).forEach((p, idx) => out.push({
      key: `${r.id}-${p.id}`, size_key: r.size_key, title: r.title,
      is_slab: Boolean(p.is_slab || /slab|counter/i.test(r.size_key)),
      concept: p.concept, panel_no: p.panel_no || idx + 1, items: safeArr(p.items),
    }));
  });
  return out;
}
