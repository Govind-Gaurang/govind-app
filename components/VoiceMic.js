'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MicIcon } from './icons';

export const VOICE_LANGS = [
  { code: 'en-IN', label: 'EN' },
  { code: 'gu-IN', label: 'ગુ' },
  { code: 'hi-IN', label: 'हि' }
];

const MESSAGES = {
  'not-allowed': 'Microphone is blocked. Tap the lock icon in the address bar, allow Microphone, then try again.',
  'service-not-allowed': 'Voice search is not available here. Open govind.shop in Chrome.',
  'no-speech': 'Did not hear anything. Tap mic and speak.',
  'audio-capture': 'No microphone found on this device.',
  network: 'Voice search needs internet.',
  'language-not-supported': 'Language not supported on this phone.',
  unsupported: 'Voice search works in Chrome browser.',
  insecure: 'Voice search needs a secure https connection.'
};

export function useVoiceSearch({ lang = 'en-IN', onResult, onInterim } = {}) {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const cbRef = useRef({ onResult, onInterim });
  cbRef.current = { onResult, onInterim };

  const Ctor = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const supported = !!Ctor;

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    try { recRef.current?.stop(); } catch {}
  }, []);

  const start = useCallback(async () => {
    if (recRef.current) return stop();
    if (!Ctor) { setError(MESSAGES.unsupported); return setState('error'); }
    if (!window.isSecureContext) { setError(MESSAGES.insecure); return setState('error'); }
    try {
      const p = await navigator.permissions?.query({ name: 'microphone' });
      if (p && p.state === 'denied') { setError(MESSAGES['not-allowed']); return setState('error'); }
    } catch {}
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let failed = false;
    rec.onstart = () => { setError(''); setState('listening'); };
    rec.onresult = (e) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      if (interim) cbRef.current.onInterim?.(interim.trim());
      if (final.trim()) cbRef.current.onResult?.(final.trim());
    };
    rec.onerror = (e) => {
      if (e.error === 'aborted') return;
      failed = true;
      setError(MESSAGES[e.error] || 'Voice search failed. Try again.');
      setState('error');
    };
    rec.onend = () => {
      clearTimeout(timerRef.current);
      recRef.current = null;
      if (!failed) setState('idle');
    };
    recRef.current = rec;
    try {
      rec.start();
      timerRef.current = setTimeout(() => stop(), 12000);
    } catch {
      recRef.current = null;
      setError('Could not start voice search.');
      setState('error');
    }
  }, [Ctor, lang, stop]);

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    try { recRef.current?.abort(); } catch {}
    recRef.current = null;
  }, []);

  return { supported, state, error, start, stop, clearError: () => { setError(''); setState('idle'); } };
}

export function VoiceMic({ lang = 'en-IN', onText, onInterim, size = 36 }) {
  const { supported, state, error, start } = useVoiceSearch({ lang, onResult: onText, onInterim });
  if (!supported) return null;
  const listening = state === 'listening';
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <style>{'@keyframes gv-pulse{0%{box-shadow:0 0 0 0 rgba(234,67,53,.35)}100%{box-shadow:0 0 0 12px rgba(234,67,53,0)}}'}</style>
      <button
        type="button"
        onClick={start}
        aria-label={listening ? 'Stop voice search' : 'Search by voice'}
        aria-pressed={listening}
        style={{ width: size, height: size, borderRadius: '50%', border: 0, background: listening ? '#FCE8E6' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', animation: listening ? 'gv-pulse 1.2s infinite' : 'none', padding: 0 }}
      >
        <MicIcon size={22} color={listening ? '#EA4335' : '#5F6368'} />
      </button>
      {state === 'error' && error && (
        <span role="alert" style={{ position: 'absolute', top: size + 6, right: 0, width: 230, background: '#202124', color: '#fff', fontSize: 11.5, lineHeight: 1.4, padding: '8px 10px', borderRadius: 8, zIndex: 60 }}>{error}</span>
      )}
    </span>
  );
}
