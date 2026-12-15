import { locateAndResolve, explainGeoError } from './geo/locate';

const ZONES = [
  [/364/, 'Bhavnagar District, Gujarat'], [/360/, 'Rajkot, Gujarat'], [/361/, 'Jamnagar District, Gujarat'],
  [/362/, 'Junagadh, Gujarat'], [/363/, 'Surendranagar, Gujarat'], [/365/, 'Amreli, Gujarat'],
  [/370/, 'Kutch, Gujarat'], [/380/, 'Ahmedabad, Gujarat'], [/382/, 'Gandhinagar, Gujarat'],
  [/384/, 'Mehsana, Gujarat'], [/388/, 'Anand, Gujarat'], [/390/, 'Vadodara, Gujarat'],
  [/395/, 'Surat, Gujarat'], [/396/, 'Valsad / Vapi, Gujarat'], [/400/, 'Mumbai, Maharashtra'],
  [/411/, 'Pune, Maharashtra'], [/110/, 'New Delhi, Delhi'], [/302/, 'Jaipur, Rajasthan'],
  [/700/, 'Kolkata, West Bengal'], [/560/, 'Bengaluru, Karnataka'], [/600/, 'Chennai, Tamil Nadu'], [/500/, 'Hyderabad, Telangana']
];

export const QUICK_APPS = [
  { k: 'ride bike auto cab taxi', t: '🛵 Rider Govind (Bike • Auto • Cab)', href: '/rider' },
  { k: 'parcel courier box package', t: '📦 Parcel Govind (Instant Delivery)', href: '/rider' },
  { k: 'truck tempo bolero chhota hathi container logistic', t: '🚚 Logistics & Heavy Truck (26–42T)', href: '/rider' },
  { k: 'bus hotel flight travel ticket', t: '✈️ Govind Travels (Flight • Bus • Hotel)', href: '/tickets' },
  { k: 'captain driver partner earn', t: '🚘 Captain Govind (0% Commission)', href: '/captain' }
];

export function extractPinAndArea(txt) {
  const m = String(txt || '').match(/\b(\d{6})\b/);
  if (!m) return { pin: '', area: '', rest: String(txt || '').trim() };
  const pin = m[1];
  const hit = ZONES.find(([rx]) => rx.test(pin));
  return { pin, area: hit ? hit[1] : `India (${pin})`, rest: String(txt || '').replace(pin, '').trim() };
}

export async function detectRealLocation() {
  try {
    const { pos, address, addressError } = await locateAndResolve();
    const mapUrl = `https://google.com{pos.lat},${pos.lon}`;
    if (address && address.formatted) {
      return {
        ok: true,
        lat: pos.lat,
        lon: pos.lon,
        pin: address.pincode || '',
        label: address.formatted,
        mapUrl
      };
    }
    return {
      ok: true,
      lat: pos.lat,
      lon: pos.lon,
      pin: '',
      label: addressError || `GPS (${pos.lat.toFixed(4)}, ${pos.lon.toFixed(4)})`,
      mapUrl
    };
  } catch (e) {
    return {
      ok: false,
      pin: '',
      label: explainGeoError(e),
      mapUrl: ''
    };
  }
}
