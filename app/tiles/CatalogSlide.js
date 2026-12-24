'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, T, SPEECH, matchTile } from './lib';
import TileCard from './TileCard';
import RoomModal from './RoomModal';
import { IconSearch, IconMic } from './Icons';

const QUICK = ['2x4', '2x2', '4x2', '12x18', '600x1200', 'High-Glossy', 'Carving', 'Double Charge', 'Full-Body', 'Matt', 'Satin', 'Rustic', '3D', 'Bathroom', 'Kitchen', 'Hall', 'Staircase', 'Parking'];

export default function CatalogSlide({ lang, country }) {
  const t = T[lang] || T.en;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [layout, setLayout] = useState('single');
  const [room, setRoom] = useState(null);
  const [listening, setListening] = useState(false);
  const [limit, setLimit] = useState(24);

  useEffect(() => {
    supabase.from('tile_products')
      .select('*, tile_factories(name, business_name, cluster), tile_skus(*), tile_media(*)')
      .limit(600)
      .then(({ data }) => {
        setProducts(data || []);
        setLoading(false);
      });
  }, []);

  const shown = useMemo(() => products.filter((p) => matchTile(p, q)), [products, q]);

  const voice = () => {
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) return alert('Voice search not supported in this browser');
    const r = new SR();
    r.lang = SPEECH[lang] || 'en-IN';
    r.interimResults = false;
    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onresult = (e) => setQ(e.results[0][0].transcript.replace(/\s*(by|bai|બાય)\s*/gi, 'x'));
    r.start();
  };

  const seg = (k, label) => (
    <button key={k} type="button" onClick={() => setLayout(k)}
      style={{ flex: 1, padding: '8px 4px', border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', background: layout === k ? '#14110c' : '#fff', color: layout === k ? GOLD : '#444' }}>
      {label}
    </button>
  );

  return (
    <div style={{ padding: 12, maxWidth: 720, margin: '0 auto' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 5, background: '#f4f4f6', paddingBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,.1)', overflow: 'hidden', paddingLeft: 12 }}>
          <IconSearch size={18} color="#666" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(24); }} placeholder={t.search}
            style={{ flex: 1, border: 'none', outline: 'none', padding: '12px 10px', fontSize: 15 }} />
          <button type="button" onClick={voice} aria-label="Voice Search"
            style={{ border: 'none', background: listening ? '#dc2626' : '#fff', color: listening ? '#fff' : '#14110c', padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <IconMic size={20} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '8px 0' }}>
          {QUICK.map((c) => (
            <button key={c} type="button" onClick={() => setQ(q === c ? '' : c)}
              style={{ whiteSpace: 'nowrap', border: '1px solid #ddd', background: q === c ? GOLD : '#fff', borderRadius: 16, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              {c}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', borderRadius: 10, overflow: 'hidden', border: '1px solid #ddd' }}>
          {seg('single', t.single)}
          {seg('bookmatch', t.book)}
          {seg('grid', t.grid)}
        </div>
      </div>

      {loading && <p style={{ textAlign: 'center', color: '#888' }}>Loading…</p>}
      {!loading && !shown.length && <p style={{ textAlign: 'center', color: '#888' }}>{t.none}</p>}
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))' }}>
        {shown.slice(0, limit).map((p) => (
          <TileCard key={p.id} p={p} layout={layout} lang={lang} country={country} onTry={() => setRoom(p)} />
        ))}
      </div>
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 24)}
          style={{ display: 'block', margin: '16px auto', padding: '10px 24px', borderRadius: 20, border: 'none', background: '#14110c', color: GOLD, fontWeight: 700, cursor: 'pointer' }}>
          {t.more}
        </button>
      )}
      {room && <RoomModal product={room} onClose={() => setRoom(null)} />}
    </div>
  );
}
