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
import { Box, Search, Mic, X } from 'lucide-react';

const QUICK = [
  '2x4', '2x2', '4x2', '12x18', '600x1200', 'High-Glossy',
  'Carving', 'Double Charge', 'Full-Body', 'Matt', 'Satin',
  'Rustic', '3D', 'Bathroom', 'Kitchen', 'Hall', 'Staircase', 'Parking',
];

function factoryOf(p) {
  const f = (p && p.tile_factories) || {};
  return {
    ...f,
    id: p ? p.factory_id : undefined,
    name: f.name || f.business_name || '',
    business_name: f.business_name || f.name || '',
  };
}

export default function CatalogSlide({ lang, country, onBuy, onAdd }) {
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
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    supabase
      .from('tile_products')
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
  }, [note]);

  const shown = useMemo(
    () => arr(products).filter((p) => matchTile(p, q)),
    [products, q]
  );

  const shortlistArr = arr(house.shortlist);
  const isShortlisted = (p) =>
    shortlistArr.some(
      (x) => String(x.id) === String(p.id) && x.design_code === (p.design_code || '')
    );

  function toggleShortlist(p) {
    if (isShortlisted(p)) {
      house.removeFromShortlist({ id: p.id, design_code: p.design_code || '' });
      setNote(
        'Removed from Sample Tray (' +
          Math.max(0, shortlistArr.length - 1) +
          '/' +
          SHORTLIST_MAX +
          ').'
      );
      return;
    }

    const res = house.addToShortlist(p, factoryOf(p));

    if (res === 'full') {
      setNote(
        'Sample Tray is full (' +
          SHORTLIST_MAX +
          '/' +
          SHORTLIST_MAX +
          '). Remove one sample first.'
      );
      return;
    }

    setNote(
      'Added to Sample Tray (' + (shortlistArr.length + 1) + '/' + SHORTLIST_MAX + ').'
    );
  }

  const voice = () => {
    const SR =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SR) {
      alert('Voice search not supported in this browser');
      return;
    }

    const r = new SR();
    r.lang = SPEECH[lang] || 'en-IN';
    r.interimResults = false;
    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onresult = (e) =>
      setQ(e.results[0][0].transcript.replace(/s*(by|bai|બાય)s*/gi, 'x'));
    r.start();
  };

  const seg = (k, label) => (
    <button
      key={k}
      type="button"
      onClick={() => setLayout(k)}
      style={{
        flex: 1,
        padding: '8px 4px',
        border: 'none',
        fontSize: 11.5,
        fontWeight: 800,
        cursor: 'pointer',
        background: layout === k ? '#14110c' : '#fff',
        color: layout === k ? GOLD : '#444',
      }}
    >
      {label}
    </button>
  );

  const chip = {
    flexShrink: 0,
    whiteSpace: 'nowrap',
    border: '1px solid #ddd',
    background: '#fff',
    borderRadius: 16,
    padding: '5px 12px',
    fontSize: 11.5,
    fontWeight: 700,
    cursor: 'pointer',
  };

  return (
    <div style={{ padding: '8px 10px 14px', maxWidth: 720, margin: '0 auto' }}>
      {/* Compact search + filter row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setSearchOpen((s) => !s)}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: '10px 12px',
            color: '#64748b',
            fontSize: 12.5,
            textAlign: 'left',
          }}
        >
          <Search size={16} />
          {q || t.search}
        </button>

        <button
          type="button"
          onClick={() => setHouseOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '10px 10px',
            borderRadius: 10,
            border: '1.5px solid #14110c',
            background: GOLD,
            color: '#14110c',
            fontSize: 11,
            fontWeight: 900,
            whiteSpace: 'nowrap',
          }}
        >
          <Box size={15} />
          3D House ({house.totals.rooms})
        </button>
      </div>

      {searchOpen && (
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            padding: 10,
            marginBottom: 8,
            border: '1px solid #e2e8f0',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f8fafc',
              borderRadius: 9,
              paddingLeft: 10,
              border: '1px solid #e2e8f0',
            }}
          >
            <Search size={16} color="#64748b" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setLimit(24);
              }}
              placeholder={t.search}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '10px 8px',
                fontSize: 14,
                background: 'transparent',
              }}
            />
            {q ? (
              <button
                type="button"
                onClick={() => setQ('')}
                style={{
                  border: 0,
                  background: 'none',
                  padding: 8,
                  color: '#64748b',
                }}
              >
                <X size={16} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={voice}
              aria-label="Voice Search"
              style={{
                border: 'none',
                background: listening ? '#dc2626' : '#fff',
                color: listening ? '#fff' : '#14110c',
                padding: '9px 11px',
                borderRadius: 8,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Mic size={18} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              paddingTop: 8,
            }}
          >
            {QUICK.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setQ(q === c ? '' : c);
                  setLimit(24);
                }}
                style={{
                  ...chip,
                  background: q === c ? GOLD : '#fff',
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Layout switcher */}
      <div
        style={{
          display: 'flex',
          borderRadius: 9,
          overflow: 'hidden',
          border: '1px solid #ddd',
          marginBottom: 8,
        }}
      >
        {seg('single', t.single)}
        {seg('bookmatch', t.book)}
        {seg('grid', t.grid)}
      </div>

      {note ? (
        <div
          style={{
            marginBottom: 8,
            padding: '7px 10px',
            borderRadius: 8,
            background: '#14110c',
            color: GOLD,
            fontSize: 12,
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          {note}
        </div>
      ) : null}

      {loading && (
        <p style={{ textAlign: 'center', color: '#888' }}>Loading tiles...</p>
      )}

      {/* Large product cards */}
      {!loading && shown.length > 0 && (
        <div
          style={{
            display: 'grid',
            gap: 12,
            gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))',
          }}
        >
          {shown.slice(0, limit).map((p) => {
            const on = isShortlisted(p);

            return (
              <div key={p.id}>
                <TileCard
                  p={p}
                  layout={layout}
                  lang={lang}
                  country={country}
                  onTry={() => setRoom(p)}
                  onBuy={onBuy}
                  onAdd={onAdd}
                />

                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(p)}
                    style={
                      on
                        ? {
                            flex: 1,
                            minHeight: 36,
                            padding: '7px 6px',
                            borderRadius: 9,
                            fontSize: 11,
                            fontWeight: 800,
                            background: '#fff3ee',
                            color: '#9a2f1f',
                            border: '1.5px solid #c9503c',
                          }
                        : {
                            flex: 1,
                            minHeight: 36,
                            padding: '7px 6px',
                            borderRadius: 9,
                            fontSize: 11,
                            fontWeight: 800,
                            background: '#14110c',
                            color: GOLD,
                            border: '1px solid ' + GOLD,
                          }
                    }
                  >
                    {on ? 'Remove Sample' : '+ Shortlist Sample'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddItem(p)}
                    style={{
                      flex: 1,
                      minHeight: 36,
                      padding: '7px 6px',
                      borderRadius: 9,
                      fontSize: 11,
                      fontWeight: 800,
                      background: '#fff',
                      color: '#14110c',
                      border: '1.5px solid #14110c',
                    }}
                  >
                    + Add to 3D House
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && shown.length === 0 && (
        <div
          style={{
            background: '#fff',
            borderRadius: 14,
            padding: 26,
            textAlign: 'center',
            margin: '10px 0',
            border: '1px solid #e2e8f0',
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              background: '#fff7e6',
              margin: '0 auto 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Search size={24} color={GOLD} />
          </div>
          <b style={{ fontSize: 16 }}>No exact match found</b>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Try another size, finish or clear the search.
          </p>
          <button
            type="button"
            onClick={() => setQ('')}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              border: 0,
              background: '#14110c',
              color: GOLD,
              fontWeight: 800,
            }}
          >
            Show All Tiles
          </button>
        </div>
      )}

      {shown.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + 24)}
          style={{
            display: 'block',
            margin: '16px auto',
            padding: '10px 24px',
            borderRadius: 20,
            border: 'none',
            background: '#14110c',
            color: GOLD,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {t.more}
        </button>
      )}

      {room && <RoomModal product={room} onClose={() => setRoom(null)} />}

      {addItem ? (
        <AddToHouseModal
          item={addItem}
          factory={factoryOf(addItem)}
          onClose={() => setAddItem(null)}
          onOpenHouse={() => {
            setAddItem(null);
            setHouseOpen(true);
          }}
          onSaved={() => setNote('Saved to My 3D House.')}
        />
      ) : null}

      {houseOpen ? (
        <WholeHouse3DModal onClose={() => setHouseOpen(false)} />
      ) : null}
    </div>
  );
}
