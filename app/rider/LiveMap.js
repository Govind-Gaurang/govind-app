'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

const SCHEME = 'https:' + '//';
const FALLBACK_STYLE_URL = SCHEME + 'tiles.openfreemap.org' + '/styles/liberty';
const STYLE_PATH = (name) => `/tiles/vector/v1/styles/${name}/style.json`;
const OFFLINE_STYLE = { version: 8, sources: {}, layers: [{ id: 'offline-bg', type: 'background', paint: { 'background-color': '#FFFFFF' } }] };
const INDIA = new Array(78.6569, 22.9734);
const VEHICLE_ICON = { bike: '🏍️', auto: '🛺', cab: '🚕' };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const lonOf = (o) => (o ? Number(o.lng ?? o.lon) : NaN);

const THEME = {
  land: '#FFFFFF', landSoft: '#F8FAFC', water: '#DCEBFA', building: '#F1F5F9',
  roadMajor: '#CBD5E1', roadMinor: '#E2E8F0', roadCasing: '#EEF2F6', boundary: '#CBD5E1', rail: '#E2E8F0',
  textMain: '#0F172A', textRoad: '#64748B', textSoft: '#475569', textWater: '#5B7C99', halo: '#FFFFFF'
};
const BOLD_PLACE_FONT = null;

const RX = {
  water: /water|ocean|sea|lake|river|stream|canal/,
  building: /building/,
  rail: /rail|subway|tram|ferry|aerialway/,
  boundary: /boundary|admin_|border/,
  road: /road|street|highway|transport|motorway|trunk|primary|secondary|tertiary|residential|service|track|path|bridge|tunnel|link|ramp/,
  casing: /casing|case|outline|border/,
  major: /motorway|trunk|primary|highway|expressway|major/,
  place: /place|city|town|village|suburb|locality|neighbourhood|neighborhood|admin|state|country|district/,
  poi: /poi|shop|amenity|landmark|transit|bus_stop|busstop|housenumber|house_number/
};

function minimalStyle(style, { showPois = false } = {}) {
  const s = JSON.parse(JSON.stringify(style));
  for (const l of s.layers || []) {
    const tag = `${l.id} ${l['source-layer'] || ''}`.toLowerCase();
    l.paint = l.paint || {};
    l.layout = l.layout || {};
    if (l.type === 'background') {
      l.paint['background-color'] = THEME.land;
    } else if (l.type === 'fill') {
      delete l.paint['fill-pattern'];
      delete l.paint['fill-outline-color'];
      l.paint['fill-color'] = RX.water.test(tag) ? THEME.water : RX.building.test(tag) ? THEME.building : THEME.landSoft;
    } else if (l.type === 'fill-extrusion') {
      l.paint['fill-extrusion-color'] = THEME.building;
    } else if (l.type === 'line') {
      delete l.paint['line-pattern'];
      if (RX.water.test(tag)) l.paint['line-color'] = THEME.water;
      else if (RX.rail.test(tag)) l.paint['line-color'] = THEME.rail;
      else if (RX.boundary.test(tag)) l.paint['line-color'] = THEME.boundary;
      else if (RX.road.test(tag)) l.paint['line-color'] = RX.casing.test(tag) ? THEME.roadCasing : RX.major.test(tag) ? THEME.roadMajor : THEME.roadMinor;
    } else if (l.type === 'symbol') {
      if (!showPois && RX.poi.test(tag)) {
        l.layout.visibility = 'none';
        continue;
      }
      const isPlace = RX.place.test(tag);
      l.paint['text-color'] = isPlace ? THEME.textMain : RX.water.test(tag) ? THEME.textWater : RX.road.test(tag) ? THEME.textRoad : THEME.textSoft;
      l.paint['text-halo-color'] = THEME.halo;
      l.paint['text-halo-width'] = isPlace ? 2 : 1.5;
      l.paint['text-halo-blur'] = 0.4;
      if (isPlace && Array.isArray(BOLD_PLACE_FONT)) l.layout['text-font'] = BOLD_PLACE_FONT;
    }
  }
  return s;
}

