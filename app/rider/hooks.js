'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiJson } from './geo';

export const PICKUP_MSG = {
  locating: 'Detecting your location…',
  denied: 'Sardar Nagar, Bhavnagar (Tap GPS to update)',
  error: 'Sardar Nagar, Bhavnagar (Tap GPS to update)',
  unsupported: 'Sardar Nagar, Bhavnagar'
};

const FALLBACK_COORDS = { lat: 21.7565, lon: 72.1445 };

export function usePickup() {
  const [pickup, setPickup] = useState({ lat: FALLBACK_COORDS.lat, lon: FALLBACK_COORDS.lon, text: '', state: 'locating' });

  const reverse = useCallback(async (lat, lon) => {
    try {
      const d = await apiJson(`/api/geo/reverse?lat=${lat}&lon=${lon}`, {}, 8000);
      return d.name || `Pinned location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
    } catch {
      return `Pinned location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
    }
  }, []);

  const setManual = useCallback(async (lat, lon) => {
    setPickup({ lat, lon, text: 'Finding address…', state: 'ok' });
    const text = await reverse(lat, lon);
    setPickup((p) => (p.lat === lat ? { ...p, text } : p));
  }, [reverse]);

  const locate = useCallback(() => {
    setPickup((p) => ({ ...p, state: 'locating' }));
    if (!navigator.geolocation) {
      return setPickup({ lat: FALLBACK_COORDS.lat, lon: FALLBACK_COORDS.lon, text: PICKUP_MSG.unsupported, state: 'ok' });
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setManual(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        const msg = err.code === 1 ? PICKUP_MSG.denied : PICKUP_MSG.error;
        setPickup({ lat: FALLBACK_COORDS.lat, lon: FALLBACK_COORDS.lon, text: msg, state: 'ok' });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }, [setManual]);

  useEffect(() => {
    locate();
  }, [locate]);

  return { pickup, locate, setManual, reverse };
}

export function usePlaceSearch(lat, lon) {
  const [text, setTextState] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef(null);
  const ctrl = useRef(null);
  const loc = useRef({ lat, lon });

  useEffect(() => {
    loc.current = { lat, lon };
  });

  const setText = useCallback((val) => {
    setTextState(val);
    setError('');
    clearTimeout(timer.current);
    ctrl.current?.abort();
    if (val.trim().length < 2) {
      setSuggestions([]);
      setBusy(false);
      return;
    }
    setBusy(true);
    timer.current = setTimeout(async () => {
      const c = new AbortController();
      ctrl.current = c;
      const { lat: la, lon: lo } = loc.current;
      const near = Number.isFinite(la) && Number.isFinite(lo) ? `&lat=${la.toFixed(4)}&lon=${lo.toFixed(4)}` : '';
      try {
        const d = await apiJson(`/api/geo/search?app=rider&q=${encodeURIComponent(val.trim())}${near}`, { signal: c.signal }, 10000);
        const list = Array.isArray(d.results) ? d.results : Array.isArray(d.items) ? d.items : [];
        setSuggestions(list.slice(0, 8));
        setBusy(false);
      } catch (e) {
        if (!e.aborted) {
          setSuggestions([]);
          setError(e.message || 'Search failed.');
          setBusy(false);
        }
      }
    }, 350);
  }, []);

  const reset = useCallback((val = '') => {
    clearTimeout(timer.current);
    ctrl.current?.abort();
    setTextState(val);
    setSuggestions([]);
    setBusy(false);
    setError('');
  }, []);

  return { text, setText, suggestions, busy, error, reset };
}

export function useNearby(lat, lon) {
  const [state, setState] = useState({ places: [], loading: false, error: '' });
  const ok = Number.isFinite(lat) && Number.isFinite(lon);
  const key = ok ? `${lat.toFixed(2)},${lon.toFixed(2)}` : '';

  useEffect(() => {
    if (!key) return setState({ places: [], loading: false, error: '' });
    const c = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    apiJson(`/api/geo/nearby?lat=${lat}&lon=${lon}`, { signal: c.signal }, 20000)
      .then((d) => setState({ places: Array.isArray(d.places) ? d.places : [], loading: false, error: '' }))
      .catch((e) => {
        if (!e.aborted) setState({ places: [], loading: false, error: e.message });
      });
    return () => c.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

export function useVoice(onText) {
  const [voiceOk, setOk] = useState(false);
  const [voiceMsg, setMsg] = useState('');
  const cb = useRef(onText);

  useEffect(() => {
    cb.current = onText;
  });
  useEffect(() => {
    setOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  const startVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = navigator.language || 'en-IN';
    rec.onstart = () => setMsg('Listening…');
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript;
      if (t) cb.current?.(t);
    };
    rec.onerror = (e) => setMsg(e.error === 'not-allowed' ? 'Microphone permission denied.' : 'Voice search failed. Please type.');
    rec.onend = () => setMsg((m) => (m === 'Listening…' ? '' : m));
    try {
      rec.start();
    } catch {}
  }, []);

  return { voiceOk, voiceMsg, startVoice };
}
