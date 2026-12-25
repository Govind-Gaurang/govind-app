import { shortSize } from '../../lib/tiles/specs';

export const SIZE_FILTERS = new Array('All Sizes', '12x18 in', '2x2 ft', '2x4 ft', '4x2 ft', '16x16 in', '4x6 Slabs');
export const ROLES = new Array('LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR');

export function safeArr(v) { return Array.isArray(v) ? v : new Array(); }

export function aspectFor(size) {
  const m = String(size || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (!m) return 1;
  const a = Number(m.at(1));
  const b = Number(m.at(2));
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

function panel(id, size, codes, kinds, finishes, no) {
  return {
    id,
    panel_no: no,
    concept: 'LIGHT / HIGHLIGHTER / DARK / FLOOR',
    items: ROLES.map((role, i) => ({
      key: `${id}-${role}`,
      role,
      kind: kinds.at(i),
      size,
      finish: finishes.at(i),
      design_code: codes.at(i),
      name: '',
      texture_url: null,
      price_inr: 520 + i * 40,
      price_usd: 6.5 + i * 0.5,
      sqft_per_box: 15.5,
      sku_code: codes.at(i),
    })),
  };
}
export const DEMO_RACKS = new Array(
  {
    id: 'r-12x18',
    size_key: '12x18 in',
    title: '12x18 in Wall Rack',
    panels: new Array(
      panel('p-12x18-1', '12x18 in', new Array('W-301', 'W-302', 'W-303', 'W-304'), K.patSet, new Array('Matt', 'Carving', '3D Elevation', 'Matt'), 1),
      panel('p-12x18-2', '12x18 in', new Array('W-305', 'W-306', 'W-307', 'W-308'), K.marbleSet, new Array('High-Glossy', 'Carving', 'High-Glossy', 'Polished'), 2)
    ),
  },
  {
    id: 'r-2x2',
    size_key: '2x2 ft',
    title: '2x2 ft Floor Rack',
    panels: new Array(
      panel('p-2x2-1', '2x2 ft', new Array('S-201', 'S-202', 'S-203', 'S-204'), K.patSet, new Array('Polished', 'Matt', 'Rustic', 'Crystal Polished'), 1),
      panel('p-2x2-2', '2x2 ft', new Array('S-205', 'S-206', 'S-207', 'S-208'), K.stoneSet, new Array('Matt', 'Matt', 'Cleft', 'Rustic'), 2)
    ),
  },
  {
    id: 'r-2x4',
    size_key: '2x4 ft',
    title: '2x4 ft Glossy Rack',
    panels: new Array(
      panel('p-2x4-1', '2x4 ft', new Array('D-101', 'D-102', 'D-103', 'D-104'), K.marbleSet, new Array('High-Glossy', 'Carving', 'High-Glossy', 'Polished'), 1),
      panel('p-2x4-2', '2x4 ft', new Array('D-105', 'D-106', 'D-107', 'D-108'), K.greenSet, new Array('High-Glossy', 'Carving', 'Polished', 'Matt'), 2),
      panel('p-2x4-3', '2x4 ft', new Array('D-109', 'D-110', 'D-111', 'D-112'), K.marbleSet, new Array('Crystal Polished', 'Carving', 'High-Glossy', 'Polished'), 3)
    ),
  },
  {
    id: 'r-4x2',
    size_key: '4x2 ft',
    title: '4x2 ft Wooden Plank Rack',
    panels: new Array(
      panel('p-4x2-1', '4x2 ft', new Array('WP-401', 'WP-402', 'WP-403', 'WP-404'), K.woodSet, new Array('Matt', 'Matt', 'Rustic', 'Rustic'), 1)
    ),
  },
  {
    id: 'r-16x16',
    size_key: '16x16 in',
    title: '16x16 in Parking Rack',
    panels: new Array(
      panel('p-16x16-1', '16x16 in', new Array('P-501', 'P-502', 'P-503', 'P-504'), K.stoneSet, new Array('Matt', 'Matt', 'Rustic', 'Cleft'), 1)
    ),
  },
  {
    id: 'r-4x6',
    size_key: '4x6 Slabs',
    title: '4x6 ft Slab Rack',
    panels: new Array(
      panel('p-4x6-1', '4x6 Slabs', new Array('SL-601', 'SL-602', 'SL-603', 'SL-604'), K.greenSet, new Array('High-Glossy', 'High-Glossy', 'Polished', 'Polished'), 1)
    ),
  }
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
    const sizeKey = r.size_key || '';
    const panels = safeArr(r.tile_rack_panels)
      .slice()
      .sort((a, b) => (a.panel_no || 0) - (b.panel_no || 0))
      .map((p) => ({
        id: p.id,
        panel_no: p.panel_no,
        concept: p.concept || 'LIGHT / HIGHLIGHTER / DARK / FLOOR',
        items: safeArr(p.tile_rack_panel_items)
          .slice()
          .sort((a, b) => (a.sort || 0) - (b.sort || 0))
          .map((i) => {
            const pr = i.tile_products || {};
            const sku = safeArr(pr.tile_skus).at(0) || {};
            const media = safeArr(pr.tile_media)
              .slice()
              .sort((a, b) => (a.sort ?? a.sort_order ?? 0) - (b.sort ?? b.sort_order ?? 0));
            const m = media.find((x) => x.kind === 'design') || media.at(0) || {};
            return {
              key: `${p.id}-${i.role}-${i.id}`,
              role: i.role,
              product_id: pr.id,
              name: pr.name || '',
              design_code: pr.design_code || '',
              finish: pr.finish || '',
              size: sizeKey || shortSize(pr.size_label || ''),
              body_type: pr.body_type,
              texture_url: m.image_url || m.url || null,
              price_inr: sku.price_per_box_inr ?? sku.price_inr ?? null,
              price_usd: sku.price_usd ?? null,
              sqft_per_box: sku.sqft_per_box ?? null,
              sku_code: sku.sku_code || pr.design_code || '',
              factory_id: pr.factory_id,
              kind: null,
            };
          }),
      }))
      .filter((p) => p.items.length > 0);
    return { id: r.id, size_key: sizeKey, title: r.title || sizeKey, factory_id: r.factory_id, panels };
  }).filter((r) => r.panels.length > 0);
}

export function flattenPanels(racks, filter) {
  const out = new Array();
  safeArr(racks).forEach((r) => {
    if (filter && filter !== 'All Sizes' && r.size_key !== filter) return;
    safeArr(r.panels).forEach((p, idx) => out.push({
      key: `${r.id}-${p.id}`,
      size_key: r.size_key,
      title: r.title,
      concept: p.concept,
      panel_no: p.panel_no || idx + 1,
      items: safeArr(p.items),
    }));
  });
  return out;
}
