'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function usePolling(task, { intervalMs = 4000, enabled = true, maxBackoffMs = 30000, requestTimeoutMs = 10000 } = {}) {
  const taskRef = useRef(task);
  taskRef.current = task;
  const kickRef = useRef(() => {});
  const [online, setOnline] = useState(true);

  useEffect(() => {
    if (!enabled) return undefined;
    let stopped = false;
    let running = false;
    let timer = null;
    let ctrl = null;
    let failures = 0;
    let okFlag = true;

    const schedule = (ms) => {
      clearTimeout(timer);
      if (!stopped) timer = setTimeout(tick, ms);
    };

    async function tick() {
      if (stopped || running) return;
      if (document.hidden) return schedule(intervalMs);
      running = true;
      ctrl = new AbortController();
      const guard = setTimeout(() => ctrl.abort(), requestTimeoutMs);
      try {
        await taskRef.current(ctrl.signal);
        failures = 0;
        if (!okFlag && !stopped) { okFlag = true; setOnline(true); }
      } catch {
        if (stopped) return;
        failures += 1;
        if (failures >= 2 && okFlag) { okFlag = false; setOnline(false); }
      } finally {
        clearTimeout(guard);
        running = false;
      }
      if (stopped) return;
      const base = failures ? Math.min(maxBackoffMs, intervalMs * 2 ** failures) : intervalMs;
      schedule(base * (0.9 + Math.random() * 0.2));
    }

    const kick = () => {
      if (stopped || running) return;
      clearTimeout(timer);
      tick();
    };
    kickRef.current = kick;
    const onVisible = () => { if (!document.hidden) kick(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', kick);
    tick();

    return () => {
      stopped = true;
      clearTimeout(timer);
      ctrl?.abort();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', kick);
      kickRef.current = () => {};
    };
  }, [enabled, intervalMs, maxBackoffMs, requestTimeoutMs]);

  const kick = useCallback(() => kickRef.current(), []);
  return { online, kick };
}

const R = 6371000;
export function distanceM(lat1, lon1, lat2, lon2) {
  const p = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * p) / 2) ** 2 + Math.cos(lat1 * p) * Math.cos(lat2 * p) * Math.sin(((lon2 - lon1) * p) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function useDutyGps({ enabled, send, minMoveM = 25, minIntervalMs = 5000, maxIntervalMs = 15000, maxAccuracyM = 250 }) {
  const latest = useRef(null);
  const sendRef = useRef(send);
  sendRef.current = send;
  const [pos, setPos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled) return undefined;
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setError('This browser cannot read your location.');
      return undefined;
    }
    setError('');
    const ctrl = new AbortController();
    let last = { t: 0, lat: null, lon: null };
    let inflight = false;
    let uiTimer = null;

    const maybeSend = () => {
      const f = latest.current;
      if (!f || inflight) return;
      const due = Date.now() - last.t;
      const moved = last.lat === null ? Infinity : distanceM(last.lat, last.lon, f.lat, f.lon);
      if ((moved >= minMoveM && due >= minIntervalMs) || due >= maxIntervalMs) {
        inflight = true;
        Promise.resolve(sendRef.current?.(f, ctrl.signal))
          .then(() => { last = { t: Date.now(), lat: f.lat, lon: f.lon }; })
          .catch(() => {})
          .finally(() => { inflight = false; });
      }
    };

    const id = navigator.geolocation.watchPosition(
      (p) => {
        const c = p.coords;
        if (c.accuracy > maxAccuracyM) return;
        latest.current = { lat: c.latitude, lon: c.longitude, accuracy: Math.round(c.accuracy), heading: c.heading, speed: c.speed, t: p.timestamp };
        if (!uiTimer) uiTimer = setTimeout(() => { uiTimer = null; setPos(latest.current); }, 1000);
        maybeSend();
      },
      (e) => setError(e.code === 1 ? 'Location permission is off. Allow Location (Precise) to receive rides.' : e.code === 2 ? 'GPS signal is weak. Move to open sky.' : 'Waiting for GPS…'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
    const heartbeat = setInterval(maybeSend, 3000);

    return () => {
      navigator.geolocation.clearWatch(id);
      clearInterval(heartbeat);
      clearTimeout(uiTimer);
      ctrl.abort();
    };
  }, [enabled, minMoveM, minIntervalMs, maxIntervalMs, maxAccuracyM]);

  return { pos, error, latest };
}

export function useWakeLock(enabled) {
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request('screen');
        if (cancelled) lock.release().catch(() => {});
      } catch {}
    };
    const onVisible = () => { if (!document.hidden) acquire(); };
    acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  }, [enabled]);
}
