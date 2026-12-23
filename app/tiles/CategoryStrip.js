'use client';

import { C, rowStyle } from '../../lib/tiles/theme';

export default function CategoryStrip({ items, value, onChange }) {
  return (
    <div className="mt-hide" style={rowStyle}>
      {(items || []).map((it) => {
        const on = value === it.key;
        return (
          <button
            key={it.key || 'all'}
            type="button"
            onClick={() => onChange(it.key)}
            style={{ flex: '0 0 auto', width: 72, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                margin: '0 auto',
                borderRadius: 17,
                overflow: 'hidden',
                position: 'relative',
                background: on ? C.soft : '#F1F5F9',
                border: `2px solid ${on ? C.red : C.line}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {it.thumb ? (
                <img src={it.thumb} alt={it.label} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                <span style={{ fontSize: 13, fontWeight: 900, color: on ? C.red : '#475569', letterSpacing: 0.3 }}>
                  {it.code || it.label.slice(0, 3).toUpperCase()}
                </span>
              )}
            </div>
            <div
              style={{
                marginTop: 5,
                fontSize: 11.5,
                fontWeight: on ? 800 : 600,
                color: on ? C.red : C.ink,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {it.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}
