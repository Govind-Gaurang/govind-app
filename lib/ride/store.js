import crypto from 'crypto';

const rides = globalThis.__govindRides || new Map();
const idemMap = globalThis.__govindRideIdem || new Map();
const userPins = globalThis.__govindUserPins || new Map();
const onlineDrivers = globalThis.__govindOnlineDrivers || new Map();

globalThis.__govindRides = rides;
globalThis.__govindRideIdem = idemMap;
globalThis.__govindUserPins = userPins;
globalThis.__govindOnlineDrivers = onlineDrivers;

export const ACTIVE_STATUSES = new Array('SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED');

export function getOrCreateUserPin(userKey = 'guest') {
  if (!userPins.has(userKey)) {
    const hash = crypto.createHash('sha256').update(String(userKey)).digest('hex');
    const num = (parseInt(hash.slice(0, 8), 16) % 9000) + 1000;
    userPins.set(userKey, String(num));
  }
  return userPins.get(userKey);
}

export function createRideRecord({ quote, payMode, pickupText, dropText, stopText, userKey = 'guest' }) {
  const idemKey = `${userKey}:${quote.vehicle}:${quote.km}:${Math.round(quote.exp / 60000)}`;
  if (idemMap.has(idemKey)) {
    const existing = rides.get(idemMap.get(idemKey));
    if (existing && ACTIVE_STATUSES.includes(existing.status)) return existing;
  }

  const id = `RG-${Date.now().toString().slice(-6)}`;
  const otp = getOrCreateUserPin(userKey);
  const ride = {
    id,
    userKey,
    status: 'SEARCHING',
    otp,
    vehicle: quote.vehicle,
    fare: quote.fare,
    km: quote.km,
    pickup: quote.pickup,
    drop: quote.drop,
    pickupText: String(pickupText || '').trim() || 'Pickup Location',
    dropText: String(dropText || '').trim() || 'Drop Location',
    stopText: String(stopText || '').trim(),
    payMode: payMode === 'CASH' ? 'CASH' : 'UPI',
    commissionRate: 0.07,
    driver: null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  rides.set(id, ride);
  idemMap.set(idemKey, id);
  return ride;
}

export function getRideById(id) {
  return rides.get(String(id || '')) || null;
}

export function getActiveRideForUser(userKey = 'guest') {
  for (const r of [...rides.values()].reverse()) {
    if (r.userKey === userKey && ACTIVE_STATUSES.includes(r.status)) return r;
  }
  return null;
}

export function listSearchingRides() {
  return [...rides.values()].filter((r) => r.status === 'SEARCHING').reverse();
}

export function updateRide(id, patch) {
  const r = rides.get(String(id || ''));
  if (!r) return null;
  Object.assign(r, patch, { updatedAt: Date.now() });
  return r;
}

export function upsertOnlineDriver(driver) {
  if (!driver?.id) return null;
  const rec = { ...driver, updatedAt: Date.now() };
  onlineDrivers.set(String(driver.id), rec);
  return rec;
}

export function removeOnlineDriver(id) {
  onlineDrivers.delete(String(id || ''));
}

export function listNearbyDrivers(lat, lon) {
  const now = Date.now();
  const out = [];
  for (const [id, d] of onlineDrivers.entries()) {
    if (now - d.updatedAt > 5 * 60 * 1000) {
      onlineDrivers.delete(id);
      continue;
    }
    if (Number.isFinite(d.lat) && Number.isFinite(d.lon)) {
      const dLat = Math.abs(d.lat - lat);
      const dLon = Math.abs(d.lon - lon);
      if (dLat <= 0.15 && dLon <= 0.15) out.push(d);
    }
  }
  return out;
}
