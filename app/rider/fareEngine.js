export const DEFAULT_CENTER = {
  lat: 21.7645,
  lng: 72.1519,
  label: 'Current GPS Location (India)'
};

export const RIDE_STATES = {
  IDLE: 'IDLE',
  SELECTING: 'SELECTING',
  SEARCHING: 'SEARCHING',
  ACCEPTED: 'ACCEPTED',
  ARRIVED: 'ARRIVED',
  STARTED: 'STARTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED_BY_RIDER'
};

export const VEHICLES = [
  {
    id: 'bike',
    name: 'Bike Taxi',
    tag: 'Fastest in traffic',
    seats: 1,
    baseFare: 15,
    perKm: 6.5,
    perMin: 1.0,
    minFare: 20,
    speedKmh: 28
  },
  {
    id: 'auto',
    name: 'Auto Rickshaw',
    tag: 'Doorstep comfort',
    seats: 3,
    baseFare: 22,
    perKm: 10.5,
    perMin: 1.2,
    minFare: 30,
    speedKmh: 24
  },
  {
    id: 'cab',
    name: 'Mini / Prime Cab',
    tag: 'AC • 4 Seater',
    seats: 4,
    baseFare: 45,
    perKm: 14.0,
    perMin: 1.5,
    minFare: 65,
    speedKmh: 30
  },
  {
    id: 'parcel',
    name: 'Send Parcel',
    tag: 'Door-to-door • Up to 10 kg',
    seats: 0,
    baseFare: 20,
    perKm: 7.5,
    perMin: 0.8,
    minFare: 25,
    speedKmh: 26
  }
];

export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function calculateFare(vehicle, distanceKm, durationMin, surgeMultiplier = 1.0) {
  const km = Math.max(0.5, Number(distanceKm) || 0.5);
  const mins = Math.max(2, Number(durationMin) || Math.round((km / vehicle.speedKmh) * 60));
  const raw = vehicle.baseFare + km * vehicle.perKm + mins * vehicle.perMin;
  const subtotal = Math.max(vehicle.minFare, raw);
  const surge = Math.min(2.0, Math.max(1.0, surgeMultiplier));
  const surged = subtotal * surge;
  const gst = Math.round(surged * 0.05);
  const total = Math.round(surged + gst);
  const partnerEarning = Math.round(total * 0.94);

  return {
    base: vehicle.baseFare,
    distanceCharge: Math.round(km * vehicle.perKm),
    timeCharge: Math.round(mins * vehicle.perMin),
    surgeMultiplier: surge,
    gst,
    total,
    partnerEarning,
    etaMin: mins,
    distanceKm: Number(km.toFixed(1))
  };
}

export function generateRideOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}
