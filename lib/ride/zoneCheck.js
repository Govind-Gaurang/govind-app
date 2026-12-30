import { db } from '../partner/server';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const NOMINATIM = process.env.NOMINATIM_BASE || 'https://openstreetmap.org';

async function reverseArea(lat, lon) {
  try {
    const url = `${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`;
    const res = await fetch(url, { headers: { 'User-Agent': UA }, cache: 'no-store' });
    if (!res.ok) return '';
    const d = await res.json();
    const a = d?.address || {};
    return [a.village, a.town, a.city, a.suburb, a.county, a.state_district, d?.display_name]
      .filter(Boolean)
      .join(' ');
  } catch {
    return '';
  }
}

const lower = (v) => String(v || '').toLowerCase().trim();

function zoneInfo(zone) {
  if (!zone) return { zone: undefined, city: '', state: '', disabledVehicles: [] };
  return {
    zone,
    city: String(zone.taluka || '').trim(),
    state: String(zone.state_name || '').trim(),
    disabledVehicles: Array.isArray(zone.disabled_vehicles) ? zone.disabled_vehicles : []
  };
}

export async function checkPickupZone(pickup, mode = 'ride') {
  const { data: zones } = await db.from('service_zones').select('*');
  if (!Array.isArray(zones) || zones.length === 0) return { allowed: true, ...zoneInfo(null) };

  let text = String(pickup?.text || '').trim();
  if (text.length < 4 && Number.isFinite(pickup?.lat) && Number.isFinite(pickup?.lon)) {
    text = await reverseArea(pickup.lat, pickup.lon);
  }
  const low = text.toLowerCase();
  if (!low) return { allowed: true, ...zoneInfo(null) };

  let matched = zones.find((z) => {
    const tName = lower(z.taluka).replace(/\s+city$/i, '').trim();
    return tName.length >= 3 && low.includes(tName);
  });

  if (!matched) {
    matched = zones.find((z) => {
      const dName = lower(z.district);
      const tName = lower(z.taluka);
      return dName.length >= 3 && low.includes(dName) && tName.includes('city');
    }) || zones.find((z) => lower(z.district).length >= 3 && low.includes(lower(z.district)));
  }

  if (!matched) return { allowed: true, ...zoneInfo(null) };

  const info = zoneInfo(matched);

  if (matched.is_active) {
    return { allowed: true, ...info };
  }

  if (mode === 'truck' && matched.allow_heavy_truck) {
    return { allowed: true, truckOnly: true, ...info };
  }

  return {
    allowed: false,
    ...info,
    message: `Service Coming Soon in ${matched.taluka} (${matched.district}). Local rides are currently paused here.`
  };
}
