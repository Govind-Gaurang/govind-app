const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const stripAdmin = (s) => clean(s).replace(/\s+(Taluka|Taluk|Tehsil|Tahsil|District|Dist\.?|Mandal|Block)$/i, '');
const pin = (s) => {
  const m = String(s || '').match(/\b(\d{3})\s?(\d{3})\b/);
  return m ? m[1] + m[2] : '';
};

const HOUSE_RX = /^\s*((?:[A-Za-z][-/ ]?)?\d{1,4}[A-Za-z]?(?:[-/][A-Za-z0-9]{1,4})?)\s*(?:,|$)/;
export const houseFromText = (s) => {
  const m = clean(s).match(HOUSE_RX);
  return m ? m[1].replace(/\s+/g, '') : '';
};

export const EMPTY_ADDRESS = { house: '', street: '', area: '', village: '', taluka: '', district: '', state: '', pincode: '', formatted: '', landmark: '', landmarkDistanceM: 0 };
const FIELDS = ['house', 'street', 'area', 'village', 'taluka', 'district', 'state', 'pincode'];

export function parseNominatim(d) {
  const a = (d && d.address) || {};
  const area = clean(a.suburb || a.neighbourhood || a.quarter || '');
  return {
    ...EMPTY_ADDRESS,
    house: clean(a.house_number || ''),
    street: clean(a.road || ''),
    area,
    village: stripAdmin(a.village || a.hamlet || a.locality || a.town || a.city_district || a.city || area),
    taluka: stripAdmin(a.county || a.municipality || a.subdistrict || ''),
    district: stripAdmin(a.state_district || ''),
    state: clean(a.state || ''),
    pincode: pin(a.postcode),
    formatted: clean(d && d.display_name)
  };
}

function oneOlaResult(r) {
  const out = { ...EMPTY_ADDRESS, formatted: clean(r.formatted_address || r.description || '') };
  for (const c of Array.isArray(r.address_components) ? r.address_components : []) {
    const types = Array.isArray(c.types) ? c.types : [];
    const name = clean(c.long_name || c.short_name);
    if (!name) continue;
    const set = (k, v) => { if (!out[k]) out[k] = v; };
    if (types.includes('postal_code')) set('pincode', pin(name));
    else if (types.includes('administrative_area_level_1')) set('state', name);
    else if (types.includes('administrative_area_level_2')) set('district', stripAdmin(name));
    else if (types.includes('administrative_area_level_3') || types.includes('administrative_area_level_4')) set('taluka', stripAdmin(name));
    else if (types.includes('street_number') || types.includes('premise') || types.includes('subpremise') || types.includes('house_number')) set('house', name);
    else if (types.includes('street_address') || types.includes('route')) set('street', name);
    else if (types.includes('locality')) set('village', stripAdmin(name));
    else if (types.some((t) => /^sublocality|^neighbou?rhood/.test(t))) set('area', name);
  }
  if (!out.house) out.house = houseFromText(out.formatted);
  if (!out.village) out.village = out.area;
  if (!out.pincode) out.pincode = pin(out.formatted);
  return out;
}

const detail = (a) => (a.house ? 4 : 0) + (a.street ? 2 : 0) + (a.area ? 1 : 0);

export function parseOla(d) {
  const results = (Array.isArray(d && d.results) ? d.results : []).slice(0, 6).map(oneOlaResult);
  if (!results.length) return { ...EMPTY_ADDRESS, candidates: [] };
  const ranked = [...results].sort((a, b) => detail(b) - detail(a));
  const best = { ...ranked[0] };
  for (const r of ranked.slice(1)) for (const k of [...FIELDS, 'formatted']) if (!best[k] && r[k]) best[k] = r[k];
  const seen = new Set();
  const candidates = ranked
    .filter((r) => r.formatted && !seen.has(r.formatted) && seen.add(r.formatted))
    .slice(0, 3)
    .map((r) => ({ formatted: r.formatted, house: r.house, street: r.street, area: r.area }));
  return { ...best, candidates };
}

export const score = (a) => ['formatted', 'village', 'taluka', 'district', 'pincode'].filter((k) => a[k]).length;
export const isComplete = (a) => !!(a.village && a.district && a.pincode);

export function mergeAddress(a, b) {
  const out = { ...a };
  for (const k of [...FIELDS, 'formatted']) if (!out[k] && b && b[k]) out[k] = b[k];
  return out;
}

export function nearestPlace(d, lat, lon, maxM = 60) {
  const R = 6371000;
  const rad = Math.PI / 180;
  let best = null;
  const list = Array.isArray(d && d.predictions) ? d.predictions : Array.isArray(d && d.results) ? d.results : [];
  for (const r of list) {
    const loc = r && r.geometry && r.geometry.location;
    const name = clean((r && (r.name || (r.structured_formatting && r.structured_formatting.main_text))) || '');
    if (!loc || !name) continue;
    const la = Number(loc.lat);
    const lo = Number(loc.lng ?? loc.lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) continue;
    const a = Math.sin(((la - lat) * rad) / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin(((lo - lon) * rad) / 2) ** 2;
    const m = 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
    if (m <= maxM && (!best || m < best.m)) best = { name, m: Math.round(m) };
  }
  return best;
}
