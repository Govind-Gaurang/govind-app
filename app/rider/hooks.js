'use client';

import { useEffect, useState } from 'react';
import { apiJson } from '../../lib/ride/client';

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
      apiJson(`/api/geo/search?app=rider&q=${encodeURIComponent(val)}${near}`, { signal: c.signal }, 10000)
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
