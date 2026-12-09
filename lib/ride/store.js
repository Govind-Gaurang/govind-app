import crypto from 'crypto';

const rides = globalThis.__govindRides || new Map();
const idemMap = globalThis.__govindRideIdem || new Map();
globalThis.__govindRides = rides;
globalThis.__govindRideIdem = idemMap;

export const ACTIVE_STATUSES = ['SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED'];

export function createRideRecord({ quote, payMode, pickupText, dropText, stopText, userKey = 'guest' }) {
  const idemKey = `${userKey}:${quote.vehicle}:${quote.km}:${Math.round(quote.exp / 60000)}`;
  if (idemMap.has(idemKey)) {
    const existing = rides.get(idemMap.get(idemKey));
    if (existing && ACTIVE_STATUSES.includes(existing.status)) return existing;
  }

  const id = `RG-${Date.now().toString().slice(-6)}`;
  const otp = String(crypto.randomInt(1000, 10000));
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
    commissionRate: 0.06,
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
