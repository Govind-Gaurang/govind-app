'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { C, pill, rowStyle } from '../../lib/tiles/theme';
import LocationHeader from './LocationHeader';
import KindToggle from './KindToggle';
import TileCard from './TileCard';
import SanitaryCard from './SanitaryCard';
import CategoryStrip from './CategoryStrip';
import FilterSheet, { EMPTY_FILTERS } from './FilterSheet';
import { IconSearch, IconMic, IconClose, IconChevron, IconHouse, IconCube } from './Icons';

const DEFAULT_TILE_CATS = [
  { key: '', label: 'All', code: 'ALL' },
  { key: 'HALL', label: 'Hall', code: 'HALL' },
  { key: 'WASHROOM', label: 'Washroom', code: 'BATH' },
  { key: 'KITCHEN', label: 'Kitchen', code: 'KIT' },
  { key: 'STAIRCASE', label: 'Staircase', code: 'STEP' },
  { key: 'PARKING', label: 'Parking', code: 'PARK' },
  { key: 'ELEVATION', label: 'Elevation', code: 'ELEV' }
];

const SAN_CATS = [
  { key: '', label: 'All', code: 'ALL' },
  { key: 'ONE_PIECE_CLOSET', label: 'Closets', code: 'WC' },
  { key: 'WALL_HUNG', label: 'Wall Hung', code: 'WH' },
  { key: 'WASH_BASIN_TABLE', label: 'Table Top', code: 'TB' },
  { key: 'WASH_BASIN_PEDESTAL', label: 'Pedestal', code: 'PD' },
  { key: 'URINAL', label: 'Urinals', code: 'UR' },
  { key: 'CISTERN', label: 'Cisterns', code: 'CS' }
];

