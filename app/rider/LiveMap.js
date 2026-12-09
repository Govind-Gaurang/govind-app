'use client';

import { useEffect, useRef } from 'react';

export default function LiveMap({ pickup, drop, routeCoords = [], onMapTap }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef({ pickup: null, drop: null, route: null });

  useEffect(() => {
    let cancelled = false;

    const ensureLeaflet = () =>
      new Promise((resolve) => {
        if (window.L) return resolve(window.L);
        if (!document.getElementById('leaflet-css')) {
          const link = document.createElement('link');
          link.id = 'leaflet-css';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com';
          document.head.appendChild(link);
        }
        const existing = document.getElementById('leaflet-js');
        if (existing) {
          existing.addEventListener('load', () => resolve(window.L));
          return;
        }
        const script = document.createElement('script');
        script.id = 'leaflet-js';
        script.src = 'https://unpkg.com';
        script.onload = () => resolve(window.L);
        document.body.appendChild(script);
      });

    (async () => {
      const L = await ensureLeaflet();
      if (cancelled || !boxRef.current || mapRef.current) return;

      const map = L.map(boxRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([pickup.lat, pickup.lng], 15);

      L.tileLayer('https://{s}about:sanitized{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(map);

      map.on('click', (e) => {
        onMapTap?.({ lat: e.latlng.lat, lng: e.latlng.lng });
      });

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const L = typeof window !== 'undefined' ? window.L : null;
    const map = mapRef.current;
    if (!L || !map) return;

    const layers = layerRef.current;
    if (layers.pickup) map.removeLayer(layers.pickup);
    if (layers.drop) map.removeLayer(layers.drop);
    if (layers.route) map.removeLayer(layers.route);

    const pinIcon = (bg, text) =>
      L.divIcon({
        className: '',
        html: `<div style="background:${bg};color:#fff;font-weight:800;font-size:10px;padding:4px 8px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap;">${text}</div>`,
        iconSize:,
        iconAnchor: [36, 13]
      });

    if (pickup) {
      layers.pickup = L.marker([pickup.lat, pickup.lng], { icon: pinIcon('#16a34a', '● PICKUP') }).addTo(map);
    }
    if (drop) {
      layers.drop = L.marker([drop.lat, drop.lng], { icon: pinIcon('#dc2626', '■ DROP') }).addTo(map);
    }
    if (routeCoords.length > 1) {
      layers.route = L.polyline(routeCoords, { color: '#2563eb', weight: 5, opacity: 0.9 }).addTo(map);
      map.fitBounds(layers.route.getBounds(), { padding: [50, 50] });
    } else if (pickup && drop) {
      const bounds = L.latLngBounds([[pickup.lat, pickup.lng], [drop.lat, drop.lng]]);
      map.fitBounds(bounds, { padding: [60, 60] });
    } else if (pickup) {
      map.setView([pickup.lat, pickup.lng], 15);
    }
  }, [pickup, drop, routeCoords]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#e2e8f0' }}>
      <div ref={boxRef} style={{ width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', bottom: 10, left: 10, zIndex: 500, background: 'rgba(15,23,42,.85)', color: '#f8fafc', fontSize: 10.5, padding: '4px 10px', borderRadius: 999 }}>
        Tap anywhere on map to set Drop point
      </div>
    </div>
  );
}
