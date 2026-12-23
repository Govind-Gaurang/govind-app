import { db } from '../partner/server';

const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';

async function reverseArea(lat, lon) {
  try {
    const url = `https://openstreetmap.org{lat}&lon=${lon}&zoom=10&addressdetails=1`;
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

export async function checkPickupZone(pickup, mode = 'ride') {
  const { data: zones } = await db.from('service_zones').select('*');
  if (!Array.isArray(zones) || zones.length === 0) return { allowed: true };

  let text = String(pickup?.text || '').trim();
  if (text.length < 4 && Number.isFinite(pickup?.lat) && Number.isFinite(pickup?.lon)) {
    text = await reverseArea(pickup.lat, pickup.lon);
  }
  const low = text.toLowerCase();
  if (!low) return { allowed: true };

  // 1) Try exact Taluka / Town match first (ignoring generic "city" suffix)
  let matched = zones.find((z) => {
    const tName = z.taluka.toLowerCase().replace(/\s+city$/i, '').trim();
    return tName.length >= 3 && low.includes(tName);
  });

  // 2) Fallback to District match
  if (!matched) {
    matched = zones.find((z) => {
      const dName = z.district.toLowerCase().trim();
      const tName = z.taluka.toLowerCase();
      return dName.length >= 3 && low.includes(dName) && tName.includes('city');
    }) || zones.find((z) => z.district.toLowerCase().length >= 3 && low.includes(z.district.toLowerCase()));
  }

  if (!matched) return { allowed: true };

  if (matched.is_active) {
    return { allowed: true, zone: matched };
  }

  if (mode === 'truck' && matched.allow_heavy_truck) {
    return { allowed: true, zone: matched, truckOnly: true };
  }

  return {
    allowed: false,
    zone: matched,
    message: `Service Coming Soon in ${matched.taluka} (${matched.district}). Local rides are currently paused here.`
  };
}
