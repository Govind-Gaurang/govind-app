'use client';

import { useEffect, useRef, useState } from 'react';
import { C } from '../../lib/tiles/theme';
import CatalogSlide from './CatalogSlide';
import RacksSlide from './RacksSlide';
import Visualizer from './Visualizer';
import RoomDesigner from './designer/RoomDesigner';

const slideStyle = {
  flex: '0 0 100%',
  width: '100%',
  height: '100%',
  scrollSnapAlign: 'start',
  scrollSnapStop: 'always',
  overflowY: 'auto',
  overflowX: 'hidden',
  paddingBottom: 68,
  boxSizing: 'border-box',
  WebkitOverflowScrolling: 'touch'
};

export default function TilesShell() {
  const track = useRef(null);
  const [kind, setKind] = useState('tiles');
  const [idx, setIdx] = useState(0);
  const [viz, setViz] = useState(null);
  const [designOpen, setDesignOpen] = useState(false);
  const [location, setLocation] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem('govind_tiles_loc');
      if (savedLoc) setLocation(JSON.parse(savedLoc));
      const savedProf = localStorage.getItem('govind_tiles_profile');
      if (savedProf) setProfile(JSON.parse(savedProf));
    } catch {}
  }, []);

  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setIdx((p) => (p === i ? p : i));
  };

  const go = (i) => {
    if (track.current) {
      track.current.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: C.bg, color: C.ink, fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      <style>{`.mt-hide::-webkit-scrollbar{display:none}`}</style>

      <div ref={track} onScroll={onScroll} className="mt-hide"
        style={{ display: 'flex', height: '100%', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch' }}>
        <section style={slideStyle} className="mt-hide">
          <CatalogSlide
            kind={kind}
            setKind={setKind}
            onTry={setViz}
            onDesign={() => setDesignOpen(true)}
            onOrderSanitary={(s) => setViz(s)}
            location={location}
            onLocationChange={setLocation}
            profile={profile}
            onProfileSaved={setProfile}
          />
        </section>
        <section style={slideStyle} className="mt-hide">
          <RacksSlide kind={kind} setKind={setKind} onTry={setViz} />
        </section>
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 25 }}>
        <div style={{ pointerEvents: 'auto', display: 'flex', gap: 10, alignItems: 'center', padding: '8px 16px', borderRadius: 999, background: 'rgba(28,28,28,0.9)', boxShadow: '0 4px 14px rgba(0,0,0,.25)' }}>
          {[0, 1].map((i) => (
            <button key={i} type="button" aria-label={i === 0 ? 'Showroom Catalog' : 'Display Racks'} onClick={() => go(i)}
              style={{ border: 'none', padding: 0, cursor: 'pointer', height: 9, width: idx === i ? 26 : 9, borderRadius: 9, background: idx === i ? '#FACC15' : '#94A3B8', transition: 'all .25s ease' }} />
          ))}
        </div>
      </div>

      {viz && (
        <Visualizer
          product={viz}
          location={location}
          profile={profile}
          onProfileSaved={setProfile}
          onClose={() => setViz(null)}
        />
      )}

      {designOpen && (
        <RoomDesigner
          location={location}
          profile={profile}
          onClose={() => setDesignOpen(false)}
        />
      )}
    </div>
  );
}
