'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

const SCHEME = 'https:' + '//';
const FALLBACK_STYLE = SCHEME + 'tiles.openfreemap.org' + '/styles/liberty';
const OLA_STYLE_PATH = '/tiles/vector/v1/styles/default-light-standard/style.json';
const OFFLINE_STYLE = { version: 8, sources: {}, layers: [{ id: 'offline-bg', type: 'background', paint: { 'background-color': '#EAF1E6' } }] };
const INDIA = new Array(72.1445, 21.7565);
const EMPTY_LINE = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } };
const VEHICLE_ICON = { bike: '🏍️', auto: '🛺', cab: '🚕' };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const lonOf = (o) => (o ? Number(o.lng ?? o.lon) : NaN);

async function loadOlaStyle(role) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 7000);
  try {
    const res = await fetch(`${window.location.origin}/api/ola-maps/${role}${OLA_STYLE_PATH}`, { signal: c.signal });
    if (!res.ok) return null;
    const json = await res.json();
    return json && Array.isArray(json.layers) && json.layers.length > 0 ? json : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function pinEl(bg, label) {
  const el = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;pointer-events:none';
  el.innerHTML = `<div style="background:${bg};color:#fff;font:800 11px system-ui,sans-serif;padding:5px 10px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap">${label}</div><div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${bg};margin-top:-1px"></div>`;
  return el;
}

function carEl(vehicle, small = false) {
  const el = document.createElement('div');
  const sz = small ? 32 : 40;
  el.style.cssText = `width:${sz}px;height:${sz}px;border-radius:999px;background:#fff;border:2.5px solid #0F172A;box-shadow:0 4px 12px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font-size:${small ? 17 : 21}px;pointer-events:none`;
  el.textContent = VEHICLE_ICON[vehicle] || '🏍️';
  return el;
}

export default function LiveMap({ role = 'rider', pickup, drop, driver, nearbyDrivers = [], routeCoords, onMapTap, bottomInset = 0, topInset = 0 }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const glRef = useRef(null);
  const kindRef = useRef('ola');
  const routeRef = useRef([]);
  const markers = useRef({ pickup: null, drop: null, driver: null });
  const fleetRef = useRef([]);
  const tapRef = useRef(onMapTap);
  const fitKey = useRef('');
  const [ready, setReady] = useState(false);

  const pLat = Number(pickup?.lat), pLng = lonOf(pickup);
  const dLat = Number(drop?.lat), dLng = lonOf(drop);
  const vLat = Number(driver?.lat), vLng = lonOf(driver);
  const hasP = isNum(pLat) && isNum(pLng);
  const hasD = isNum(dLat) && isNum(dLng);
  const hasV = isNum(vLat) && isNum(vLng);
  const hasRoute = Array.isArray(routeCoords) && routeCoords.length > 1;
  const fallbackPts = hasP && hasD ? new Array(new Array(pLng, pLat), new Array(dLng, dLat)) : [];
  const lineCoords = hasRoute ? routeCoords.map(([la, ln]) => new Array(ln, la)) : fallbackPts;
  const routeKey = lineCoords.length > 1 ? `${lineCoords.length}:${lineCoords[0]}:${lineCoords[lineCoords.length - 1]}` : '';
  routeRef.current = lineCoords;

  useEffect(() => { tapRef.current = onMapTap; });

  useEffect(() => {
    let cancelled = false;
    let map = null;
    let ro = null;
    let watchdog = null;
    let tileErrors = 0;

    function ensureRoute() {
      if (!map || map.getSource('route')) return;
      map.addSource('route', { type: 'geojson', data: { ...EMPTY_LINE, geometry: { type: 'LineString', coordinates: routeRef.current } } });
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 9 } });
      map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0F172A', 'line-width': 5 } });
    }

    function downgrade() {
      if (!map || cancelled) return;
      tileErrors = 0;
      if (kindRef.current === 'ola') {
        kindRef.current = 'fallback';
        map.setStyle(FALLBACK_STYLE);
      } else if (kindRef.current === 'fallback') {
        kindRef.current = 'offline';
        map.setStyle(OFFLINE_STYLE);
      }
    }

    (async () => {
      try {
        const mod = await import('maplibre-gl');
        const gl = mod.default || mod;
        if (cancelled || !boxRef.current) return;
        glRef.current = gl;

        const ola = await loadOlaStyle(role);
        if (cancelled || !boxRef.current) return;
        const style = ola || FALLBACK_STYLE;
        kindRef.current = ola ? 'ola' : 'fallback';

        map = new gl.Map({ container: boxRef.current, style, center: INDIA, zoom: 15, attributionControl: false, dragRotate: false, pitchWithRotate: false });
        map.addControl(new gl.AttributionControl({ compact: true }), 'bottom-left');
        map.on('click', (e) => tapRef.current?.({ lat: e.lngLat.lat, lng: e.lngLat.lng, lon: e.lngLat.lng }));
        map.on('style.load', () => {
          if (cancelled) return;
          ensureRoute();
          mapRef.current = map;
          setReady(true);
        });
        map.on('error', (e) => {
          const status = e?.error?.status;
          if (!map.isStyleLoaded() && !e.tile && !e.sourceId) { downgrade(); return; }
          if (e.tile || e.sourceId) {
            tileErrors += 1;
            if (tileErrors >= 4 && (status === undefined || status === 401 || status === 403 || status >= 500)) downgrade();
          }
        });
        watchdog = setTimeout(() => {
          if (!cancelled && map && kindRef.current === 'ola' && !map.areTilesLoaded()) downgrade();
        }, 8000);

        ro = new ResizeObserver(() => map.resize());
        ro.observe(boxRef.current);
      } catch {}
    })();

    return () => {
      cancelled = true;
      clearTimeout(watchdog);
      ro?.disconnect();
      Object.values(markers.current).forEach((m) => m?.remove());
      markers.current = { pickup: null, drop: null, driver: null };
      fleetRef.current.forEach((m) => m?.remove());
      fleetRef.current = [];
      if (map) map.remove();
      mapRef.current = null;
      fitKey.current = '';
    };
  }, [role]);

  useEffect(() => {
    const gl = glRef.current;
    const map = mapRef.current;
    if (!ready || !gl || !map) return;
    const mk = markers.current;
    const sync = (key, has, lat, lng, build) => {
      if (!has) { mk[key]?.remove(); mk[key] = null; return; }
      if (mk[key]) mk[key].setLngLat(new Array(lng, lat));
      else mk[key] = new gl.Marker({ element: build(), anchor: key === 'driver' ? 'center' : 'bottom' }).setLngLat(new Array(lng, lat)).addTo(map);
    };
    sync('pickup', hasP, pLat, pLng, () => pinEl('#16a34a', 'PICKUP'));
    sync('drop', hasD, dLat, dLng, () => pinEl('#dc2626', 'DROP'));
    sync('driver', hasV, vLat, vLng, () => carEl(driver?.vehicle));

    fleetRef.current.forEach((m) => m?.remove());
    fleetRef.current = (Array.isArray(nearbyDrivers) ? nearbyDrivers : [])
      .filter((d) => isNum(Number(d.lat)) && isNum(Number(d.lon ?? d.lng)))
      .slice(0, 12)
      .map((d) => new gl.Marker({ element: carEl(d.vehicle_type || d.vehicle, true), anchor: 'center' })
        .setLngLat(new Array(Number(d.lon ?? d.lng), Number(d.lat)))
        .addTo(map));
  }, [ready, hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng, driver?.vehicle, nearbyDrivers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const src = map.getSource('route');
    if (src) src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: routeRef.current } });
  }, [ready, routeKey]);

  const refit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const padding = { top: 88 + topInset, bottom: 44 + bottomInset, left: 40, right: 40 };
    const pts = [...routeRef.current];
    if (hasP) pts.push(new Array(pLng, pLat));
    if (hasD) pts.push(new Array(dLng, dLat));
    if (hasV) pts.push(new Array(vLng, vLat));
    if (pts.length === 0) return;
    if (pts.length === 1) return map.easeTo({ center: pts[0], zoom: 15.5, padding, duration: 400 });
    let w = 180, s = 90, e = -180, n = -90;
    pts.forEach(([x, y]) => { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); });
    map.fitBounds(new Array(new Array(w, s), new Array(e, n)), { padding, maxZoom: 16, duration: 500 });
  }, [hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng, bottomInset, topInset]);

  useEffect(() => {
    if (!ready) return;
    const key = [hasP ? `${pLat.toFixed(5)},${pLng.toFixed(5)}` : '', hasD ? `${dLat.toFixed(5)},${dLng.toFixed(5)}` : '', routeKey].join('|');
    if (key === fitKey.current) return;
    fitKey.current = key;
    refit();
  }, [ready, hasP, hasD, pLat, pLng, dLat, dLng, routeKey, refit]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 330, borderRadius: 18, overflow: 'hidden', border: '1.5px solid #CBD5E1', background: '#EAF1E6' }}>
      <div ref={boxRef} style={{ position: 'absolute', inset: 0 }} />
      {ready && (hasP || hasD) && (
        <button type="button" onClick={refit} aria-label="Recenter map" style={{ position: 'absolute', zIndex: 5, right: 12, bottom: 16 + bottomInset, width: 42, height: 42, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,.25)', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}>◎</button>
      )}
    </div>
  );
}
