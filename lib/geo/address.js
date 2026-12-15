const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const stripAdmin = (s) => clean(s).replace(/\s+(Taluka|Taluk|Tehsil|Tahsil|District|Dist\.?|Mandal|Block)$/i, '');
const pin = (s) => {
  const m = String(s || '').match(/\b(\d{3})\s?(\d{3})\b/);
  return m ? m[1] + m[2] : '';
};

export const EMPTY_ADDRESS = { village: '', taluka: '', district: '', state: '', pincode: '', formatted: '' };

export function parseNominatim(d) {
  const a = (d && d.address) || {};
  const village = stripAdmin(a.village || a.hamlet || a.locality || a.suburb || a.neighbourhood || a.town || a.city_district || a.city || '');
  const taluka = stripAdmin(a.county || a.municipality || a.subdistrict || '');
  const district = stripAdmin(a.state_district || a.city || '');
  const state = clean(a.state || '');
  const pincode = pin(a.postcode);
  const parts = [a.road, village, taluka && taluka !== village ? `Tal. ${taluka}` : '', district && district !== taluka ? district : '', state, pincode].filter(Boolean);
  return {
    village,
    taluka,
    district,
    state,
    pincode,
    formatted: parts.join(', ') || clean(d && d.display_name)
  };
}

export function parseOla(d) {
  const results = Array.isArray(d && d.results) ? d.results : [];
  const out = { ...EMPTY_ADDRESS };
  const take = (key, v) => { if (!out[key] && v) out[key] = key === 'pincode' ? pin(v) : stripAdmin(v); };
  for (const r of results.slice(0, 3)) {
    const rawAddr = clean(r.formatted_address || r.description || '');
    const rawName = clean(r.name || '');
    if (!out.formatted && rawAddr) {
      out.formatted = rawName && !rawAddr.toLowerCase().startsWith(rawName.toLowerCase()) ? `${rawName}, ${rawAddr}` : rawAddr;
    }
    for (const c of Array.isArray(r.address_components) ? r.address_components : []) {
      const types = Array.isArray(c.types) ? c.types : [];
      const name = c.long_name || c.short_name || '';
      if (types.includes('postal_code')) take('pincode', name);
      else if (types.includes('administrative_area_level_1')) take('state', name);
      else if (types.includes('administrative_area_level_2')) take('district', name);
      else if (types.includes('administrative_area_level_3') || types.includes('administrative_area_level_4')) take('taluka', name);
      else if (types.includes('locality') || types.includes('sublocality') || types.includes('sublocality_level_1') || types.includes('neighborhood')) take('village', name);
    }
  }
  if (!out.pincode) out.pincode = pin(out.formatted);
  if (!out.village && out.formatted) out.village = out.formatted.split(',')[0].trim();
  return out;
}

export const score = (a) => ['formatted', 'village', 'taluka', 'district', 'pincode'].filter((k) => a[k]).length;
export const isComplete = (a) => !!(a.formatted && a.pincode);

export function mergeAddress(a, b) {
  const out = { ...a };
  for (const k of Object.keys(EMPTY_ADDRESS)) if (!out[k] && b && b[k]) out[k] = b[k];
  return out;
}
