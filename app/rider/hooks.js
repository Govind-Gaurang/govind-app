'use client';

import { useCallback, useEffect, useState } from 'react';

const DEFAULT_PICKUP = {
  lat: 21.7565,
  lon: 72.1445,
  lng: 72.1445,
  label: 'Sardar Nagar, Bhavnagar (Tap GPS to update)'
};

export function useCustomer() {
  const [id, setId] = useState('');
  useEffect(() => {
    try {
      let cur = localStorage.getItem('govind_rider_id') || '';
      if (!cur) {
        cur = 'r_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
        localStorage.setItem('govind_rider_id', cur);
      }
      setId(cur);
    } catch {}
  }, []);
  return id;
}

export function usePickup() {
  const [pickup, setPickup] = useState(DEFAULT_PICKUP);

  const locate = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let label = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        try {
          const r = await fetch(`/api/geo/reverse?lat=${lat}&lon=${lon}`, { cache: 'no-store' });
          const d = await r.json();
          if (d?.label) label = d.label;
        } catch {}
        setPickup({ lat, lon, lng: lon, label });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  return { pickup, setPickup, locate };
}

export function usePlaceSearch(q, bias) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const val = String(q || '').trim();
    if (val.length < 2) {
      setItems([]);
      setBusy(false);
      return;
    }

    const c = new AbortController();
    setBusy(true);
    const timer = setTimeout(() => {
      const lat = Number(bias?.lat);
      const lon = Number(bias?.lon ?? bias?.lng);
      const near = Number.isFinite(lat) && Number.isFinite(lon) ? `&lat=${lat}&lon=${lon}` : '';
      fetch(`/api/geo/search?app=rider&q=${encodeURIComponent(val)}${near}`, { signal: c.signal, cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => {
          const list = Array.isArray(d?.items) ? d.items : Array.isArray(d?.results) ? d.results : [];
          setItems(list.map((x) => ({
            ...x,
            label: x.label || [x.name, x.area].filter(Boolean).join(', ')
          })));
        })
        .catch(() => {})
        .finally(() => setBusy(false));
    }, 320);

    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [q, bias?.lat, bias?.lon, bias?.lng]);

  return { items, busy };
}
