export const SIZES = [
  '300x450 mm / 12x18 in',
  '300x600 mm / 12x24 in',
  '600x600 mm / 2x2 ft',
  '600x1200 mm / 2x4 ft',
  '800x1600 mm',
  '1200x1800 mm / 4x6 ft',
  '1200x2400 mm / 4x8 ft',
  '200x1200 mm Wooden Plank',
  '400x400 mm / 16x16 in',
  '1200x600 mm / 4x2 ft',
  '800x2400 mm / 15mm Counter'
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
  'GVT',
  'PGVT',
  'High-Glossy',
  'Carving',
  'Sugar',
  'Matt',
  'Rustic',
  'Elevation',
  'Parking',
  'Polished',
  'Cleft',
  'Crystal Polished',
  '3D Elevation'
];

export const SHADES = ['S1', 'S2', 'S3'];

export const THICKNESS = [8.5, 9, 12, 15, 20];

export const PACKING = {
  '300x450': { pcs: 6, sqft: 9 },
  '300x600': { pcs: 5, sqft: 9.7 },
  '400x400': { pcs: 6, sqft: 10.33 },
  '600x600': { pcs: 4, sqft: 15.5 },
  '600x1200': { pcs: 2, sqft: 15.5 },
  '1200x600': { pcs: 2, sqft: 15.5 },
  '800x1600': { pcs: 2, sqft: 27.56 },
  '800x2400': { pcs: 1, sqft: 20.67 },
  '1200x1800': { pcs: 1, sqft: 23.25 },
  '1200x2400': { pcs: 1, sqft: 31 },
  '200x1200': { pcs: 6, sqft: 15.5 }
};
export function mmKeyOf(label = '') {
  const m = String(label).match(/(\d{3,4})\s*[xX*\u00d7]\s*(\d{3,4})/);
  return m ? m[1] + 'x' + m[2] : '';
}

export function packingFor(label = '') {
  const key = mmKeyOf(label);
  if (key && PACKING[key]) return { pcs_per_box: PACKING[key].pcs, sqft_per_box: PACKING[key].sqft };
  if (key) {
    const p = key.split('x').map(Number);
    const areaSqft = (p[0] * p[1] / 1e6) * 10.7639;
    const pcs = areaSqft >= 18 ? 1 : areaSqft >= 8 ? 2 : areaSqft >= 4 ? 4 : 6;
    return { pcs_per_box: pcs, sqft_per_box: Math.round(areaSqft * pcs * 100) / 100 };
  }
  return { pcs_per_box: 4, sqft_per_box: 15.5 };
}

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
  if (/Slab/i.test(body) || /1200x1800|1200x2400|800x2400/.test(size)) thickness = 15;
  else if (/800x1600|600x1200/.test(size)) thickness = 9;
  else if (/Double|Full-Body/i.test(body)) thickness = 9;

  const pack = packingFor(size);
  return {
    group,
    thickness,
    water: vit ? '<0.05%' : '3-6%',
    grade: 'STD First Quality',
    faces: /Wooden|200x1200/i.test(size) ? 4 : 1,
    pcs_per_box: pack.pcs_per_box,
    sqft_per_box: pack.sqft_per_box
  };
}

export function shortSize(label = '') {
  const m = label.match(/\/\s*(.+?)(\s+Wooden Plank)?$/);
  return (m ? m[1] : label.replace(/ Wooden Plank/, '')).trim();
}
