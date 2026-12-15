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
  if (c === 2) return 'Your phone could not find its location. Turn on GPS and go near a window or open sky.';
  if (c === 3) return 'Finding your location took too long. Turn on GPS and try again.';
  return 'Could not get your location.';
}

export function getPreciseLocation({ targetAccuracy = 15, goodEnough = 30, minWaitMs = 8000, settleMs = 5000, maxWaitMs = 20000, maxFixAgeMs = 10000, signal, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return reject(new LocationError('UNSUPPORTED', 'This browser cannot read your location.'));
    if (typeof window !== 'undefined' && window.isSecureContext === false) return reject(new LocationError('INSECURE', 'Location needs a secure (https) connection.'));
    if (signal?.aborted) return reject(new LocationError('ABORTED', 'Cancelled.'));
    const started = Date.now();
    let fixes = [];
    let best = null;
    let bestAt = started;
    let done = false;
    let watchId = null;
    let tick = null;

    const smooth = () => {
      const pool = fixes.slice(-5).filter((f) => f.accuracy <= Math.max(targetAccuracy, best.accuracy * 1.5));
      let w = 0, la = 0, lo = 0;
      for (const f of pool) {
        const wt = 1 / (f.accuracy * f.accuracy);
        w += wt;
        la += f.lat * wt;
        lo += f.lon * wt;
      }
      return { lat: la / w, lon: lo / w };
    };
    const result = () => {
      const p = smooth();
      const accuracy = Math.round(best.accuracy);
      return { lat: p.lat, lon: p.lon, accuracy, quality: accuracy <= targetAccuracy ? 'excellent' : accuracy <= goodEnough ? 'good' : 'poor', approximate: accuracy > targetAccuracy, timestamp: Date.now() };
    };
    const finish = (fn, value) => {
      if (done) return;
      done = true;
      clearInterval(tick);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      signal?.removeEventListener?.('abort', onAbort);
      fn(value);
    };
    const onAbort = () => finish(reject, new LocationError('ABORTED', 'Cancelled.'));
    const check = () => {
      if (done) return;
      const elapsed = Date.now() - started;
      if (best) {
        onProgress?.({ accuracy: Math.round(best.accuracy), elapsedMs: elapsed });
        if (best.accuracy <= targetAccuracy) return finish(resolve, result());
        if (elapsed >= minWaitMs && best.accuracy <= goodEnough && Date.now() - bestAt >= settleMs) return finish(resolve, result());
      }
      if (elapsed >= maxWaitMs) {
        if (best) return finish(resolve, result());
        finish(reject, new LocationError('TIMEOUT', explainGeoError({ code: 3 })));
      }
    };
    signal?.addEventListener?.('abort', onAbort);
    tick = setInterval(check, 250);
    watchId = navigator.geolocation.watchPosition(
      (p) => {
        const c = p.coords;
        if (Date.now() - p.timestamp > maxFixAgeMs) return;
        const fix = { lat: c.latitude, lon: c.longitude, accuracy: c.accuracy };
        fixes.push(fix);
        if (fixes.length > 20) fixes = fixes.slice(-20);
        if (!best || fix.accuracy < best.accuracy) {
          best = fix;
          bestAt = Date.now();
        }
        check();
      },
      (err) => {
        if (err.code === 1) return finish(reject, new LocationError('DENIED', explainGeoError(err)));
        if (!best && err.code === 2) return finish(reject, new LocationError('UNAVAILABLE', explainGeoError(err)));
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
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...v, savedAt: Date.now() }));
  } catch {}
}
export function loadLastKnown(maxAgeMs = 30 * 60 * 1000) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && Date.now() - v.savedAt < maxAgeMs ? v : null;
  } catch {
    return null;
  }
}
