'use client';

import { useEffect, useRef, useState } from 'react';

const input = { width: '100%', boxSizing: 'border-box', padding: '14px 12px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 16, outline: 'none', background: '#fff', color: '#0F172A' };

export default function TravelStopsSearch({ mode, label, placeholder, value, onChange }) {
  const [text, setText] = useState(value ? value.title : '');
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ctrl = useRef(null);
  const timer = useRef(null);
  const blurTimer = useRef(null);

  useEffect(() => {
    setText(value ? value.title : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, value?.id]);

  function search(term) {
    clearTimeout(timer.current);
    ctrl.current?.abort();
    timer.current = setTimeout(async () => {
      const c = new AbortController();
      ctrl.current = c;
      setBusy(true);
      setError('');
      try {
        const res = await fetch(`/api/travel/places?mode=${mode}&term=${encodeURIComponent(term)}`, { signal: c.signal });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.error || 'Search failed.');
        const list = Array.isArray(d.items) ? d.items : [];
        setItems(mode === 'FLIGHT' ? list.filter((i) => i.kind === 'airport') : list);
      } catch (e) {
        if (e.name !== 'AbortError') {
          setItems([]);
          setError(e.message || 'Search failed.');
        }
      }
      setBusy(false);
    }, term.length < 2 ? 0 : 250);
  }

  function onType(e) {
    const v = e.target.value;
    setText(v);
    if (value) onChange(null);
    setOpen(true);
    search(v.trim());
  }

  function pick(item) {
    setText(item.title);
    setOpen(false);
    onChange(item);
  }

  return (
    <div style={{ position: 'relative' }}>
      <label style={{ display: 'block', fontSize: 13, color: '#475569', marginBottom: 4 }}>{label}</label>
      <input
        value={text}
        onChange={onType}
        onFocus={() => { clearTimeout(blurTimer.current); setOpen(true); search(text.trim()); }}
        onBlur={() => { blurTimer.current = setTimeout(() => setOpen(false), 150); }}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-label={label}
        style={{ ...input, borderColor: value ? '#16A34A' : '#CBD5E1' }}
      />
      {open && (
        <div role="listbox" style={{ position: 'absolute', zIndex: 20, left: 0, right: 0, top: '100%', marginTop: 4, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 8px 24px rgba(15,23,42,.15)', maxHeight: 280, overflowY: 'auto' }}>
          {busy && <div style={{ padding: 12, fontSize: 13, color: '#64748B' }}>Searching…</div>}
          {!busy && error && <div style={{ padding: 12, fontSize: 13, color: '#B91C1C' }}>{error}</div>}
          {!busy && !error && items.length === 0 && <div style={{ padding: 12, fontSize: 13, color: '#64748B' }}>{mode === 'FLIGHT' ? 'No airports found.' : 'No places found.'}</div>}
          {items.map((it) => (
            <div key={it.id} role="option" tabIndex={0} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)} onKeyDown={(e) => e.key === 'Enter' && pick(it)} style={{ padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{it.kind === 'airport' ? '✈️ ' : it.kind === 'bus' ? '🚌 ' : '🏨 '}{it.title}</div>
              {it.subtitle && <div style={{ fontSize: 12, color: '#64748B' }}>{it.subtitle}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
