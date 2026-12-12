'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

const TILE_URL = 'https:' + 'https://cartocdn.com{z}/{x}/{y}.png';

export default function LiveMap({ pickup, drop, driver }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef([]);

  const pLat = Number(pickup?.lat) || 21.7565;
  const pLon = Number(pickup?.lon) || 72.1445;

  useEffect(() => {
    let cancelled = false;
    if (!boxRef.current || mapRef.current) return;

    import('leaflet').then((mod) => {
      if (cancelled || !boxRef.current || mapRef.current) return;
      const L = mod.default || mod;
      const map = L.map(boxRef.current, { zoomControl: true, attributionControl: false }).setView(new Array(pLat, pLon), 15);
      L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(map);
      mapRef.current = { map, L };
      setTimeout(() => { try { map.invalidateSize(); } catch {} }, 250);
      setTimeout(() => { try { map.invalidateSize(); } catch {} }, 900);
    }).catch(() => {});

    return () => {
      cancelled = true;
      if (mapRef.current?.map) {
        try { mapRef.current.map.remove(); } catch {}
        mapRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const inst = mapRef.current;
    if (!inst) return;
    const { map, L } = inst;

    layersRef.current.forEach((ly) => { try { map.removeLayer(ly); } catch {} });
    layersRef.current = [];

    const pts = [];
    const pin = (lat, lon, emoji, bg) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:32px;height:32px;border-radius:99px;background:${bg};color:#fff;display:grid;place-items:center;font-size:16px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3)">${emoji}</div>`,
        iconSize: new Array(32, 32),
        iconAnchor: new Array(16, 16)
      });
      const m = L.marker(new Array(lat, lon), { icon }).addTo(map);
      layersRef.current.push(m);
      pts.push(new Array(lat, lon));
    };

    if (Number.isFinite(Number(pickup?.lat)) && Number.isFinite(Number(pickup?.lon))) {
      pin(Number(pickup.lat), Number(pickup.lon), '📍', '#16A34A');
    }
    if (Number.isFinite(Number(drop?.lat)) && Number.isFinite(Number(drop?.lon))) {
      pin(Number(drop.lat), Number(drop.lon), '🏁', '#DC2626');
    }
    if (Number.isFinite(Number(driver?.lat)) && Number.isFinite(Number(driver?.lon))) {
      pin(Number(driver.lat), Number(driver.lon), '🏍️', '#0F172A');
    }

    if (pts.length >= 2) {
      const line = L.polyline(pts, { color: '#2563EB', weight: 4 }).addTo(map);
      layersRef.current.push(line);
      try { map.fitBounds(L.latLngBounds(pts), { padding: new Array(30, 30), maxZoom: 16 }); } catch {}
    } else if (pts.length === 1) {
      try { map.setView(pts[0], 15); } catch {}
    }
    try { map.invalidateSize(); } catch {}
  }, [pickup?.lat, pickup?.lon, drop?.lat, drop?.lon, driver?.lat, driver?.lon]);

  return (
    <div style={{ width: '100%', height: 240, borderRadius: 16, overflow: 'hidden', border: '1.5px solid #CBD5E1', background: '#E2E8F0', position: 'relative', zIndex: 1 }}>
      <div ref={boxRef} style={{ width: '100%', height: '100%' }} />
      <span style={{ position: 'absolute', bottom: 4, right: 6, zIndex: 5, background: 'rgba(255,255,255,0.85)', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700, color: '#334155' }}>Ola Maps • © OpenStreetMap</span>
    </div>
  );
}
