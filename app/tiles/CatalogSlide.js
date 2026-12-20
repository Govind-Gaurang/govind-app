'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { C, pill, rowStyle } from '../../lib/tiles/theme';
import LocationHeader from './LocationHeader';
import KindToggle from './KindToggle';
import TileCard from './TileCard';
import SanitaryCard from './SanitaryCard';

const ZONES = [
  ['', 'All', '🏠'],
  ['HALL', 'Hall', '🛋️'],
  ['WASHROOM', 'Washroom', '🚿'],
  ['KITCHEN', 'Kitchen', '🍳'],
  ['STAIRCASE', 'Staircase', '🪜'],
  ['PARKING', 'Parking', '🚗'],
  ['ELEVATION', 'Elevation', '🏢']
];

const SAN = [
  ['', 'All', '🏠'],
  ['ONE_PIECE_CLOSET', 'Closets', '🚽'],
  ['WALL_HUNG', 'Wall Hung', '🧱'],
  ['WASH_BASIN_TABLE', 'Table Top', '🚰'],
  ['WASH_BASIN_PEDESTAL', 'Pedestal', '🛁'],
  ['URINAL', 'Urinals', '🚹'],
  ['CISTERN', 'Cisterns', '💧']
];

const VOICE_LANGS = [
  { code: 'gu-IN', label: 'ગુ' },
  { code: 'hi-IN', label: 'हि' },
  { code: 'en-IN', label: 'EN' }
];

export function CategoryStrip({ items, value, onChange }) {
  return (
    <div className="mt-hide" style={rowStyle}>
      {items.map(([k, label, icon]) => {
        const on = value === k;
        return (
          <button key={k || 'all'} type="button" onClick={() => onChange(k)}
            style={{ flex: '0 0 auto', width: 68, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>
            <div style={{ width: 54, height: 54, margin: '0 auto', borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 25, background: on ? C.soft : C.white, border: `2px solid ${on ? C.red : C.line}` }}>{icon}</div>
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: on ? 800 : 600, color: on ? C.red : C.ink }}>{label}</div>
          </button>
        );
      })}
    </div>
  );
}

