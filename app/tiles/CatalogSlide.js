'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, T, SPEECH, matchTile } from './lib';
import TileCard from './TileCard';
import RoomModal from './RoomModal';
import AddToHouseModal from './AddToHouseModal';
import WholeHouse3DModal from './WholeHouse3DModal';
import { useHousePlan, SHORTLIST_MAX } from './housePlanStore';
import { arr } from './itemUtils';
import { IconSearch, IconMic } from './Icons';

const QUICK = new Array('2x4', '2x2', '4x2', '12x18', '600x1200', 'High-Glossy', 'Carving', 'Double Charge', 'Full-Body', 'Matt', 'Satin', 'Rustic', '3D', 'Bathroom', 'Kitchen', 'Hall', 'Staircase', 'Parking');

function factoryOf(p) {
  const f = (p && p.tile_factories) || {};
  return { ...f, id: p ? p.factory_id : undefined, name: f.name || f.business_name || '', business_name: f.business_name || f.name || '' };
}

export default function CatalogSlide({ lang, country }) {
  const t = T[lang] || T.en;
  const house = useHousePlan();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [layout, setLayout] = useState('single');
  const [room, setRoom] = useState(null);
  const [listening, setListening] = useState(false);
  const [limit, setLimit] = useState(24);
  const [addItem, setAddItem] = useState(null);
  const [houseOpen, setHouseOpen] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    supabase.from('tile_products')
      .select('*, tile_factories(name, business_name, cluster), tile_skus(*), tile_media(*)')
      .limit(600)
      .then(({ data }) => {
        setProducts(data || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!note) return undefined;
    const id = setTimeout(() => setNote(''), 2600);
    return () => clearTimeout(id);
  }, new Array(note));

  const shown = useMemo(() => arr(products).filter((p) => matchTile(p, q)), new Array(products, q));
  const shortlistArr = arr(house.shortlist);
  const isShortlisted = (p) => shortlistArr.some((x) => String(x.id) === String(p.id) && x.design_code === (p.design_code || ''));

  function toggleShortlist(p) {
    if (isShortlisted(p)) {
      house.removeFromShortlist({ id: p.id, design_code: p.design_code || '' });
      setNote('Removed from Sample Tray (' + Math.max(0, shortlistArr.length - 1) + '/' + SHORTLIST_MAX + ').');
      return;
    }
    const res = house.addToShortlist(p, factoryOf(p));
    if (res === 'full') { setNote('Sample Tray is full (' + SHORTLIST_MAX + '/' + SHORTLIST_MAX + '). Remove one sample first.'); return; }
    setNote('Added to Sample Tray (' + (shortlistArr.length + 1) + '/' + SHORTLIST_MAX + ').');
  }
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

  const act = { flex: 1, minHeight: 40, padding: '8px 6px', borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: 'pointer' };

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
        <button type="button" onClick={() => setHouseOpen(true)}
          style={{ width: '100%', marginTop: 8, minHeight: 42, padding: '9px 12px', borderRadius: 22, border: '2px solid #14110c', background: GOLD, color: '#14110c', fontWeight: 900, fontSize: 13, cursor: 'pointer', boxShadow: '0 3px 10px rgba(0,0,0,.25)' }}>
          My 3D House ({house.totals.rooms} {house.totals.rooms === 1 ? 'Room' : 'Rooms'}) | Samples {shortlistArr.length}/{SHORTLIST_MAX}
        </button>
        {note ? <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: '#14110c', color: GOLD, fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{note}</div> : null}
      </div>

      {loading && <p style={{ textAlign: 'center', color: '#888' }}>Loading...</p>}
      {!loading && !shown.length && <p style={{ textAlign: 'center', color: '#888' }}>{t.none}</p>}
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))' }}>
        {shown.slice(0, limit).map((p) => {
          const on = isShortlisted(p);
          return (
            <div key={p.id}>
              <TileCard p={p} layout={layout} lang={lang} country={country} onTry={() => setRoom(p)} />
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button type="button" onClick={() => toggleShortlist(p)}
                  style={on
                    ? { ...act, background: '#fff3ee', color: '#9a2f1f', border: '1.5px solid #c9503c' }
                    : { ...act, background: '#14110c', color: GOLD, border: '1px solid ' + GOLD }}>
                  {on ? 'Remove Sample' : '+ Shortlist Sample'}
                </button>
                <button type="button" onClick={() => setAddItem(p)}
                  style={{ ...act, background: '#fff', color: '#14110c', border: '1.5px solid #14110c' }}>
                  + Add to House
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 24)}
          style={{ display: 'block', margin: '16px auto', padding: '10px 24px', borderRadius: 20, border: 'none', background: '#14110c', color: GOLD, fontWeight: 700, cursor: 'pointer' }}>
          {t.more}
        </button>
      )}
      {room && <RoomModal product={room} onClose={() => setRoom(null)} />}
      {addItem ? (
        <AddToHouseModal
          item={addItem}
          factory={factoryOf(addItem)}
          onClose={() => setAddItem(null)}
          onOpenHouse={() => { setAddItem(null); setHouseOpen(true); }}
          onSaved={() => setNote('Saved to My 3D House.')}
        />
      ) : null}
      {houseOpen ? <WholeHouse3DModal onClose={() => setHouseOpen(false)} /> : null}
    </div>
  );
}