async function fetchJson(url, ms = 7000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const res = await fetch(url, { signal: c.signal });
    if (!res.ok) return null;
    const json = await res.json();
    return json && Array.isArray(json.layers) && json.layers.length > 0 ? json : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function normalizeRoute(coords) {
  if (!Array.isArray(coords) || coords.length < 2) return [];
  const out = [];
  for (const p of coords) {
    if (!Array.isArray(p) || p.length < 2) continue;
    const a = Number(p[0]);
    const b = Number(p[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    out.push(a > 40 && b <= 40 ? new Array(a, b) : new Array(b, a));
  }
  return out.length > 1 ? out : [];
}

function kmBetween(lat1, lon1, lat2, lon2) {
  const p = Math.PI / 180;
  const x = Math.sin(((lat2 - lat1) * p) / 2) ** 2 + Math.cos(lat1 * p) * Math.cos(lat2 * p) * Math.sin(((lon2 - lon1) * p) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function glide(marker, to, ms = 900) {
  const from = marker.getLngLat();
  const t0 = performance.now();
  cancelAnimationFrame(marker.__raf);
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    marker.setLngLat(new Array(from.lng + (to[0] - from.lng) * e, from.lat + (to[1] - from.lat) * e));
    if (k < 1) marker.__raf = requestAnimationFrame(step);
  };
  marker.__raf = requestAnimationFrame(step);
}
function pinEl(bg, label) {
  const el = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;pointer-events:none';
  el.innerHTML = `<div style="background:${bg};color:#fff;font:800 11px system-ui,sans-serif;padding:5px 9px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap">${label}</div><div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${bg};margin-top:-1px"></div>`;
  return el;
}

function vehicleEl(vehicle, big) {
  const size = big ? 40 : 30;
  const el = document.createElement('div');
  el.style.cssText = `width:${size}px;height:${size}px;border-radius:999px;background:#fff;border:${big ? 3 : 2}px solid ${big ? '#0F172A' : '#CBD5E1'};box-shadow:0 3px 10px rgba(15,23,42,.3);display:flex;align-items:center;justify-content:center;font-size:${big ? 22 : 16}px;pointer-events:none`;
  el.textContent = VEHICLE_ICON[String(vehicle || '').toLowerCase()] || '🏍️';
  return el;
}

const asLine = (coords) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } });
const asLinks = (lines) => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines } });

