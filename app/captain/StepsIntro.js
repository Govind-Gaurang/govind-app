'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS } from '../../lib/captain/i18n';
import { btn, cardStyle, linkBtn, ErrorText, H1, Sub, Y, INK, GREY } from './ui';

export function LocationStep({ t, onDone }) {
  const [state, setState] = useState('idle');

  function detect() {
    if (!navigator.geolocation) return setState('error');
    setState('loading');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        let city = '';
        try {
          const res = await fetch(`/api/geo/city?lat=${lat}&lon=${lon}`);
          const d = await res.json();
          if (res.ok) city = d.city || '';
        } catch {}
        onDone({ lat, lon, city });
      },
      () => setState('error'),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

  return (
    <>
      <div style={{ fontSize: 64, textAlign: 'center', margin: '24px 0 8px' }}>📍</div>
      <H1>{t('loc_t')}</H1>
      <Sub>{t('loc_s')}</Sub>
      <div style={{ flex: 1 }} />
      {state === 'loading' && <p style={{ textAlign: 'center', color: GREY }}>{t('loc_w')}</p>}
      {state === 'error' && <ErrorText>{t('err')}</ErrorText>}
      <button type="button" onClick={detect} disabled={state === 'loading'} style={btn(state !== 'loading')}>{t('loc_b')}</button>
      <button type="button" onClick={() => onDone({ lat: null, lon: null, city: '' })} style={{ ...linkBtn, marginTop: 8, textAlign: 'center' }}>{t('loc_m')}</button>
    </>
  );
}

export function LanguageStep({ t, lang, onPick, onNext }) {
  return (
    <>
      <H1>{t('lang_t')}</H1>
      <Sub>{t('lang_s')}</Sub>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {LANGS.map((l) => {
          const on = l.code === lang;
          return (
            <button key={l.code} type="button" onClick={() => onPick(l.code)} aria-pressed={on} style={{ ...cardStyle, padding: '16px 10px', fontSize: 17, fontWeight: 700, textAlign: 'center', cursor: 'pointer', borderColor: on ? INK : '#E5E7EB', background: on ? '#FFF8DB' : '#fff', color: INK }}>
              {l.name} {on ? '✓' : ''}
            </button>
          );
        })}
      </div>
      <div style={{ flex: 1, minHeight: 16 }} />
      <button type="button" onClick={onNext} style={btn()}>{t('cont')}</button>
    </>
  );
}

export function WelcomeStep({ t, onStart }) {
  const slides = new Array(
    { icon: '💰', text: t('w1') },
    { icon: '🛺', text: t('w2') },
    { icon: '📲', text: t('w3') }
  );
  const [i, setI] = useState(0);
  const x0 = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % 3), 3500);
    return () => clearInterval(id);
  }, []);

  function end(e) {
    if (x0.current === null) return;
    const dx = e.changedTouches[0].clientX - x0.current;
    x0.current = null;
    if (dx > 40) setI((n) => (n + 2) % 3);
    else if (dx < -40) setI((n) => (n + 1) % 3);
  }

  return (
    <>
      <div onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={end} style={{ ...cardStyle, background: '#FFF8DB', borderColor: Y, minHeight: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 22, marginTop: 12 }}>
        <div style={{ fontSize: 72 }}>{slides[i].icon}</div>
        <p style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.35, margin: '10px 0 0' }}>{slides[i].text}</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, margin: '12px 0' }}>
        {slides.map((_, n) => (
          <button key={n} type="button" aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} style={{ width: n === i ? 22 : 8, height: 8, borderRadius: 99, border: 0, background: n === i ? INK : '#D1D5DB', padding: 0 }} />
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <button type="button" onClick={onStart} style={btn()}>{t('start')}</button>
      <a href="/rider" style={{ ...cardStyle, marginTop: 12, display: 'block', textAlign: 'center', fontWeight: 700, color: INK, textDecoration: 'none' }}>{t('cust')}</a>
    </>
  );
}
