'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiJson } from './geo';
import { locateAndResolve, explainGeoError, loadLastKnown } from '../../lib/geo/locate';
import { useVoiceSearch } from '../../components/VoiceMic';

export const PICKUP_MSG = {
  locating: 'Locking exact GPS (10–15m)…',
  denied: 'Location permission is off. Tap GPS or type your village/city.',
  error: 'Could not read GPS. Tap GPS or type your village/city.',
  unsupported: 'GPS not supported. Type your village/city.'
};

export function usePickup() {
  const [pickup, setPickup] = useState({ lat: null, lon: null, text: '', state: 'locating', pos: null, address: null });

  const reverse = useCallback(async (lat, lon) => {
    try {
      const d = await apiJson(`/api/geo/reverse?lat=${lat}&lon=${lon}`, {}, 9000);
      return d;
    } catch {
      return { formatted: `Pinned location (${lat.toFixed(4)}, ${lon.toFixed(4)})` };
    }
  }, []);

  const setManual = useCallback(async (lat, lon, customText = '') => {
    if (customText) {
      setPickup((p) => ({ ...p, lat, lon, text: customText, state: 'ok' }));
      return;
    }
    setPickup((p) => ({ ...p, lat, lon, text: 'Finding exact street & society…', state: 'ok' }));
    const d = await reverse(lat, lon);
    const label = d.formatted || d.name || `Pinned location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
    setPickup((p) => (p.lat === lat ? { ...p, text: label, address: d } : p));
  }, [reverse]);

  const locate = useCallback(() => {
    const ctrl = new AbortController();
    const last = loadLastKnown();
    if (last?.pos) {
      setPickup({ lat: last.pos.lat, lon: last.pos.lon, text: last.address?.formatted || 'Refining exact GPS…', state: 'ok', pos: last.pos, address: last.address || null });
    } else {
      setPickup((p) => ({ ...p, state: 'locating' }));
    }

    locateAndResolve({
      signal: ctrl.signal,
      onFix: (pos) => {
        setPickup((p) => ({ ...p, lat: pos.lat, lon: pos.lon, pos, text: p.text || `GPS locked (±${pos.accuracy}m)…`, state: 'ok' }));
      }
    })
      .then(({ pos, address, addressError }) => {
        const savedHouse = typeof window !== 'undefined' ? (localStorage.getItem('govind_saved_house') || '') : '';
        const baseLabel = address?.formatted || address?.name || addressError || `GPS (${pos.lat.toFixed(4)}, ${pos.lon.toFixed(4)})`;
        const label = savedHouse && !baseLabel.toLowerCase().startsWith(savedHouse.toLowerCase()) ? `${savedHouse}, ${baseLabel}` : baseLabel;
        setPickup({ lat: pos.lat, lon: pos.lon, text: label, state: 'ok', pos, address });
      })
      .catch((err) => {
        if (last?.pos) {
          setPickup({ lat: last.pos.lat, lon: last.pos.lon, text: last.address?.formatted || explainGeoError(err), state: 'ok', pos: last.pos, address: last.address || null });
        } else {
          setPickup({ lat: null, lon: null, text: explainGeoError(err), state: 'ok', pos: null, address: null });
        }
      });
    return () => ctrl.abort();
  }, []);

  useEffect(() => locate(), [locate]);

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

  useEffect(() => { loc.current = { lat, lon }; });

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
      const near = Number.isFinite(la) && Number.isFinite(lo) ? `&lat=${la.toFixed(5)}&lon=${lo.toFixed(5)}` : '';
      try {
        const d = await apiJson(`/api/geo/search?app=rider&q=${encodeURIComponent(val.trim())}${near}`, { signal: c.signal }, 8000);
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
    }, 180);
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
      .catch((e) => { if (!e.aborted) setState({ places: [], loading: false, error: e.message }); });
    return () => c.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

export function useVoice(onText) {
  const [lang, setLang] = useState('gu-IN');
  const { supported, state, error, start } = useVoiceSearch({ lang, onResult: onText });
  const voiceMsg = state === 'listening' ? 'Listening… Speak village, area or city' : state === 'error' ? error : '';
  return { voiceOk: supported, voiceMsg, startVoice: start, lang, setLang, listening: state === 'listening' };
}
