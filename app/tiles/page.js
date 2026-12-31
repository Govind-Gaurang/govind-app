'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MORBI, GOLD, detectCountry, haversine, etaDays } from './lib';
import CatalogSlide from './CatalogSlide';
import ShowroomsSlide from './ShowroomsSlide';
import CivilSlide from './CivilSlide';
import ColourSlide from './ColourSlide';
import FurnitureSlide from './FurnitureSlide';
import ProfileSlide from './ProfileSlide';
import TileSearch from './TileSearch';
import Showroom3D from './Showroom3D';
import { normSize } from './itemUtils';
import { Icon, SlideGuard, TwoPager, arr } from './slideKit';

const TAB_KEYS = ['tiles', 'civil', 'colour', 'furniture', 'profile'];
const TAB_LABELS = {
  en: { tiles: 'Tiles', civil: 'Civil', colour: 'Colour', furniture: 'Furniture', profile: 'My Orders' },
  gu: { tiles: 'ટાઇલ્સ', civil: 'સિવિલ', colour: 'કલર', furniture: 'ફર્નિચર', profile: 'મારા ઓર્ડર' },
  hi: { tiles: 'टाइल्स', civil: 'सिविल', colour: 'कलर', furniture: 'फर्नीचर', profile: 'मेरे ऑर्डर' },
};

export default function TilesPage() {
  const router = useRouter();
  const [lang, setLang] = useState('en');
  const [country, setCountry] = useState('IN');
  const [city, setCity] = useState('Locating…');
  const [eta, setEta] = useState('');
  const [tab, setTab] = useState('tiles');
  const [visited, setVisited] = useState({ tiles: true });
  const [slides, setSlides] = useState({ tiles: 0, civil: 0, colour: 0, furniture: 0 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeFactory, setActiveFactory] = useState(null);
  const [jumpDesign, setJumpDesign] = useState('');
  const [jumpSize, setJumpSize] = useState('');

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

  useEffect(() => {
    try {
      const q = String(new URLSearchParams(window.location.search).get('tab') || '').toLowerCase();
      if (q === 'orders' || q === 'profile') {
        setTab('profile');
        setVisited((v) => ({ ...v, profile: true }));
      }
    } catch (e) {}
  }, []);
  const setL = (l) => {
    setLang(l);
    localStorage.setItem('tiles_lang', l);
  };
  const setSlide = (key, i) => setSlides((s) => ({ ...s, [key]: i }));
  const openTab = (key) => {
    setTab(key);
    setVisited((v) => ({ ...v, [key]: true }));
    if (key !== 'tiles') setSearchOpen(false);
  };

  const labels = TAB_LABELS[lang] || TAB_LABELS.en;
  const hasSlides = tab !== 'profile';
  const cur = slides[tab] || 0;
  const box = (key) => ({ flex: 1, minHeight: 0, display: tab === key ? 'flex' : 'none', flexDirection: 'column' });
  const slideProps = (key) => ({ lang, slide: slides[key] || 0, onSlide: (i) => setSlide(key, i), active: tab === key });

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
          {tab === 'tiles' && (
            <button type="button" onClick={() => setSearchOpen((s) => !s)}
              style={{ padding: '5px 10px', borderRadius: 14, border: `1px solid ${GOLD}`, background: searchOpen ? GOLD : '#262117', color: searchOpen ? '#111' : GOLD, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
              {searchOpen ? 'Close Search' : 'Search'}
            </button>
          )}
          <div style={{ display: 'flex', background: '#2a2418', borderRadius: 16 }}>
            {[['en', 'EN'], ['gu', 'ગુજ'], ['hi', 'हिं']].map(([k, l]) => (
              <button key={k} type="button" style={pill(lang === k)} onClick={() => setL(k)}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, minHeight: 22 }}>
          {tab === 'tiles' ? (
            <button type="button" onClick={() => setCountry(country === 'IN' ? 'INTL' : 'IN')}
              style={{ background: '#2a2418', color: '#fff', border: 'none', padding: '3px 10px', borderRadius: 12, fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}>
              {country === 'IN' ? 'INDIA • INR ₹ + 18% GST' : 'EXPORT • USD $ + 20ft/40ft Container'}
            </button>
          ) : (
            <span style={{ fontSize: 12.5, fontWeight: 800, color: GOLD }}>{labels[tab]}</span>
          )}
          {hasSlides && (
            <span>
              {[0, 1].map((i) => (
                <span key={i} onClick={() => setSlide(tab, i)}
                  style={{ display: 'inline-block', width: cur === i ? 22 : 8, height: 8, borderRadius: 4, margin: '0 3px', background: cur === i ? GOLD : '#666', transition: 'all .3s', cursor: 'pointer' }} />
              ))}
            </span>
          )}
        </div>
      </header>

      {tab === 'tiles' && searchOpen && (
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

      <div style={box('tiles')}>
        <SlideGuard lang={lang}>
          <TwoPager index={slides.tiles} onIndex={(i) => setSlide('tiles', i)} active={tab === 'tiles'}>
            <CatalogSlide lang={lang} country={country} />
            <ShowroomsSlide lang={lang} country={country} />
          </TwoPager>
        </SlideGuard>
      </div>

      {visited.civil && (
        <div style={box('civil')}>
          <SlideGuard lang={lang}><CivilSlide {...slideProps('civil')} /></SlideGuard>
        </div>
      )}
      {visited.colour && (
        <div style={box('colour')}>
          <SlideGuard lang={lang}><ColourSlide {...slideProps('colour')} /></SlideGuard>
        </div>
      )}
      {visited.furniture && (
        <div style={box('furniture')}>
          <SlideGuard lang={lang}><FurnitureSlide {...slideProps('furniture')} /></SlideGuard>
        </div>
      )}
      {visited.profile && (
        <div style={box('profile')}>
          <SlideGuard lang={lang}><ProfileSlide lang={lang} /></SlideGuard>
        </div>
      )}

      {!activeFactory && (
        <nav style={{ display: 'flex', background: '#14110c', borderTop: `1px solid ${GOLD}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {arr(TAB_KEYS).map((key) => {
            const on = tab === key;
            return (
              <button key={key} type="button" onClick={() => openTab(key)} aria-label={labels[key]}
                style={{ flex: 1, minHeight: 54, padding: '6px 2px', border: 'none', background: on ? '#2a2418' : 'transparent', color: on ? GOLD : '#d4d4d8', cursor: 'pointer', borderTop: on ? `3px solid ${GOLD}` : '3px solid transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <Icon name={key} size={21} />
                <span style={{ fontSize: 11.5, fontWeight: 800 }}>{labels[key]}</span>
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


