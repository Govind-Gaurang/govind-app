const MM = { in: 25.4, ft: 304.8, mm: 1, cm: 10 };

export function normalizeSize(w, h, unit = 'in') {
  const factor = MM[unit] || 25.4;
  const a = Math.round(Number(w) * factor);
  const b = Math.round(Number(h) * factor);
  const [width_mm, height_mm] = a <= b ? [a, b] : [b, a];
  const u = unit === 'mm' || unit === 'cm' ? 'mm' : unit;
  const f = (n) => String(Math.round((n / (MM[u] || 1)) * 100) / 100);
  const label = u === 'mm'
    ? `${width_mm}x${height_mm} mm`
    : `${f(width_mm)}x${f(height_mm)} ${u === 'ft' ? 'ft' : 'inch'}`;
  const code = u === 'mm'
    ? `${width_mm}x${height_mm}`
    : `${f(width_mm)}x${f(height_mm)}`;
  return { code, width_mm, height_mm, label };
}

export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
