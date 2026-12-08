'use client';

import { useMemo } from 'react';

const W = 900;
const H = 420;
const P = { top: 24, right: 64, bottom: 40, left: 64 };

function sma(values, period) {
  const out = [];
  for (let i = period - 1; i < values.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += values[j];
    out.push(sum / period);
  }
  return out;
}

export default function CandleChart({ candles, symbol }) {
  const c = useMemo(() => {
    if (!candles?.length) return null;

    const hi = Math.max(...candles.map((k) => k.high));
    const lo = Math.min(...candles.map((k) => k.low));
    const pad = (hi - lo) * 0.08 || hi * 0.01 || 1;
    const min = lo - pad;
    const max = hi + pad;

    const pw = W - P.left - P.right;
    const ph = H - P.top - P.bottom;
    const step = candles.length > 1 ? pw / (candles.length - 1) : pw;
    const bw = Math.max(1.5, Math.min(14, step * 0.62));
    const x = (i) => P.left + i * step;
    const y = (v) => P.top + ((max - v) / (max - min)) * ph;

    const closes = candles.map((k) => k.close);
    const path = (arr, offset) =>
      arr.length > 1
        ? arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i + offset)},${y(v)}`).join(' ')
        : '';

    const grid = Array.from({ length: 5 }, (_, i) => min + ((max - min) / 4) * i);

    return {
      x, y, bw, grid,
      p20: path(sma(closes, 20), 19),
      p50: path(sma(closes, 50), 49)
    };
  }, [candles]);

  if (!c) return null;

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', minWidth: 520, height: 'auto' }}
        role="img"
        aria-label={`Candlestick chart for ${symbol}`}
      >
        <rect width={W} height={H} fill="#0f172a" rx="12" />

        {c.grid.map((g) => (
          <g key={g}>
            <line x1={P.left} x2={W - P.right} y1={c.y(g)} y2={c.y(g)} stroke="#334155" />
            <text x={W - P.right + 8} y={c.y(g) + 4} fill="#94a3b8" fontSize="12">
              {g.toFixed(2)}
            </text>
          </g>
        ))}

        {candles.map((k, i) => {
          const up = k.close >= k.open;
          const color = up ? '#22c55e' : '#ef4444';
          const top = c.y(Math.max(k.open, k.close));
          const bottom = c.y(Math.min(k.open, k.close));
          return (
            <g key={k.time}>
              <line x1={c.x(i)} x2={c.x(i)} y1={c.y(k.high)} y2={c.y(k.low)} stroke={color} />
              <rect
                x={c.x(i) - c.bw / 2}
                y={top}
                width={c.bw}
                height={Math.max(1, bottom - top)}
                fill={color}
              />
            </g>
          );
        })}

        {c.p20 && <path d={c.p20} fill="none" stroke="#38bdf8" strokeWidth="2" />}
        {c.p50 && <path d={c.p50} fill="none" stroke="#f59e0b" strokeWidth="2" />}

        <text x={P.left} y={H - 12} fill="#94a3b8" fontSize="12">
          {new Date(candles[0].time).toLocaleDateString('en-IN')}
        </text>
        <text x={W - P.right} y={H - 12} fill="#94a3b8" fontSize="12" textAnchor="end">
          {new Date(candles[candles.length - 1].time).toLocaleDateString('en-IN')}
        </text>
      </svg>
      <p style={{ color: '#64748B', fontSize: 10.5, margin: '4px 0 0' }}>
        <span style={{ color: '#38bdf8' }}>■</span> SMA 20 &nbsp;
        <span style={{ color: '#f59e0b' }}>■</span> SMA 50
      </p>
    </div>
  );
}