export default function CatalogSlide({ kind, setKind, onTry, onDesign, onOrderSanitary, location, onLocationChange, profile, onProfileSaved }) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [zone, setZone] = useState('');
  const [cat, setCat] = useState('');
  const [f, setF] = useState(EMPTY_FILTERS);
  const [sheet, setSheet] = useState(null);

  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState([]);
  const [zoneCards, setZoneCards] = useState(DEFAULT_TILE_CATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [listening, setListening] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const recRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setVoiceOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    }
  }, []);
  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    let url = '';
    if (kind === 'tiles') {
      if (zone) qs.set('zone', zone);
      f.sizes.forEach((s) => qs.append('size', s));
      f.finishes.forEach((x) => qs.append('finish', x));
      f.thick.forEach((t) => qs.append('thickness', t));
      f.bodies.forEach((b) => qs.append('body', b));
      url = `/api/tiles/catalog?${qs}`;
    } else {
      if (cat) qs.set('category', cat);
      url = `/api/tiles/sanitaryware?${qs}`;
    }

    fetch(url, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(typeof j.error === 'string' ? j.error : 'Failed to load');
        setItems(j.items || []);
        if (j.facets) setFacets(j.facets);
        if (Array.isArray(j.zoneCards) && j.zoneCards.length) {
          setZoneCards(j.zoneCards.map((zc) => ({
            ...zc,
            code: DEFAULT_TILE_CATS.find((d) => d.key === zc.key)?.code || zc.label.slice(0, 4).toUpperCase()
          })));
        }
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setError(e.message);
          setLoading(false);
        }
      });

    return () => ctl.abort();
  }, [kind, zone, cat, f]);

  function startGoogleAutoVoice() {
    if (typeof window === 'undefined') return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening && recRef.current) {
      try { recRef.current.stop(); } catch {}
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const said = e.results?.[0]?.[0]?.transcript || '';
      if (said.trim()) setText(said.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try { rec.start(); } catch { setListening(false); }
  }

  const shown = useMemo(() => {
    let list = [...items];
    if (kind === 'tiles') {
      if (f.ready) list = list.filter((p) => Number(p.sku?.stock_boxes || 0) > 0);
      if (f.bookmatch) list = list.filter((p) => p.bookmatch_ready);
      if (f.rating) list = list.filter((p) => Number(p.stats?.avg_rating || 0) >= 4);
      if (f.sort === 'price_asc') list.sort((a, b) => Number(a.sku?.price_per_box_inr || 0) - Number(b.sku?.price_per_box_inr || 0));
      if (f.sort === 'price_desc') list.sort((a, b) => Number(b.sku?.price_per_box_inr || 0) - Number(a.sku?.price_per_box_inr || 0));
      if (f.sort === 'rating') list.sort((a, b) => Number(b.stats?.avg_rating || 0) - Number(a.stats?.avg_rating || 0));
    }
    if (!q) return list;
    const tokens = q.replace(/\s*[x×]\s*/g, 'x').split(/[\s,]+/).filter(Boolean);
    return list.filter((item) => {
      const hay = [
        item.name,
        item.design_code,
        item.size_code,
        item.size?.label,
        item.finish,
        item.body_type,
        item.sub_type,
        item.zoneKey,
        item.thickness_mm ? `${item.thickness_mm}mm` : '',
        item.factory?.business_name,
        item.factory?.cluster
      ].filter(Boolean).join(' ').toLowerCase().replace(/\s*[x×]\s*/g, 'x');
      return tokens.every((t) => hay.includes(t));
    });
  }, [items, kind, q, f]);

  const toggle = (k, v) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  const fac = (k) => facets.filter((x) => x.kind === k);
  const activeCount = f.sizes.length + f.finishes.length + f.thick.length + f.bodies.length + (f.ready ? 1 : 0) + (f.rating ? 1 : 0) + (f.bookmatch ? 1 : 0) + (f.sort !== 'new' ? 1 : 0);
  return (
    <div>
      <style>{`@keyframes mtMicPulse{0%{box-shadow:0 0 0 0 rgba(226,55,68,.5)}100%{box-shadow:0 0 0 12px rgba(226,55,68,0)}}`}</style>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: C.white, boxShadow: '0 1px 0 #eee' }}>
        <LocationHeader location={location} onLocationChange={onLocationChange} profile={profile} onProfileSaved={onProfileSaved} />
        <KindToggle kind={kind} setKind={setKind} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 12px 8px', padding: '0 8px 0 12px', height: 46, border: `1px solid ${C.line}`, borderRadius: 14, background: C.white, boxShadow: '0 2px 8px rgba(0,0,0,.05)' }}>
          <span style={{ color: C.red, display: 'flex' }}><IconSearch size={18} /></span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={listening ? 'Listening… Speak tile size, room, or finish' : 'Search 2x4 Carving, Double Charge, Washroom…'}
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 13.5, fontFamily: 'inherit', background: 'transparent' }}
          />
          {text && (
            <button type="button" onClick={() => setText('')} aria-label="Clear" style={{ border: 'none', background: 'none', color: C.sub, cursor: 'pointer', display: 'flex', padding: 4 }}>
              <IconClose size={17} />
            </button>
          )}
          {voiceOk && (
            <button type="button" onClick={startGoogleAutoVoice} aria-label="Voice search"
              style={{ border: 'none', cursor: 'pointer', width: 34, height: 34, borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', background: listening ? C.red : C.soft, color: listening ? '#fff' : C.red, animation: listening ? 'mtMicPulse 1s infinite' : 'none', flexShrink: 0 }}>
              <IconMic size={19} />
            </button>
          )}
        </div>

        <CategoryStrip items={kind === 'tiles' ? zoneCards : SAN_CATS} value={kind === 'tiles' ? zone : cat} onChange={kind === 'tiles' ? setZone : setCat} />

        {kind === 'tiles' && (
          <div className="mt-hide" style={rowStyle}>
            <button type="button" onClick={() => setSheet('sort')} style={{ ...pill(activeCount > 0), display: 'flex', alignItems: 'center', gap: 5 }}>
              Filters{activeCount > 0 ? ` (${activeCount})` : ''} <IconChevron size={14} />
            </button>
            <button type="button" style={pill(f.thick.length > 0)} onClick={() => setSheet('thick')}>
              Thickness mm{f.thick.length ? ` (${f.thick.length})` : ''}
            </button>
            {fac('body').map((b) => (
              <button key={`b${b.key}`} type="button" style={pill(f.bodies.includes(b.key))} onClick={() => toggle('bodies', b.key)}>
                {b.label} ({b.n})
              </button>
            ))}
            <button type="button" style={pill(f.ready)} onClick={() => setF({ ...f, ready: !f.ready })}>Ready Stock</button>
            <button type="button" style={pill(f.bookmatch)} onClick={() => setF({ ...f, bookmatch: !f.bookmatch })}>Bookmatch</button>
            {fac('size').map((s) => (
              <button key={`s${s.key}`} type="button" style={pill(f.sizes.includes(s.key))} onClick={() => toggle('sizes', s.key)}>
                {s.label} ({s.n})
              </button>
            ))}
            {fac('finish').map((x) => (
              <button key={`f${x.key}`} type="button" style={pill(f.finishes.includes(x.key))} onClick={() => toggle('finishes', x.key)}>
                {x.label} ({x.n})
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 12px 0' }}>
        {kind === 'tiles' && (
          <button type="button" onClick={onDesign}
            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', marginBottom: 14, padding: '14px 16px', border: 'none', cursor: 'pointer', borderRadius: 16, background: `linear-gradient(120deg, ${C.red}, #B71C2C)`, color: '#fff', fontFamily: 'inherit', textAlign: 'left', boxShadow: '0 4px 14px rgba(226,55,68,.3)' }}>
            <span style={{ width: 42, height: 42, borderRadius: 13, background: 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
              <IconHouse size={24} />
            </span>
            <span style={{ flex: 1 }}>
              <span style={{ display: 'block', fontSize: 15.5, fontWeight: 900 }}>Design Your Room (3D Wall &amp; Floor)</span>
              <span style={{ display: 'block', fontSize: 11.5, opacity: 0.92, marginTop: 2 }}>
                Enter Rectangle, L-Shape, Bathroom, Hall, Kitchen or Staircase size — preview walls &amp; floor in 3D.
              </span>
            </span>
            <IconCube size={22} />
          </button>
        )}

        {loading ? (
          <p style={{ textAlign: 'center', color: C.sub, padding: 32 }}>Loading Morbi Showroom…</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: C.red, padding: 20 }}>{error}</p>
        ) : shown.length === 0 ? (
          <div style={{ background: C.white, borderRadius: 18, padding: 26, textAlign: 'center', border: `1px solid ${C.line}` }}>
            <b style={{ fontSize: 15 }}>No designs match your filter yet</b>
            <p style={{ fontSize: 13, color: C.sub, margin: '6px 0 14px' }}>Morbi factories &amp; designers can upload Clean &amp; Cut products anytime.</p>
            <a href="/tiles/partner" style={{ display: 'inline-block', padding: '10px 18px', borderRadius: 12, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>
              Open Factory Partner Portal →
            </a>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(305px, 1fr))', gap: 14 }}>
            {kind === 'tiles'
              ? shown.map((p) => <TileCard key={p.id} p={p} onTry={() => onTry(p)} />)
              : shown.map((s) => <SanitaryCard key={s.id} s={s} onOrder={() => onOrderSanitary?.(s)} />)}
          </div>
        )}
      </div>

      {sheet && <FilterSheet facets={facets} value={f} section={sheet} onApply={setF} onClose={() => setSheet(null)} />}
    </div>
  );
}