export default function LiveMap({
  role = 'rider', styleName = 'default-light-standard', minimal = true, showPois = false,
  pickup, drop, driver, routeCoords, nearby, nearbyDrivers, showNearby = true,
  onMapTap, bottomInset = 0, topInset = 0, hint = ''
}) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const glRef = useRef(null);
  const kindRef = useRef('ola');
  const routeRef = useRef([]);
  const linksRef = useRef([]);
  const markers = useRef({ pickup: null, drop: null, driver: null });
  const nearMarkers = useRef([]);
  const tapRef = useRef(onMapTap);
  const fitKey = useRef('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fetched, setFetched] = useState([]);
  const [routeFailed, setRouteFailed] = useState(false);
  const [polled, setPolled] = useState([]);

  const pLat = Number(pickup?.lat), pLng = lonOf(pickup);
  const dLat = Number(drop?.lat), dLng = lonOf(drop);
  const vLat = Number(driver?.lat), vLng = lonOf(driver);
  const hasP = isNum(pLat) && isNum(pLng);
  const hasD = isNum(dLat) && isNum(dLng);
  const hasV = isNum(vLat) && isNum(vLng);

  const propKey = Array.isArray(routeCoords) && routeCoords.length > 1 ? `${routeCoords.length}:${routeCoords[0]}:${routeCoords[routeCoords.length - 1]}` : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const propRoute = useMemo(() => normalizeRoute(routeCoords), [propKey]);
  const propOk = propRoute.length > 1
    && (!hasP || kmBetween(pLat, pLng, propRoute[0][1], propRoute[0][0]) < 3)
    && (!hasD || kmBetween(dLat, dLng, propRoute[propRoute.length - 1][1], propRoute[propRoute.length - 1][0]) < 3);
  const route = propOk ? propRoute : fetched;
  const routeKey = route.length > 1 ? `${route.length}:${route[0]}:${route[route.length - 1]}` : '';
  routeRef.current = route;

  const links = [];
  if (route.length > 1) {
    if (hasP && kmBetween(pLat, pLng, route[0][1], route[0][0]) > 0.02) links.push(new Array(new Array(pLng, pLat), route[0]));
    if (hasD && kmBetween(dLat, dLng, route[route.length - 1][1], route[route.length - 1][0]) > 0.02) links.push(new Array(route[route.length - 1], new Array(dLng, dLat)));
  } else if (routeFailed && hasP && hasD) {
    links.push(new Array(new Array(pLng, pLat), new Array(dLng, dLat)));
  }
  linksRef.current = links;
  const linksKey = JSON.stringify(links);

  useEffect(() => { tapRef.current = onMapTap; });

  useEffect(() => {
    setFetched([]);
    setRouteFailed(false);
    if (!hasP || !hasD || propOk) return;
    const c = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geo/route?slat=${pLat}&slon=${pLng}&dlat=${dLat}&dlon=${dLonSafe(dLng)}`, { signal: c.signal });
        const d = await res.json().catch(() => ({}));
        const r = res.ok ? normalizeRoute(d.coords) : [];
        if (r.length > 1) setFetched(r);
        else setRouteFailed(true);
      } catch (e) {
        if (e.name !== 'AbortError') setRouteFailed(true);
      }
    }, 600);
    return () => { clearTimeout(t); c.abort(); };
  }, [hasP, hasD, propOk, pLat, pLng, dLat, dLng]);

  const extNearby = nearby !== undefined ? nearby : nearbyDrivers;
  const nearKey = hasP ? `${pLat.toFixed(3)},${pLng.toFixed(3)}` : '';
  useEffect(() => {
    if (extNearby !== undefined || !showNearby || !nearKey || hasV || role === 'captain') {
      setPolled([]);
      return;
    }
    let off = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/ride/drivers?lat=${pLat.toFixed(4)}&lon=${pLng.toFixed(4)}`, { cache: 'no-store' });
        const d = await res.json();
        if (!off) setPolled(Array.isArray(d.drivers) ? d.drivers.slice(0, 15) : []);
      } catch {}
    };
    load();
    const id = setInterval(load, 8000);
    return () => { off = true; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extNearby, showNearby, nearKey, hasV, role]);
  const nearList = hasV ? [] : (extNearby !== undefined ? extNearby : polled) || [];
  useEffect(() => {
    let cancelled = false;
    let map = null;
    let ro = null;
    let watchdog = null;
    let tileErrors = 0;

    function ensureRoute() {
      if (!map || map.getSource('route')) return;
      const before = (map.getStyle().layers || []).find((l) => l.type === 'symbol')?.id;
      map.addSource('route', { type: 'geojson', data: asLine(routeRef.current) });
      map.addSource('route-links', { type: 'geojson', data: asLinks(linksRef.current) });
      map.addLayer({ id: 'route-links', type: 'line', source: 'route-links', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#64748B', 'line-width': 2, 'line-dasharray': new Array(1.5, 2) } }, before);
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': new Array('interpolate', new Array('linear'), new Array('zoom'), 8, 6, 14, 9, 18, 12) } }, before);
      map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0F172A', 'line-width': new Array('interpolate', new Array('linear'), new Array('zoom'), 8, 3, 14, 5, 18, 7) } }, before);
    }

    function downgrade(reason) {
      if (!map || cancelled) return;
      tileErrors = 0;
      if (kindRef.current === 'ola') {
        kindRef.current = 'fallback';
        setNotice('Using backup map');
        map.setStyle(FALLBACK_STYLE_URL, { diff: false });
      } else if (kindRef.current === 'fallback') {
        kindRef.current = 'offline';
        setNotice('Map tiles unavailable. Pins and route still work.');
        map.setStyle(OFFLINE_STYLE, { diff: false });
      }
    }

    (async () => {
      try {
        const mod = await import('maplibre-gl');
        const gl = mod.default || mod;
        if (cancelled || !boxRef.current) return;
        glRef.current = gl;

        let style = null;
        const olaJson = await fetchJson(`${window.location.origin}/api/ola-maps/${role}${STYLE_PATH(styleName)}`);
        if (olaJson) {
          style = minimal ? minimalStyle(olaJson, { showPois }) : olaJson;
          kindRef.current = 'ola';
        } else {
          const backup = await fetchJson(FALLBACK_STYLE_URL);
          style = backup ? (minimal ? minimalStyle(backup, { showPois }) : backup) : FALLBACK_STYLE_URL;
          kindRef.current = 'fallback';
          setNotice('Using backup map');
        }
        if (cancelled || !boxRef.current) return;

        map = new gl.Map({ container: boxRef.current, style, center: INDIA, zoom: 4, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false });
        map.touchZoomRotate.disableRotation();
        map.addControl(new gl.AttributionControl({ compact: true }), 'bottom-right');
        map.on('click', (e) => tapRef.current?.({ lat: e.lngLat.lat, lng: e.lngLat.lng, lon: e.lngLat.lng }));
        map.on('style.load', () => {
          if (cancelled) return;
          ensureRoute();
          mapRef.current = map;
          setReady(true);
          setError('');
          if (/[?&]mapdebug=1/.test(window.location.search)) {
            console.table((map.getStyle().layers || []).map((l) => ({ id: l.id, type: l.type, sourceLayer: l['source-layer'] || '', font: JSON.stringify(l.layout?.['text-font'] || '') })));
          }
        });
        map.on('error', (e) => {
          const status = e?.error?.status;
          if (!map.isStyleLoaded() && !e.tile && !e.sourceId) { downgrade(e?.error?.message || 'style error'); return; }
          if (e.tile || e.sourceId) {
            tileErrors += 1;
            if (tileErrors >= 4 && (status === undefined || status === 401 || status === 403 || status >= 500)) downgrade(`tile errors (${status ?? 'network'})`);
          }
        });
        watchdog = setTimeout(() => {
          if (!cancelled && map && kindRef.current === 'ola' && !map.areTilesLoaded()) downgrade('tiles not loaded in time');
        }, 9000);

        ro = new ResizeObserver(() => map.resize());
        ro.observe(boxRef.current);
      } catch (e) {
        if (!cancelled) setError(`Map could not be started: ${e?.message || 'WebGL may be unavailable on this device'}`);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(watchdog);
      ro?.disconnect();
      Object.values(markers.current).forEach((m) => m?.remove());
      markers.current = { pickup: null, drop: null, driver: null };
      nearMarkers.current.forEach((m) => m.marker.remove());
      nearMarkers.current = [];
      if (map) map.remove();
      mapRef.current = null;
      fitKey.current = '';
    };
  }, [role, styleName, minimal, showPois]);

  useEffect(() => {
    const gl = glRef.current;
    const map = mapRef.current;
    if (!ready || !gl || !map) return;
    const mk = markers.current;
    const sync = (key, has, lat, lng, build) => {
      if (!has) { mk[key]?.remove(); mk[key] = null; return; }
      if (mk[key]) glide(mk[key], new Array(lng, lat));
      else mk[key] = new gl.Marker({ element: build(), anchor: key === 'driver' ? 'center' : 'bottom' }).setLngLat(new Array(lng, lat)).addTo(map);
    };
    sync('pickup', hasP, pLat, pLng, () => pinEl('#16a34a', 'PICKUP'));
    sync('drop', hasD, dLat, dLng, () => pinEl('#dc2626', 'DROP'));
    sync('driver', hasV, vLat, vLng, () => vehicleEl(driver?.vehicle, true));
  }, [ready, hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng, driver?.vehicle]);

  useEffect(() => {
    const gl = glRef.current;
    const map = mapRef.current;
    if (!ready || !gl || !map) return;
    const pool = [...nearMarkers.current];
    const next = [];
    for (const d of nearList) {
      const lat = Number(d.lat);
      const lng = Number(lonOf(d));
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      let best = -1, bestKm = 0.4;
      pool.forEach((m, i) => {
        if (!m) return;
        const k = kmBetween(m.lat, m.lng, lat, lng);
        if (k < bestKm) { bestKm = k; best = i; }
      });
      if (best >= 0) {
        const m = pool[best];
        pool[best] = null;
        glide(m.marker, new Array(lng, lat), 1200);
        next.push({ marker: m.marker, lat, lng });
      } else {
        const marker = new gl.Marker({ element: vehicleEl(d.vehicle || d.vehicle_type, false), anchor: 'center' }).setLngLat(new Array(lng, lat)).addTo(map);
        next.push({ marker, lat, lng });
      }
    }
    pool.forEach((m) => m && m.marker.remove());
    nearMarkers.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, JSON.stringify(nearList.map((d) => new Array(d.vehicle || d.vehicle_type, d.lat, lonOf(d))))]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.getSource('route')?.setData(asLine(routeRef.current));
    map.getSource('route-links')?.setData(asLinks(linksRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeKey, linksKey]);

  const refit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const padding = { top: 88 + topInset, bottom: 40 + bottomInset, left: 40, right: 40 };
    const pts = [...routeRef.current];
    if (hasP) pts.push(new Array(pLng, pLat));
    if (hasD) pts.push(new Array(dLng, dLat));
    if (hasV) pts.push(new Array(vLng, vLat));
    if (pts.length === 0) return;
    if (pts.length === 1) return map.easeTo({ center: pts[0], zoom: 15.5, padding, duration: 500 });
    let w = 180, s = 90, e = -180, n = -90;
    pts.forEach(([x, y]) => { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); });
    map.fitBounds(new Array(new Array(w, s), new Array(e, n)), { padding, maxZoom: 16, duration: 600 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasP, hasD, hasV, pLat, pLng, dLat, dLng, vLat, vLng, routeKey, bottomInset, topInset]);

  useEffect(() => {
    if (!ready) return;
    const key = [hasP ? `${pLat.toFixed(5)},${pLng.toFixed(5)}` : '', hasD ? `${dLat.toFixed(5)},${dLng.toFixed(5)}` : '', routeKey, bottomInset].join('|');
    if (key === fitKey.current) return;
    fitKey.current = key;
    refit();
  }, [ready, hasP, hasD, pLat, pLng, dLat, dLng, routeKey, bottomInset, refit]);

  const chip = { position: 'absolute', zIndex: 5, background: 'rgba(15,23,42,.88)', color: '#f8fafc', fontSize: 12, padding: '6px 12px', borderRadius: 999 };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 330, background: '#FFFFFF' }}>
      <div ref={boxRef} style={{ position: 'absolute', inset: 0 }} />
      {error && <div role="alert" style={{ ...chip, top: 60, left: 10, right: 10, textAlign: 'center', background: '#991B1B' }}>{error}</div>}
      {!error && !ready && <div style={{ ...chip, bottom: 28, left: 10 }}>Loading map…</div>}
      {notice && ready && <div style={{ ...chip, top: 60, left: 10, pointerEvents: 'none' }}>{notice}</div>}
      {ready && routeFailed && hasP && hasD && <div style={{ ...chip, top: 96, left: 10, pointerEvents: 'none' }}>Approximate route</div>}
      {ready && hint && <div style={{ ...chip, bottom: 28 + bottomInset, left: 10, pointerEvents: 'none' }}>{hint}</div>}
      {ready && (hasP || hasD) && (
        <button type="button" onClick={refit} aria-label="Recenter map" style={{ position: 'absolute', zIndex: 5, right: 10, bottom: 40 + bottomInset, width: 42, height: 42, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)', fontSize: 18 }}>◎</button>
      )}
    </div>
  );
}

function dLonSafe(v) { return Number(v); }
