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
  const parts = [village, taluka && taluka !== village ? `Tal. ${taluka}` : '', district && district !== taluka ? `Dist. ${district}` : '', state, pincode ? `PIN ${pincode}` : ''].filter(Boolean);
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
    for (const c of Array.isArray(r.address_components) ? r.address_components : []) {
      const types = Array.isArray(c.types) ? c.types : [];
      const name = c.long_name || c.short_name || '';
      if (types.includes('postal_code')) take('pincode', name);
      else if (types.includes('administrative_area_level_1')) take('state', name);
      else if (types.includes('administrative_area_level_2')) take('district', name);
      else if (types.includes('administrative_area_level_3') || types.includes('administrative_area_level_4')) take('taluka', name);
      else if (types.includes('locality') || types.includes('sublocality') || types.includes('sublocality_level_1') || types.includes('neighborhood')) take('village', name);
    }
    if (!out.formatted) out.formatted = clean(r.formatted_address);
  }
  if (!out.pincode) out.pincode = pin(out.formatted);
  return out;
}

export const score = (a) => ['village', 'taluka', 'district', 'pincode'].filter((k) => a[k]).length;
export const isComplete = (a) => !!(a.village && a.district && a.pincode);

export function mergeAddress(a, b) {
  const out = { ...a };
  for (const k of Object.keys(EMPTY_ADDRESS)) if (!out[k] && b && b[k]) out[k] = b[k];
  const parts = [out.village, out.taluka && out.taluka !== out.village ? `Tal. ${out.taluka}` : '', out.district && out.district !== out.taluka ? `Dist. ${out.district}` : '', out.state, out.pincode ? `PIN ${out.pincode}` : ''].filter(Boolean);
  if (parts.length) out.formatted = parts.join(', ');
  return out;
}
