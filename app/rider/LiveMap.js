'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL || 'https://{s}about:sanitized{z}/{x}/{y}{r}.png';
const TILE_ATTR = process.env.NEXT_PUBLIC_TILE_ATTRIBUTION || '&copy; OpenStreetMap &copy; CARTO';
const BHAVNAGAR_CENTER = new Array(21.7645, 72.1519);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

function pinIcon(L, bg, label) {
  return L.divIcon({
    className: 'rg-pin',
    iconSize: null,
    html: '<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><div style="background:' + bg + ';color:#fff;font:800 11px system-ui,sans-serif;padding:5px 9px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap">' + label + '</div><div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ' + bg + ';margin-top:-1px"></div></div>'
  });
}

export default function LiveMap({ pickup, drop, routeCoords, onMapTap, hint = 'Tap the map to set your drop point' }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const LRef = useRef(null);
  const layers = useRef({ pickup: null, drop: null, route: null });
  const tapRef = useRef(onMapTap);
  const fitKey = useRef('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const pLat = pickup?.lat;
  const pLng = pickup?.lng;
  const dLat = drop?.lat;
  const dLng = drop?.lng;
  const hasP = isNum(pLat) && isNum(pLng);
  const hasD = isNum(dLat) && isNum(dLng);
  const hasRoute = Array.isArray(routeCoords) && routeCoords.length > 1;
  const routeKey = hasRoute ? routeCoords.length + ':' + routeCoords.at(0) + ':' + routeCoords.at(-1) : '';

  useEffect(() => {
    tapRef.current = onMapTap;
  });

  useEffect(() => {
    let cancelled = false;
    let map = null;
    let ro = null;
    let t1 = null;
    (async () => {
      try {
        const mod = await import('leaflet');
        const L = mod.default || mod;
        if (cancelled || !boxRef.current) return;
        LRef.current = L;
        map = L.map(boxRef.current, { zoomControl: false, preferCanvas: true }).setView(BHAVNAGAR_CENTER, 14);
        map.attributionControl.setPrefix(false);
        L.tileLayer(TILE_URL, { subdomains: 'abcd', maxZoom: 19, attribution: TILE_ATTR }).addTo(map);
        map.on('click', (e) => tapRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
        mapRef.current = map;
        ro = new ResizeObserver(() => map.invalidateSize());
        ro.observe(boxRef.current);
        t1 = setTimeout(() => map.invalidateSize(), 350);
        setReady(true);
      } catch {
        if (!cancelled) setError('Map could not be loaded. Check your connection.');
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(t1);
      ro?.disconnect();
      if (map) map.remove();
      mapRef.current = null;
      layers.current = { pickup: null, drop: null, route: null };
      fitKey.current = '';
    };
  }, []);

  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!ready || !L || !map) return;
    const ly = layers.current;
    const sync = (key, has, lat, lng, bg, label) => {
      if (!has) {
        if (ly[key]) { map.removeLayer(ly[key]); ly[key] = null; }
        return;
      }
      const pos = new Array(lat, lng);
      if (ly[key]) ly[key].setLatLng(pos);
      else ly[key] = L.marker(pos, { icon: pinIcon(L, bg, label), interactive: false, keyboard: false }).addTo(map);
    };
    sync('pickup', hasP, pLat, pLng, '#16a34a', 'PICKUP');
    sync('drop', hasD, dLat, dLng, '#dc2626', 'DROP');
  }, [ready, hasP, hasD, pLat, pLng, dLat, dLng]);

  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!ready || !L || !map) return;
    const ly = layers.current;
    if (ly.route) { map.removeLayer(ly.route); ly.route = null; }
    if (hasRoute) ly.route = L.polyline(routeCoords, { color: '#2563eb', weight: 5, opacity: 0.9, interactive: false }).addTo(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeKey]);

  const refit = useCallback(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    const opts = { padding: new Array(40, 40), maxZoom: 16 };
    const rb = layers.current.route?.getBounds();
    if (rb && rb.isValid()) map.fitBounds(rb, opts);
    else if (hasP && hasD) map.fitBounds(L.latLngBounds(new Array(new Array(pLat, pLng), new Array(dLat, dLng))), opts);
    else if (hasP) map.setView(new Array(pLat, pLng), 15);
    else if (hasD) map.setView(new Array(dLat, dLng), 15);
  }, [hasP, hasD, pLat, pLng, dLat, dLng]);

  useEffect(() => {
    if (!ready) return;
    const key = [hasP ? pLat.toFixed(5) + ',' + pLng.toFixed(5) : '', hasD ? dLat.toFixed(5) + ',' + dLng.toFixed(5) : '', routeKey].join('|');
    if (key === fitKey.current) return;
    fitKey.current = key;
    refit();
  }, [ready, hasP, hasD, pLat, pLng, dLat, dLng, routeKey, refit]);

  const chip = { position: 'absolute', zIndex: 1000, background: 'rgba(15,23,42,.88)', color: '#f8fafc', fontSize: 12, padding: '6px 12px', borderRadius: 999 };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#e2e8f0' }}>
      <div ref={boxRef} style={{ width: '100%', height: '100%' }} />
      {error && <div role="alert" style={{ ...chip, top: 10, left: 10, right: 10, textAlign: 'center', background: '#991B1B' }}>{error}</div>}
      {!error && !ready && <div style={{ ...chip, top: 10, left: 10 }}>Loading map…</div>}
      {ready && !drop && <div style={{ ...chip, bottom: 28, left: 10, pointerEvents: 'none' }}>{hint}</div>}
      {ready && (hasP || hasD) && (
        <button type="button" onClick={refit} aria-label="Recenter map" style={{ position: 'absolute', zIndex: 1000, top: 10, right: 10, width: 40, height: 40, borderRadius: 999, border: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)', fontSize: 18 }}>◎</button>
      )}
    </div>
  );
}
