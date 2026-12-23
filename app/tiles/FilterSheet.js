'use client';

import { useEffect, useMemo, useState } from 'react';
import { C } from '../../lib/tiles/theme';
import { IconClose, IconCheck } from './Icons';

export const EMPTY_FILTERS = {
  sizes: [],
  finishes: [],
  thick: [],
  bodies: [],
  ready: false,
  rating: false,
  bookmatch: false,
  sort: 'new'
};

const SORTS = [
  ['new', 'Newest first'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['rating', 'Rating: high to low']
];

function Row({ label, count, on, onClick, radio }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        width: '100%',
        padding: '13px 4px',
        background: 'none',
        border: 'none',
        borderBottom: `1px solid ${C.line}`,
        cursor: 'pointer',
        fontFamily: 'inherit',
        textAlign: 'left'
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: radio ? 10 : 6,
          border: `2px solid ${on ? C.red : '#CBD5E1'}`,
          background: on && !radio ? C.red : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: '0 0 auto'
        }}
      >
        {on && (radio ? <span style={{ width: 9, height: 9, borderRadius: 5, background: C.red }} /> : <IconCheck size={13} color="#fff" stroke={3} />)}
      </span>
      <span style={{ flex: 1, fontSize: 14, fontWeight: on ? 800 : 500, color: C.ink }}>{label}</span>
      {count != null && <span style={{ fontSize: 12, color: C.sub }}>{count}</span>}
    </button>
  );
}

export default function FilterSheet({ facets, value, section, onApply, onClose }) {
  const [d, setD] = useState(value);
  const [tab, setTab] = useState(section || 'sort');
  const [shown, setShown] = useState(false);

  const fac = (k) => (facets || []).filter((f) => f.kind === k);
  const thick = useMemo(() => fac('thickness').sort((a, b) => Number(a.key) - Number(b.key)), [facets]);

  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const close = () => {
    setShown(false);
    setTimeout(onClose, 200);
  };

  const tog = (k, v) => setD((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));

  const tabs = [
    ['sort', 'Sort by'],
    ['thick', 'Thickness mm'],
    ['bodies', 'Charge / Type'],
    ['sizes', 'Size'],
    ['finishes', 'Finish'],
    ['more', 'Stock & Rating']
  ];

  const count = (k) => (Array.isArray(d[k]) ? d[k].length : 0);

  const renderBody = () => {
    if (tab === 'sort') return SORTS.map(([k, l]) => <Row key={k} radio label={l} on={d.sort === k} onClick={() => setD({ ...d, sort: k })} />);
    if (tab === 'more') {
      return (
        <>
          <Row label="Ready stock only" on={d.ready} onClick={() => setD({ ...d, ready: !d.ready })} />
          <Row label="Rating 4.0 and above" on={d.rating} onClick={() => setD({ ...d, rating: !d.rating })} />
          <Row label="Bookmatch ready" on={d.bookmatch} onClick={() => setD({ ...d, bookmatch: !d.bookmatch })} />
        </>
      );
    }
    const list = { thick, sizes: fac('size'), finishes: fac('finish'), bodies: fac('body') }[tab] || [];
    if (!list.length) {
      return <p style={{ color: C.sub, fontSize: 13.5, padding: 12 }}>Options appear automatically when Morbi factories upload products.</p>;
    }
    return list.map((f) => <Row key={f.key} label={f.label} count={f.n} on={d[tab].includes(f.key)} onClick={() => tog(tab, f.key)} />);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 960 }}>
      <div onClick={close} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)', opacity: shown ? 1 : 0, transition: 'opacity .2s' }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          maxWidth: 640,
          margin: '0 auto',
          height: '74vh',
          background: '#fff',
          borderRadius: '22px 22px 0 0',
          display: 'flex',
          flexDirection: 'column',
          transform: shown ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform .22s ease-out'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px' }}>
          <b style={{ fontSize: 17 }}>Filters &amp; Sorting</b>
          <button type="button" onClick={close} aria-label="Close" style={{ border: 'none', background: '#EDEDED', width: 32, height: 32, borderRadius: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconClose size={17} />
          </button>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0, borderTop: `1px solid ${C.line}` }}>
          <div style={{ width: '36%', background: '#F7F7F8', overflowY: 'auto' }}>
            {tabs.map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '15px 12px',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 13.5,
                  fontWeight: tab === k ? 800 : 600,
                  background: tab === k ? '#fff' : 'transparent',
                  color: tab === k ? C.red : C.ink,
                  borderLeft: `4px solid ${tab === k ? C.red : 'transparent'}`
                }}
              >
                {l}
                {count(k) > 0 && <span style={{ marginLeft: 5, background: C.red, color: '#fff', borderRadius: 9, fontSize: 10.5, padding: '1px 6px' }}>{count(k)}</span>}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 14px' }}>{renderBody()}</div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px', borderTop: `1px solid ${C.line}` }}>
          <button type="button" onClick={() => setD(EMPTY_FILTERS)} style={{ flex: 1, background: 'none', border: 'none', color: C.sub, fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
            Clear all
          </button>
          <button type="button" onClick={() => { onApply(d); close(); }} style={{ flex: 2, background: C.red, color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontSize: 14.5, fontWeight: 900, cursor: 'pointer' }}>
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
