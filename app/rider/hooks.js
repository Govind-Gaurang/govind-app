'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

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

export function useNearby(pickup, active = true) {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    if (!active) {
      setDrivers([]);
      return;
    }
    const lat = Number(pickup?.lat);
    const lon = Number(pickup?.lon ?? pickup?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

    let off = false;
    const load = () => {
      fetch(`/api/rides/nearby?lat=${lat}&lon=${lon}`, { cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => {
          if (!off) setDrivers(Array.isArray(d?.drivers) ? d.drivers : []);
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 8000);
    return () => {
      off = true;
      clearInterval(id);
    };
  }, [pickup?.lat, pickup?.lon, pickup?.lng, active]);

  return drivers;
}

export function useSavedPlaces() {
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('govind_saved_places') || '[]');
      if (Array.isArray(raw)) setSaved(raw);
    } catch {}
  }, []);

  const toggle = useCallback((place) => {
    setSaved((prev) => {
      const key = place?.label || place?.name;
      const exists = prev.some((x) => (x.label || x.name) === key);
      const next = exists ? prev.filter((x) => (x.label || x.name) !== key) : [place, ...prev].slice(0, 8);
      try { localStorage.setItem('govind_saved_places', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return { saved, toggle };
}

export function useVoice(onText) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const supported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const toggle = useCallback(() => {
    if (!supported) return;
    if (listening) {
      try { recRef.current?.stop(); } catch {}
      setListening(false);
      return;
    }
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.onresult = (e) => {
        const txt = e?.results?.[0]?.[0]?.transcript || '';
        if (txt && onText) onText(txt);
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  }, [listening, onText, supported]);

  return { listening, supported, toggle };
}
