'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

const SCHEME = 'https:' + '//';
const DEFAULT_STYLE = SCHEME + 'tiles.openfreemap.org' + '/styles/liberty';

function resolveStyle() {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_MAP_STYLE_URL);
    if (u.pathname.length > 1) return u.toString();
  } catch {}
  return DEFAULT_STYLE;
}

const STYLE_URL = resolveStyle();
const INDIA = new Array(78.6569, 22.9734);
const EMPTY_LINE = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const VEH_ICON = { BIKE: '🏍️', AUTO: '🛺', CAB: '🚕' };

function pinEl(bg, label) {
  const el = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;pointer-events:none';
  el.innerHTML = '<div style="background:' + bg + ';color:#fff;font:800 11px system-ui,sans-serif;padding:5px 9px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap">' + label + '</div><div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ' + bg + ';margin-top:-1px"></div>';
  return el;
}

function fleetEl(vehicle) {
  const el = document.createElement('div');
  el.style.cssText = 'width:32px;height:32px;border-radius:999px;background:#fff;border:2px solid #0F172A;box-shadow:0 3px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:17px;pointer-events:none';
  el.textContent = VEH_ICON[vehicle] || '🏍️';
  return el;
}

export default function LiveMap({ pickup, drop, driver, nearbyDrivers = [], routeCoords, onMapTap, bottomInset = 0, topInset = 0 }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const glRef = useRef(null);
  const markers = useRef({ pickup: null, drop: null, driver: null });
  const fleetMarkers = useRef(new Map());
  const tapRef = useRef(onMapTap);
  const fitKey = useRef('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const pLat = pickup?.lat;
  const pLng = pickup?.lng;
  const dLat = drop?.lat;
  const dLng = drop?.lng;
  const vLat = driver?.lat;
  const vLng = driver?.lng;
  const hasP = isNum(pLat) && isNum(pLng);
  const hasD = isNum(dLat) && isNum(dLng);
  const hasV = isNum(vLat) && isNum(vLng);
  const hasRoute = Array.isArray(routeCoords) && routeCoords.length > 1;
  const routeKey = hasRoute ? routeCoords.length + ':' + routeCoords.at(0) + ':' + routeCoords.at(-1) : '';

  useEffect(() => {
    tapRef.current = onMapTap;
  });

  useEffect(() => {
    let cancelled = false;
    let map = null;
    let ro = null;
    let loaded = false;
    (async () => {
      try {
        const mod = await import('maplibre-gl');
        const gl = mod.default || mod;
        if (cancelled || !boxRef.current) return;
        glRef.current = gl;
        map = new gl.Map({ container: boxRef.current, style: STYLE_URL, center: INDIA, zoom: 4, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false });
        map.touchZoomRotate.disableRotation();
        map.addControl(new gl.AttributionControl({ compact: true }), 'bottom-right');
        map.on('click', (e) => tapRef.current?.({ lat: e.lngLat.lat, lng: e.lngLat.lng }));
        map.on('load', () => {
          if (cancelled) return;
          loaded = true;
          map.addSource('route', { type: 'geojson', data: EMPTY_LINE });
          map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 9 } });
          map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#2563eb', 'line-width': 5 } });
          mapRef.current = map;
          setReady(true);
        });
        map.on('error', (e) => {
          if (!loaded && !cancelled) setError('Map could not be loaded: ' + (e?.error?.message || 'style unreachable'));
        });
        ro = new ResizeObserver(() => map.resize());
        ro.observe(boxRef.current);
      } catch (e) {
        if (!cancelled) setError('Map could not be started: ' + (e?.message || 'WebGL unavailable'));
      }
    })();
    return () => {
      cancelled = true;
      ro?.disconnect();
      Object.values(markers.current).forEach((m) => m?.remove());
      markers.current = { pickup: null, drop: null, driver: null };
      fleetMarkers.current.forEach((m) => m?.remove());
      fleetMarkers.current.clear();
      if (map) map.remove();
      mapRef.current = null;
      fitKey.current = '';
    };
  }, []);
  useEffect(() => {
    const gl = glRef.current;
    const map = mapRef.current;
    if (!ready || !gl || !map) return;
    const mk = markers.current;
    const sync = (key, has, lat, lng, bg, label) => {
      if (!has) {
        mk[key]?.remove();
        mk[key] = null;
        return;
      }
      const pos = new Array(lng, lat);
      if (mk[key]) mk[key].setLngLat(pos);
      else mk[key] = new gl.Marker({ element: pinEl(bg, label), anchor: 'bottom' }).setLngLat(pos).addTo(map);
    };
    sync('pickup', hasP, pLat, pLng, '#16a34a', 'PICKUP');
    sync('drop', hasD, dLat, dLng, '#dc2626', 'DROP');
    sync('driver', hasV, vLat, vLng, '#2563eb', 'DRIVER');
  }, [ready, hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng]);

  useEffect(() => {
    const gl = glRef.current;
    const map = mapRef.current;
    if (!ready || !gl || !map) return;
    const fm = fleetMarkers.current;
    const activeIds = new Set();
    for (const d of nearbyDrivers || []) {
      if (!d?.id || !isNum(d.lat) || !isNum(d.lon)) continue;
      activeIds.add(d.id);
      const pos = new Array(d.lon, d.lat);
      if (fm.has(d.id)) fm.get(d.id).setLngLat(pos);
      else fm.set(d.id, new gl.Marker({ element: fleetEl(d.vehicle), anchor: 'center' }).setLngLat(pos).addTo(map));
    }
    for (const [id, m] of fm.entries()) {
      if (!activeIds.has(id)) { m.remove(); fm.delete(id); }
    }
  }, [ready, nearbyDrivers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const src = map.getSource('route');
    if (!src) return;
    const coordinates = hasRoute ? routeCoords.map(([la, ln]) => new Array(ln, la)) : [];
    src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeKey]);

  const refit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const padding = { top: 70 + topInset, bottom: 40 + bottomInset, left: 40, right: 40 };
    const pts = hasRoute ? routeCoords.map(([la, ln]) => new Array(ln, la)) : [];
    if (hasP) pts.push(new Array(pLng, pLat));
    if (hasD) pts.push(new Array(dLng, dLat));
    if (hasV) pts.push(new Array(vLng, vLat));
    if (pts.length === 0) return;
    if (pts.length === 1) return map.easeTo({ center: pts.at(0), zoom: 15.5, padding, duration: 500 });
    let w = 180, s = 90, e = -180, n = -90;
    pts.forEach(([x, y]) => { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); });
    map.fitBounds(new Array(new Array(w, s), new Array(e, n)), { padding, maxZoom: 16, duration: 600 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng, routeKey, bottomInset, topInset]);

  useEffect(() => {
    if (!ready) return;
    const key = [hasP ? pLat.toFixed(5) + ',' + pLng.toFixed(5) : '', hasD ? dLat.toFixed(5) + ',' + dLng.toFixed(5) : '', routeKey, bottomInset].join('|');
    if (key === fitKey.current) return;
    fitKey.current = key;
    refit();
  }, [ready, hasP, hasD, pLat, pLng, dLat, dLng, routeKey, bottomInset, refit]);

  const chip = { position: 'absolute', zIndex: 5, background: 'rgba(15,23,42,.88)', color: '#f8fafc', fontSize: 12, padding: '6px 12px', borderRadius: 999 };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#e8eef5' }}>
      <div ref={boxRef} style={{ position: 'absolute', inset: 0 }} />
      {error && <div role="alert" style={{ ...chip, top: 60, left: 10, right: 10, textAlign: 'center', background: '#991B1B' }}>{error}</div>}
      {!error && !ready && <div style={{ ...chip, bottom: 28, left: 10 }}>Loading map…</div>}
      {ready && (hasP || hasD) && (
        <button type="button" onClick={refit} aria-label="Recenter map" style={{ position: 'absolute', zIndex: 5, right: 10, bottom: 40 + bottomInset, width: 42, height: 42, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)', fontSize: 18 }}>◎</button>
      )}
    </div>
  );
}
