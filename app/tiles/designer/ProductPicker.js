'use client';

import { useEffect, useMemo, useState } from 'react';
import { C } from '../../../lib/tiles/theme';

let cache = null;

export default function ProductPicker({ value, onPick, allowNone, noneLabel }) {
  const [items, setItems] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (cache) return;
    fetch('/api/tiles/catalog')
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(typeof j.error === 'string' ? j.error : 'Could not load tiles');
        cache = j.items || [];
        setItems(cache);
        setLoading(false);
      })
      .catch((e) => {
        setErr(e.message);
        setLoading(false);
      });
  }, []);

  const list = useMemo(() => {
    const t = q.toLowerCase().replace(/\s*[x×]\s*/g, 'x').split(/\s+/).filter(Boolean);
    return items.filter((p) => {
      const hay = `${p.name} ${p.size?.label || p.size_code} ${p.finish} ${p.body_type || ''} ${p.factory?.business_name || ''}`
        .toLowerCase()
        .replace(/\s*[x×]\s*/g, 'x');
      return t.every((x) => hay.includes(x));
    });
  }, [items, q]);

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search tiles by name, size, finish..."
        style={{ width: '100%', boxSizing: 'border-box', padding: 10, border: `1px solid ${C.line}`, borderRadius: 10, fontSize: 13.5, fontFamily: 'inherit', marginBottom: 8 }}
      />
      {loading && <p style={{ color: C.sub, fontSize: 12.5 }}>Loading Morbi tiles...</p>}
      {err && <p style={{ color: C.red, fontSize: 12.5 }}>{err}</p>}
      {!loading && !err && list.length === 0 && <p style={{ color: C.sub, fontSize: 12.5 }}>No tiles uploaded yet.</p>}

      <div className="mt-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, scrollbarWidth: 'none' }}>
        {allowNone && (
          <button
            type="button"
            onClick={() => onPick(null)}
            style={{ flex: '0 0 auto', width: 82, border: `2px solid ${!value ? C.red : C.line}`, borderRadius: 12, background: '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, fontWeight: 700, padding: 6 }}
          >
            {noneLabel || 'None'}
          </button>
        )}
        {list.map((p) => {
          const on = value && value.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p)}
              style={{ flex: '0 0 auto', width: 86, padding: 0, border: `2px solid ${on ? C.red : C.line}`, borderRadius: 12, overflow: 'hidden', background: '#fff', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}
            >
              {p.faces?.[0] && <img src={p.faces[0]} alt={p.name} style={{ width: '100%', height: 82, objectFit: 'cover', display: 'block' }} />}
              <div style={{ padding: '4px 6px 6px' }}>
                <div style={{ fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div style={{ fontSize: 10, color: C.sub }}>{p.size?.label || p.size_code}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