export default function CatalogSlide({ kind, setKind, onTry, onOrderSanitary, location, onLocationChange, profile, onProfileSaved }) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [zone, setZone] = useState('');
  const [cat, setCat] = useState('');
  const [sizes, setSizes] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [readyOnly, setReadyOnly] = useState(false);
  const [bookmatchOnly, setBookmatchOnly] = useState(false);

  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [voiceLang, setVoiceLang] = useState('gu-IN');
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
      sizes.forEach((s) => qs.append('size', s));
      finishes.forEach((f) => qs.append('finish', f));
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
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setError(e.message);
          setLoading(false);
        }
      });

    return () => ctl.abort();
  }, [kind, zone, cat, sizes, finishes]);

  function startVoice() {
    if (typeof window === 'undefined') return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening && recRef.current) {
      try { recRef.current.stop(); } catch {}
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = voiceLang;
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

  const filteredItems = useMemo(() => {
    let list = items;
    if (kind === 'tiles') {
      if (readyOnly) list = list.filter((p) => Number(p.sku?.stock_boxes || 0) > 0);
      if (bookmatchOnly) list = list.filter((p) => p.bookmatch_ready);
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
        item.sub_type,
        item.zoneKey,
        item.thickness_mm ? `${item.thickness_mm}mm` : '',
        item.factory?.business_name,
        item.factory?.cluster
      ].filter(Boolean).join(' ').toLowerCase().replace(/\s*[x×]\s*/g, 'x');
      return tokens.every((t) => hay.includes(t));
    });
  }, [items, kind, q, readyOnly, bookmatchOnly]);

  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const sizeFacets = useMemo(() => facets.filter((f) => f.kind === 'size'), [facets]);
  const finishFacets = useMemo(() => facets.filter((f) => f.kind === 'finish'), [facets]);

  return (
    <div>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: C.white, boxShadow: '0 1px 0 #eee' }}>
        <LocationHeader
          location={location}
          onLocationChange={onLocationChange}
          profile={profile}
          onProfileSaved={onProfileSaved}
        />

        <KindToggle kind={kind} setKind={setKind} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '0 12px 8px', padding: '0 10px', height: 46, border: `1px solid ${C.line}`, borderRadius: 14, background: C.white, boxShadow: '0 2px 8px rgba(0,0,0,.05)' }}>
          <span style={{ color: C.red, fontSize: 18 }}>⌕</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={listening ? '🔴 બોલો… (e.g. 2x4 Carving, Bathroom)' : 'Search 2x4, Carving, Washroom, Parking…'}
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 13.5, fontFamily: 'inherit', background: 'transparent' }}
          />
          {text && (
            <button type="button" onClick={() => setText('')} aria-label="Clear" style={{ border: 'none', background: 'none', fontSize: 18, color: C.sub, cursor: 'pointer', padding: '0 4px' }}>×</button>
          )}
          {voiceOk && (
            <>
              <button type="button" onClick={() => {
                const idx = VOICE_LANGS.findIndex((l) => l.code === voiceLang);
                setVoiceLang(VOICE_LANGS[(idx + 1) % VOICE_LANGS.length].code);
              }} style={{ border: `1px solid ${C.line}`, background: C.bg, borderRadius: 8, padding: '4px 7px', fontSize: 11, fontWeight: 800, color: C.ink, cursor: 'pointer' }}>
                {VOICE_LANGS.find((l) => l.code === voiceLang)?.label}
              </button>
              <button type="button" onClick={startVoice} aria-label="Voice search"
                style={{ border: 'none', cursor: 'pointer', width: 34, height: 34, borderRadius: 99, fontSize: 16, background: listening ? C.red : C.soft, color: listening ? '#fff' : C.red, flexShrink: 0 }}>
                {listening ? '⏹' : '🎙️'}
              </button>
            </>
          )}
        </div>

        <CategoryStrip items={kind === 'tiles' ? ZONES : SAN} value={kind === 'tiles' ? zone : cat} onChange={kind === 'tiles' ? setZone : setCat} />

        {kind === 'tiles' && (
          <div className="mt-hide" style={rowStyle}>
            <button type="button" style={pill(readyOnly)} onClick={() => setReadyOnly(!readyOnly)}>⚡ Ready Stock</button>
            <button type="button" style={pill(bookmatchOnly)} onClick={() => setBookmatchOnly(!bookmatchOnly)}>Bookmatch</button>
            {sizeFacets.map((f) => (
              <button key={`s${f.key}`} type="button" style={pill(sizes.includes(f.key))} onClick={() => toggle(sizes, setSizes, f.key)}>
                {f.label} ({f.n})
              </button>
            ))}
            {finishFacets.map((f) => (
              <button key={`f${f.key}`} type="button" style={pill(finishes.includes(f.key))} onClick={() => toggle(finishes, setFinishes, f.key)}>
                {f.label} ({f.n})
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 12px 0' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: C.sub, padding: 32 }}>Loading Morbi Showroom…</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: C.red, padding: 20 }}>{error}</p>
        ) : filteredItems.length === 0 ? (
          <div style={{ background: C.white, borderRadius: 18, padding: 26, textAlign: 'center', border: `1px solid ${C.line}` }}>
            <b style={{ fontSize: 15 }}>No designs match your filter yet</b>
            <p style={{ fontSize: 13, color: C.sub, margin: '6px 0 14px' }}>Morbi factories &amp; designers can upload Clean &amp; Cut products anytime.</p>
            <a href="/tiles/partner" style={{ display: 'inline-block', padding: '10px 18px', borderRadius: 12, background: C.ink, color: C.gold, fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>
              Open Factory Partner Portal →
            </a>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(305px, 1fr))', gap: 14 }}>
            {kind === 'tiles'
              ? filteredItems.map((p) => <TileCard key={p.id} p={p} onTry={() => onTry(p)} />)
              : filteredItems.map((s) => <SanitaryCard key={s.id} s={s} onOrder={() => onOrderSanitary?.(s)} />)}
          </div>
        )}
      </div>
    </div>
  );
}
