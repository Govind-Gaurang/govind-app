export class LocationError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'LocationError';
    this.code = code;
  }
}

export function explainGeoError(e) {
  if (e instanceof LocationError) return e.message;
  const c = e && e.code;
  if (c === 1) return 'Location permission is off. Tap the lock icon in the address bar, allow Location (Precise), then try again.';
  if (c === 2) return 'Your phone could not find its GPS signal. Turn on GPS and move near open sky.';
  if (c === 3) return 'GPS took too long. Turn on Location (Precise) and try again.';
  return 'Could not get your location.';
}

export function getPreciseLocation({ targetAccuracy = 50, maxWaitMs = 15000, signal } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return reject(new LocationError('UNSUPPORTED', 'This browser cannot read your location.'));
    if (typeof window !== 'undefined' && window.isSecureContext === false) return reject(new LocationError('INSECURE', 'Location needs a secure (https) connection.'));
    if (signal?.aborted) return reject(new LocationError('ABORTED', 'Cancelled.'));
    let best = null;
    let done = false;
    let watchId = null;
    let timer = null;
    const finish = (fn, value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      signal?.removeEventListener?.('abort', onAbort);
      fn(value);
    };
    const result = () => ({ lat: best.coords.latitude, lon: best.coords.longitude, accuracy: Math.round(best.coords.accuracy), timestamp: best.timestamp, approximate: best.coords.accuracy > targetAccuracy });
    const onAbort = () => finish(reject, new LocationError('ABORTED', 'Cancelled.'));
    signal?.addEventListener?.('abort', onAbort);
    timer = setTimeout(() => (best ? finish(resolve, result()) : finish(reject, new LocationError('TIMEOUT', explainGeoError({ code: 3 })))), maxWaitMs);
    watchId = navigator.geolocation.watchPosition(
      (p) => {
        if (!best || p.coords.accuracy < best.coords.accuracy) best = p;
        if (best.coords.accuracy <= targetAccuracy) finish(resolve, result());
      },
      (err) => {
        if (err.code === 1 || !best) finish(reject, new LocationError(err.code === 1 ? 'DENIED' : err.code === 2 ? 'UNAVAILABLE' : 'TIMEOUT', explainGeoError(err)));
        else finish(resolve, result());
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: maxWaitMs }
    );
  });
}

export async function reverseGeocode(lat, lon, signal) {
  const res = await fetch(`/api/geo/reverse?lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}`, { signal });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new LocationError('REVERSE_FAILED', d.error || 'Could not find the address for your location.');
  return d;
}

export async function locateAndResolve({ signal, onFix } = {}) {
  const pos = await getPreciseLocation({ signal });
  onFix?.(pos);
  let address = null;
  let addressError = '';
  try {
    address = await reverseGeocode(pos.lat, pos.lon, signal);
  } catch (e) {
    addressError = e.message;
  }
  if (address) saveLastKnown({ pos, address });
  return { pos, address, addressError };
}

const KEY = 'govind-last-location';
export function saveLastKnown(v) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...v, savedAt: Date.now() })); } catch {}
}
export function loadLastKnown(maxAgeMs = 30 * 60 * 1000) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && Date.now() - v.savedAt < maxAgeMs ? v : null;
  } catch { return null; }
}
