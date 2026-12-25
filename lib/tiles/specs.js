export const SIZES = [
  '300x450 mm / 12x18 in',
  '300x600 mm / 12x24 in',
  '600x600 mm / 2x2 ft',
  '600x1200 mm / 2x4 ft',
  '800x1600 mm',
  '1200x1800 mm / 4x6 ft',
  '1200x2400 mm / 4x8 ft',
  '200x1200 mm Wooden Plank'
];

export const BODIES = [
  'Ceramic Red Body',
  'Porcelain GVT',
  'PGVT',
  'Double Charge',
  'Full-Body Vitrified',
  '15mm Colorbody Slab'
];

export const FINISHES = [
  'High-Glossy',
  'Carving',
  'Matt',
  'Polished',
  'Rustic',
  'Cleft',
  'Crystal Polished',
  '3D Elevation'
];

export const THICKNESS = [8.5, 9, 12, 15, 20];

export function deriveSpecs(body = '', size = '') {
  const vit = /Porcelain|PGVT|Double|Full-Body|Slab/i.test(body);
  const group = /Ceramic/i.test(body)
    ? 'CERAMIC'
    : /Double/i.test(body)
    ? 'DOUBLE CHARGE'
    : /Full-Body|Slab/i.test(body)
    ? 'FULL-BODY'
    : 'PORCELAIN';

  let thickness = /Ceramic/i.test(body) ? 8.5 : 9;
  if (/Slab/i.test(body) || /1200x1800|1200x2400/.test(size)) thickness = 15;
  else if (/800x1600|600x1200/.test(size)) thickness = 9;
  else if (/Double|Full-Body/i.test(body)) thickness = 9;

  return {
    group,
    thickness,
    water: vit ? '<0.05%' : '3-6%',
    grade: 'STD First Quality',
    faces: /Wooden|200x1200/i.test(size) ? 4 : 1
  };
}

export function shortSize(label = '') {
  const m = label.match(/\/\s*(.+?)(\s+Wooden Plank)?$/);
  return (m ? m[1] : label.replace(/ Wooden Plank/, '')).trim();
}
