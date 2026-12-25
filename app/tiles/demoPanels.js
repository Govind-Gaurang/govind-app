import { shortSize } from '../../lib/tiles/specs';

export const SIZE_FILTERS = new Array(
  '600x1200 mm (2x4 ft)',
  '300x450 mm (12x18 in)',
  '600x600 mm (2x2 ft)',
  '1200x600 mm (4x2 ft)',
  '400x400 mm (16x16 in)',
  '800x2400 mm (15mm Counter)',
  '1200x1800 mm (4x6 Slab)',
  '1200x2400 mm (4x8 Slab)',
  'All Sizes'
);
export const ROLES = new Array('LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR');

export function safeArr(v) { return Array.isArray(v) ? v : new Array(); }

export function aspectFor(size) {
  const m = String(size || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (!m) return 1;
  const a = Number(m.at(1));
  const b = Number(m.at(2));
  return a > 0 && b > 0 ? a / b : 1;
}

export function usageFor(size, role) {
  const s = String(size || '').toLowerCase();
  if (/800\s*x\s*2400|counter/.test(s)) return '15mm Heavy Kitchen Countertop, Island & Staircase';
  if (/1200\s*x\s*2400|4\s*x\s*8/.test(s)) return '4x8 ft Grand Lobby, TV Unit & Bookmatch Wall Slab';
  if (/1200\s*x\s*1800|4\s*x\s*6|slab/.test(s)) return '4x6 ft Living Hall Floor & Luxury Feature Wall';
  if (/300\s*x\s*450|12\s*x\s*18/.test(s)) return 'Bathroom Wall, Kitchen Dado & Wash Area';
  if (/400\s*x\s*400|16\s*x\s*16/.test(s)) return 'Heavy Parking, Driveway, Terrace & Garden';
  if (/1200\s*x\s*600|4\s*x\s*2/.test(s)) return 'Bedroom Wooden Flooring, Balcony & Elevation';
  if (role === 'HIGHLIGHTER') return 'TV Wall Highlighter, Temple & Accent Pillar';
  if (role === 'FLOOR') return 'Heavy-Traffic Hall & Bedroom Flooring';
  return 'Living Hall, Bedroom & Commercial Showroom';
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

function panel(id, size, names, codes, kinds, finishes, no, isSlab = false) {
  const list = isSlab ? new Array('FULL_SLAB') : ROLES;
  return {
    id,
    panel_no: no,
    is_slab: isSlab,
    concept: isSlab ? 'FULL SINGLE SLAB DISPLAY' : 'LIGHT / HIGHLIGHTER / DARK / FLOOR',
    items: list.map((role, i) => ({
      key: `${id}-${role}`,
      role,
      kind: kinds.at(i),
      size,
      finish: finishes.at(i),
      design_code: codes.at(i),
      name: names.at(i) || `${codes.at(i)} ${finishes.at(i)}`,
      usage: usageFor(size, role),
      texture_url: null,
      price_inr: isSlab ? 1850 + i * 200 : 520 + i * 40,
      price_usd: isSlab ? 22 + i * 2.5 : 6.5 + i * 0.5,
      sqft_per_box: isSlab ? 20.66 : 15.5,
      sku_code: codes.at(i),
    })),
  };
}
export const DEMO_RACKS = new Array(
  {
    id: 'r-2x4',
    size_key: '600x1200 mm (2x4 ft)',
    title: '600x1200 mm (2x4 ft)',
    panels: new Array(
      panel('p-2x4-1', '600x1200 mm (2x4 ft)', new Array('Statuario White', 'Royal Gold Carving', 'Nero Marquina', 'Crema Marfil'), new Array('D-101', 'D-102', 'D-103', 'D-104'), K.marbleSet, new Array('High-Glossy', 'Carving', 'High-Glossy', 'Polished'), 1),
      panel('p-2x4-2', '600x1200 mm (2x4 ft)', new Array('Emerald Onyx', 'Golden Mandala', 'Graphite Vein', 'Travertine Stone'), new Array('D-105', 'D-106', 'D-107', 'D-108'), K.greenSet, new Array('High-Glossy', 'Carving', 'Polished', 'Matt'), 2)
    ),
  },
  {
    id: 'r-12x18',
    size_key: '300x450 mm (12x18 in)',
    title: '300x450 mm (12x18 in)',
    panels: new Array(
      panel('p-12x18-1', '300x450 mm (12x18 in)', new Array('Ivory Satin Wall', 'Moroccan Blue Art', 'Slate Elevation', 'Sandstone Matt'), new Array('W-301', 'W-302', 'W-303', 'W-304'), K.patSet, new Array('Matt', 'Carving', '3D Elevation', 'Matt'), 1)
    ),
  },
  {
    id: 'r-2x2',
    size_key: '600x600 mm (2x2 ft)',
    title: '600x600 mm (2x2 ft)',
    panels: new Array(
      panel('p-2x2-1', '600x600 mm (2x2 ft)', new Array('Perlino Double Charge', 'Jaipur Motif', 'Basalt Grey', 'Botticino Crystal'), new Array('S-201', 'S-202', 'S-203', 'S-204'), K.patSet, new Array('Polished', 'Matt', 'Rustic', 'Crystal Polished'), 1)
    ),
  },
  {
    id: 'r-4x2',
    size_key: '1200x600 mm (4x2 ft)',
    title: '1200x600 mm (4x2 ft)',
    panels: new Array(
      panel('p-4x2-1', '1200x600 mm (4x2 ft)', new Array('Burma Teak Plank', 'Natural Oak Plank', 'Walnut Rustic', 'Smoked Pine'), new Array('WP-401', 'WP-402', 'WP-403', 'WP-404'), K.woodSet, new Array('Matt', 'Matt', 'Rustic', 'Rustic'), 1)
    ),
  },
  {
    id: 'r-16x16',
    size_key: '400x400 mm (16x16 in)',
    title: '400x400 mm (16x16 in)',
    panels: new Array(
      panel('p-16x16-1', '400x400 mm (16x16 in)', new Array('Heritage Cobble', 'Terracotta Star', 'Granite Punch', 'Kandla Grey Stone'), new Array('P-501', 'P-502', 'P-503', 'P-504'), K.stoneSet, new Array('Matt', 'Matt', 'Rustic', 'Cleft'), 1)
    ),
  },
  {
    id: 'r-800x2400',
    size_key: '800x2400 mm (15mm Counter)',
    title: '800x2400 mm (15mm Counter)',
    panels: new Array(
      panel('p-cnt-1', '800x2400 mm (15mm Counter)', new Array('15mm Black Gold Counter', '15mm White Quartz Counter'), new Array('CT-801', 'CT-802'), new Array('marble-dark', 'marble-light'), new Array('15mm Full-Body Glossy', '15mm Full-Body Polished'), 1, true)
    ),
  },
  {
    id: 'r-4x6',
    size_key: '1200x1800 mm (4x6 Slab)',
    title: '1200x1800 mm (4x6 Slab)',
    panels: new Array(
      panel('p-4x6-1', '1200x1800 mm (4x6 Slab)', new Array('Statuario Bookmatch Slab'), new Array('SL-601'), new Array('marble-light'), new Array('High-Glossy'), 1, true),
      panel('p-4x6-2', '1200x1800 mm (4x6 Slab)', new Array('Imperial Green Slab'), new Array('SL-602'), new Array('marble-green'), new Array('High-Glossy'), 2, true),
      panel('p-4x6-3', '1200x1800 mm (4x6 Slab)', new Array('Portoro Gold Slab'), new Array('SL-603'), new Array('marble-dark'), new Array('Polished'), 3, true)
    ),
  },
  {
    id: 'r-4x8',
    size_key: '1200x2400 mm (4x8 Slab)',
    title: '1200x2400 mm (4x8 Slab)',
    panels: new Array(
      panel('p-4x8-1', '1200x2400 mm (4x8 Slab)', new Array('4x8 ft Michelangelo Big Slab'), new Array('XL-901'), new Array('marble-light'), new Array('Mirror High-Glossy'), 1, true),
      panel('p-4x8-2', '1200x2400 mm (4x8 Slab)', new Array('4x8 ft Royal Emerald Big Slab'), new Array('XL-902'), new Array('marble-green'), new Array('Mirror High-Glossy'), 2, true)
    ),
  }
);

export const SLAB_ITEMS = new Array(
  { key: 'sl-1', kind: 'marble-light', size: '1200x1800 mm (4x6 ft)', finish: 'High-Glossy', design_code: 'SL-101', w: 1.2, h: 1.8 },
  { key: 'sl-2', kind: 'marble-green', size: '1200x1800 mm (4x6 ft)', finish: 'High-Glossy', design_code: 'SL-102', w: 1.2, h: 1.8 },
  { key: 'sl-3', kind: 'marble-dark', size: '1200x1800 mm (4x6 ft)', finish: 'Polished', design_code: 'SL-103', w: 1.2, h: 1.8 },
  { key: 'sl-4', kind: 'marble-beige', size: '600x1200 mm (2x4 ft)', finish: 'High-Glossy', design_code: 'D-104', w: 0.6, h: 1.2 },
  { key: 'sl-5', kind: 'gold', size: '600x1200 mm (2x4 ft)', finish: 'Carving', design_code: 'D-102', w: 0.6, h: 1.2 },
  { key: 'sl-6', kind: 'marble-light', size: '600x1200 mm (2x4 ft)', finish: 'Crystal Polished', design_code: 'D-109', w: 0.6, h: 1.2 }
);

export const BATH_ITEMS = {
  LIGHT: { kind: 'marble-light', size: '600x1200 mm (2x4 ft)', finish: 'High-Glossy', design_code: 'B-201' },
  HIGHLIGHTER: { kind: 'moroccan', size: '600x1200 mm (2x4 ft)', finish: 'Carving', design_code: 'B-202' },
  DARK: { kind: 'marble-dark', size: '600x1200 mm (2x4 ft)', finish: 'Polished', design_code: 'B-203' },
  FLOOR: { kind: 'stone', size: '600x600 mm (2x2 ft)', finish: 'Matt', design_code: 'B-204' },
};

export function normalizeSizeLabel(raw) {
  const s = String(raw || '').toLowerCase();
  if (/800\s*x\s*2400|counter/.test(s)) return '800x2400 mm (15mm Counter)';
  if (/1200\s*x\s*2400|4\s*x\s*8/.test(s)) return '1200x2400 mm (4x8 Slab)';
  if (/1200\s*x\s*1800|4\s*x\s*6|slab/.test(s)) return '1200x1800 mm (4x6 Slab)';
  if (/600\s*x\s*1200|2\s*x\s*4/.test(s)) return '600x1200 mm (2x4 ft)';
  if (/1200\s*x\s*600|4\s*x\s*2|200\s*x\s*1200/.test(s)) return '1200x600 mm (4x2 ft)';
  if (/600\s*x\s*600|2\s*x\s*2/.test(s)) return '600x600 mm (2x2 ft)';
  if (/300\s*x\s*450|12\s*x\s*18/.test(s)) return '300x450 mm (12x18 in)';
  if (/400\s*x\s*400|16\s*x\s*16/.test(s)) return '400x400 mm (16x16 in)';
  return raw || '600x1200 mm (2x4 ft)';
}

export function racksFromSupabase(rows) {
  return safeArr(rows).map((r) => {
    const sizeKey = normalizeSizeLabel(r.size_key || r.title);
    const isSlab = /slab|counter/i.test(sizeKey);
    const panels = safeArr(r.tile_rack_panels).slice().sort((a, b) => (a.panel_no || 0) - (b.panel_no || 0)).map((p) => ({
      id: p.id, panel_no: p.panel_no, is_slab: isSlab,
      concept: isSlab ? 'FULL SINGLE SLAB DISPLAY' : (p.concept || 'LIGHT / HIGHLIGHTER / DARK / FLOOR'),
      items: safeArr(p.tile_rack_panel_items).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0)).map((i) => {
        const pr = i.tile_products || {};
        const sku = safeArr(pr.tile_skus).at(0) || {};
        const media = safeArr(pr.tile_media).slice().sort((a, b) => (a.sort ?? a.sort_order ?? 0) - (b.sort ?? b.sort_order ?? 0));
        const m = media.find((x) => x.kind === 'design') || media.at(0) || {};
        return {
          key: `${p.id}-${i.role}-${i.id}`, role: isSlab ? 'FULL_SLAB' : i.role, product_id: pr.id,
          name: pr.name || `${pr.design_code || ''} ${pr.finish || ''}`, design_code: pr.design_code || '',
          finish: pr.finish || '', size: sizeKey || shortSize(pr.size_label || ''), usage: usageFor(sizeKey, i.role),
          body_type: pr.body_type, texture_url: m.image_url || m.url || null,
          price_inr: sku.price_per_box_inr ?? sku.price_inr ?? null, price_usd: sku.price_usd ?? null,
          sqft_per_box: sku.sqft_per_box ?? null, sku_code: sku.sku_code || pr.design_code || '', factory_id: pr.factory_id, kind: null,
        };
      }),
    })).filter((p) => p.items.length > 0);
    return { id: r.id, size_key: sizeKey, title: sizeKey, factory_id: r.factory_id, panels };
  }).filter((r) => r.panels.length > 0);
}

export function flattenPanels(racks, filter) {
  const out = new Array();
  safeArr(racks).forEach((r) => {
    if (filter && filter !== 'All Sizes' && r.size_key !== filter) return;
    safeArr(r.panels).forEach((p, idx) => out.push({
      key: `${r.id}-${p.id}`, size_key: r.size_key, title: r.title,
      is_slab: Boolean(p.is_slab || /slab|counter/i.test(r.size_key)),
      concept: p.concept, panel_no: p.panel_no || idx + 1, items: safeArr(p.items),
    }));
  });
  return out;
}
