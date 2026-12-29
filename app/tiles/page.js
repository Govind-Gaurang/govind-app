'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MORBI, GOLD, detectCountry, haversine, etaDays } from './lib';
import CatalogSlide from './CatalogSlide';
import ShowroomsSlide from './ShowroomsSlide';
import CivilSlide from './CivilSlide';
import HouseSlide from './HouseSlide';
import TileSearch from './TileSearch';
import Showroom3D from './Showroom3D';
import { normSize } from './itemUtils';

class SlideGuard extends React.Component {
  constructor(props) { super(props); this.state = { err: '' }; }
  static getDerivedStateFromError(e) { return { err: (e && e.message) || 'Something went wrong' }; }
  render() {
    if (this.state.err) {
      return (
        <div style={{ padding: 16, margin: 12, background: '#fff', borderRadius: 12, border: '1px solid #ef4444', fontSize: 13 }}>
          <div style={{ fontWeight: 800, color: '#b91c1c', marginBottom: 6 }}>Section error: {this.state.err}</div>
          <button type="button" onClick={() => this.setState({ err: '' })} style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#14110c', color: GOLD, fontWeight: 800 }}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}

const TABS = [
  { key: 'catalog', slide: 0 },
  { key: 'showrooms', slide: 1 },
  { key: 'civil', slide: 2 },
  { key: 'house', slide: 3 },
  { key: 'partner', slide: null },
];
const TAB_LABELS = {
  en: { catalog: 'Catalog', showrooms: 'Showrooms', civil: 'Civil Store', house: 'My House', partner: 'Partner' },
  gu: { catalog: 'કેટલોગ', showrooms: 'શોરૂમ', civil: 'સિવિલ સ્ટોર', house: 'મારું ઘર', partner: 'પાર્ટનર' },
  hi: { catalog: 'कैटलॉग', showrooms: 'शोरूम', civil: 'सिविल स्टोर', house: 'मेरा घर', partner: 'पार्टनर' },
};

export default function TilesPage() {
  const router = useRouter();
  const [lang, setLang] = useState('en');
  const [country, setCountry] = useState('IN');
  const [city, setCity] = useState('Locating…');
  const [eta, setEta] = useState('');
  const [slide, setSlide] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeFactory, setActiveFactory] = useState(null);
  const [jumpDesign, setJumpDesign] = useState('');
  const [jumpSize, setJumpSize] = useState('');
  const scroller = useRef(null);

  useEffect(() => {
    setLang(localStorage.getItem('tiles_lang') || 'en');
    const c = detectCountry();
    setCountry(c);
    if (c !== 'IN') {
      setCity('Export');
      setEta('Export Mundra Port: $ USD');
    }
    if (!navigator.geolocation) {
      setCity('India');
      setEta('Morbi → Your city: 1–3 Days');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const km = haversine(MORBI, { lat: coords.latitude, lon: coords.longitude });
        try {
          const r = await fetch(`/api/geo/reverse?lat=${coords.latitude}&lon=${coords.longitude}`);
          const j = await r.json();
          const name = j.city || j.town || j.village || 'Your city';
          setCity(name);
          setEta(`Morbi → ${name}: ${etaDays(km)} Day${etaDays(km) > 1 ? 's' : ''}`);
        } catch {
          setCity('Nearby');
          setEta(`Morbi → You: ${etaDays(km)} Day`);
        }
      },
      () => {
        setCity('India');
        setEta('Morbi → Your city: 1–3 Days');
      },
      { timeout: 6000 }
    );
  }, []);
  const setL = (l) => {
    setLang(l);
    localStorage.setItem('tiles_lang', l);
  };
  const onScroll = (e) => setSlide(Math.round(e.target.scrollLeft / e.target.clientWidth));
  const goTo = (i) => scroller.current?.scrollTo({ left: i * scroller.current.clientWidth, behavior: 'smooth' });
  const labels = TAB_LABELS[lang] || TAB_LABELS.en;

  const pill = (active) => ({
    padding: '4px 8px',
    borderRadius: 14,
    border: 'none',
    fontSize: 12,
    fontWeight: 700,
    background: active ? GOLD : 'transparent',
    color: active ? '#111' : '#ddd',
    cursor: 'pointer'
  });

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#f4f4f6', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`@keyframes blinkRed{0%,100%{opacity:1}50%{opacity:.25}} ::-webkit-scrollbar{display:none}`}</style>
      <header style={{ background: '#14110c', color: '#fff', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" onClick={() => router.push('/')} style={{ background: 'none', border: 'none', color: GOLD, fontSize: 22, cursor: 'pointer', fontWeight: 900 }}>←</button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 13, color: GOLD, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>MORBI TILES &amp; SANITARYWARE by Govind</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{city} · {eta}</div>
          </div>
          <button type="button" onClick={() => setSearchOpen((s) => !s)}
            style={{ padding: '5px 10px', borderRadius: 14, border: `1px solid ${GOLD}`, background: searchOpen ? GOLD : '#262117', color: searchOpen ? '#111' : GOLD, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
            {searchOpen ? 'Close Search' : 'Search'}
          </button>
          <div style={{ display: 'flex', background: '#2a2418', borderRadius: 16 }}>
            {[['en', 'EN'], ['gu', 'ગુજ'], ['hi', 'हिं']].map(([k, l]) => (
              <button key={k} type="button" style={pill(lang === k)} onClick={() => setL(k)}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
          <button type="button" onClick={() => setCountry(country === 'IN' ? 'INTL' : 'IN')}
            style={{ background: '#2a2418', color: '#fff', border: 'none', padding: '3px 10px', borderRadius: 12, fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}>
            {country === 'IN' ? 'INDIA • INR ₹ + 18% GST' : 'EXPORT • USD $ + 20ft/40ft Container'}
          </button>
          <span>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} onClick={() => goTo(i)}
                style={{ display: 'inline-block', width: slide === i ? 22 : 8, height: 8, borderRadius: 4, margin: '0 3px', background: slide === i ? GOLD : '#666', transition: 'all .3s', cursor: 'pointer' }} />
            ))}
          </span>
        </div>
      </header>

      {searchOpen && (
        <div style={{ background: '#14110c', borderBottom: `1px solid ${GOLD}`, maxHeight: '60vh', overflowY: 'auto' }}>
          <TileSearch
            onOpen={(fac, prod) => {
              if (!fac) return;
              setJumpDesign(prod ? (prod.design_code || '') : '');
              setJumpSize(prod ? normSize(prod) : '');
              setActiveFactory(fac);
              setSearchOpen(false);
            }}
          />
        </div>
      )}

      <div ref={scroller} onScroll={onScroll} style={{ flex: 1, display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}>
        <section style={{ minWidth: '100%', scrollSnapAlign: 'start', overflowY: 'auto' }}><SlideGuard><CatalogSlide lang={lang} country={country} /></SlideGuard></section>
        <section style={{ minWidth: '100%', scrollSnapAlign: 'start', overflowY: 'auto' }}><SlideGuard><ShowroomsSlide lang={lang} country={country} /></SlideGuard></section>
        <section style={{ minWidth: '100%', scrollSnapAlign: 'start', overflowY: 'auto' }}><SlideGuard><CivilSlide lang={lang} /></SlideGuard></section>
        <section style={{ minWidth: '100%', scrollSnapAlign: 'start', overflowY: 'auto' }}><SlideGuard><HouseSlide lang={lang} onGo={goTo} /></SlideGuard></section>
      </div>

      {!activeFactory && (
        <nav style={{ display: 'flex', background: '#14110c', borderTop: `1px solid ${GOLD}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {TABS.map((tb) => {
            const on = tb.slide !== null && slide === tb.slide;
            return (
              <button key={tb.key} type="button"
                onClick={() => (tb.slide !== null ? goTo(tb.slide) : router.push('/tiles/partner'))}
                style={{ flex: 1, minHeight: 48, padding: '6px 2px', border: 'none', background: on ? '#2a2418' : 'transparent', color: on ? GOLD : '#d4d4d8', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', borderTop: on ? `3px solid ${GOLD}` : '3px solid transparent' }}>
                {labels[tb.key]}
              </button>
            );
          })}
        </nav>
      )}

      {activeFactory && (
        <Showroom3D
          factory={activeFactory}
          lang={lang}
          initialDesignCode={jumpDesign}
          initialSize={jumpSize}
          onClose={() => {
            setActiveFactory(null);
            setJumpDesign('');
            setJumpSize('');
          }}
        />
      )}
    </div>
  );
}
