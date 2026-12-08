'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const C = {
  bg: '#0b1220',
  grid: '#1e293b',
  text: '#94a3b8',
  up: '#22c55e',
  down: '#ef4444',
  sma20: '#38bdf8',
  sma50: '#f59e0b',
  cross: '#cbd5e1'
};

const PAD = { l: 4, r: 62, t: 10, b: 22 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function smaSeries(closes, p) {
  const out = new Array(closes.length).fill(null);
  let sum = 0;
  for (let i = 0; i < closes.length; i++) {
    sum += closes[i];
    if (i >= p) sum -= closes[i - p];
    if (i >= p - 1) out[i] = sum / p;
  }
  return out;
}

const fmtPrice = (v) => (Number.isFinite(v) ? v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
const fmtVol = (v) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 2 }).format(v || 0);

export default function CandleChart({ candles = [], symbol = '', interval = '1d', height = 460 }) {
  const n = candles.length;
  const intraday = /m$|h$/.test(interval) && interval !== '1mo';

  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef({ startX: 0, lastX: 0, moved: false, pinch: 0, mid: 0 });
  const viewRef = useRef({ start: 0, count: 1 });

  const [width, setWidth] = useState(0);
  const [view, setViewState] = useState({ start: 0, count: 1 });
  const [hover, setHover] = useState(null);
  const [mode, setMode] = useState('pan');

  const closes = useMemo(() => candles.map((c) => c.close), [candles]);
  const sma20 = useMemo(() => smaSeries(closes, 20), [closes]);
  const sma50 = useMemo(() => smaSeries(closes, 50), [closes]);

  const dateFmt = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: intraday ? undefined : '2-digit',
        hour: intraday ? '2-digit' : undefined,
        minute: intraday ? '2-digit' : undefined,
        hour12: false
      }),
    [intraday]
  );
  const fullFmt = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: intraday ? '2-digit' : undefined,
        minute: intraday ? '2-digit' : undefined,
        hour12: false
      }),
    [intraday]
  );

  const applyView = useCallback(
    (start, count) => {
      if (!n) return;
      const minCount = Math.min(10, n);
      const c = clamp(count, minCount, n);
      const s = clamp(start, 0, n - c);
      viewRef.current = { start: s, count: c };
      setViewState({ start: s, count: c });
    },
    [n]
  );

  useEffect(() => {
    if (!n) return;
    const count = Math.min(n, 90);
    viewRef.current = { start: n - count, count };
    setViewState({ start: n - count, count });
    setHover(null);
  }, [candles, n]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomAt = useCallback(
    (factor, frac) => {
      const v = viewRef.current;
      const nc = clamp(v.count * factor, Math.min(10, n), n);
      const anchor = v.start + frac * v.count;
      applyView(anchor - frac * nc, nc);
    },
    [applyView, n]
  );

  const panBy = useCallback(
    (candlesDelta) => {
      const v = viewRef.current;
      applyView(v.start + candlesDelta, v.count);
    },
    [applyView]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const plotW = rect.width - PAD.l - PAD.r;
      const frac = clamp((e.clientX - rect.left - PAD.l) / plotW, 0, 1);
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const v = viewRef.current;
        panBy((e.deltaX / plotW) * v.count);
      } else {
        zoomAt(e.deltaY > 0 ? 1.12 : 1 / 1.12, frac);
      }
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [zoomAt, panBy]);

  const geometry = useCallback(() => {
    const plotW = Math.max(1, width - PAD.l - PAD.r);
    const inner = height - PAD.t - PAD.b;
    const volH = Math.round(inner * 0.2);
    const gap = 8;
    const priceH = inner - volH - gap;
    return { plotW, volH, gap, priceH, step: plotW / view.count };
  }, [width, height, view.count]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !n || !width) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { plotW, volH, gap, priceH, step } = geometry();
    const { start, count } = view;
    const i0 = Math.max(0, Math.floor(start));
    const i1 = Math.min(n - 1, Math.ceil(start + count));

    let pMin = Infinity;
    let pMax = -Infinity;
    let vMax = 0;
    for (let i = i0; i <= i1; i++) {
      const c = candles[i];
      pMin = Math.min(pMin, c.low);
      pMax = Math.max(pMax, c.high);
      vMax = Math.max(vMax, c.volume || 0);
    }
    const pad = (pMax - pMin) * 0.08 || pMax * 0.01 || 1;
    pMin -= pad;
    pMax += pad;
    vMax = vMax || 1;

    const xOf = (i) => PAD.l + (i - start + 0.5) * step;
    const yP = (v) => PAD.t + ((pMax - v) / (pMax - pMin)) * priceH;
    const yV = (v) => PAD.t + priceH + gap + volH - (v / vMax) * volH;

    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, width, height);
    ctx.font = '11px system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = C.grid;
    ctx.fillStyle = C.text;
    ctx.lineWidth = 1;
    ctx.textAlign = 'left';
    for (let k = 0; k <= 5; k++) {
      const price = pMin + ((pMax - pMin) / 5) * k;
      const y = Math.round(yP(price)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(PAD.l, y);
      ctx.lineTo(PAD.l + plotW, y);
      ctx.stroke();
      ctx.fillText(fmtPrice(price), PAD.l + plotW + 6, y);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.l, 0, plotW, height);
    ctx.clip();

    const bodyW = Math.max(1, Math.min(18, step * 0.7));
    for (let i = i0; i <= i1; i++) {
      const c = candles[i];
      const up = c.close >= c.open;
      const col = up ? C.up : C.down;
      const x = xOf(i);
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, yP(c.high));
      ctx.lineTo(Math.round(x) + 0.5, yP(c.low));
      ctx.stroke();
      const top = yP(Math.max(c.open, c.close));
      const bot = yP(Math.min(c.open, c.close));
      ctx.fillRect(x - bodyW / 2, top, bodyW, Math.max(1, bot - top));
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x - bodyW / 2, yV(c.volume || 0), bodyW, PAD.t + priceH + gap + volH - yV(c.volume || 0));
      ctx.globalAlpha = 1;
    }

    const drawLine = (series, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      let started = false;
      for (let i = i0; i <= i1; i++) {
        if (series[i] == null) continue;
        const x = xOf(i);
        const y = yP(series[i]);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.lineWidth = 1;
    };
    drawLine(sma20, C.sma20);
    drawLine(sma50, C.sma50);
    ctx.restore();
    const last = candles[n - 1];
    const ly = yP(last.close);
    if (ly > PAD.t && ly < PAD.t + priceH) {
      const col = last.close >= last.open ? C.up : C.down;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(PAD.l, ly);
      ctx.lineTo(PAD.l + plotW, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.fillRect(PAD.l + plotW + 1, ly - 9, PAD.r - 2, 18);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(fmtPrice(last.close), PAD.l + plotW + 5, ly);
    }

    ctx.fillStyle = C.text;
    ctx.textBaseline = 'alphabetic';
    for (let k = 0; k < 4; k++) {
      const idx = Math.round(i0 + ((i1 - i0) * (k + 0.5)) / 4);
      const x = xOf(idx);
      ctx.textAlign = 'center';
      ctx.fillText(dateFmt.format(new Date(candles[idx].time)), x, height - 6);
    }
    ctx.textBaseline = 'middle';

    if (hover && hover.idx >= 0 && hover.idx < n) {
      const x = xOf(hover.idx);
      const y = clamp(hover.y, PAD.t, PAD.t + priceH + gap + volH);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.cross;
      ctx.beginPath();
      ctx.moveTo(x, PAD.t);
      ctx.lineTo(x, PAD.t + priceH + gap + volH);
      ctx.moveTo(PAD.l, y);
      ctx.lineTo(PAD.l + plotW, y);
      ctx.stroke();
      ctx.setLineDash([]);
      if (y <= PAD.t + priceH) {
        const price = pMax - ((y - PAD.t) / priceH) * (pMax - pMin);
        ctx.fillStyle = '#334155';
        ctx.fillRect(PAD.l + plotW + 1, y - 9, PAD.r - 2, 18);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(fmtPrice(price), PAD.l + plotW + 5, y);
      }
    }
  }, [candles, n, width, height, view, hover, geometry, sma20, sma50, dateFmt]);

  const posOf = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const hoverAt = (x, y) => {
    const { step } = geometry();
    const v = viewRef.current;
    const idx = clamp(Math.floor(v.start + (x - PAD.l) / step), 0, n - 1);
    setHover({ idx, y });
  };

  const onPointerDown = (e) => {
    e.stopPropagation();
    if (!n) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const p = posOf(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      g.pinch = Math.abs(a.x - b.x) || 1;
      g.mid = (a.x + b.x) / 2;
      g.moved = true;
    } else {
      g.startX = p.x;
      g.lastX = p.x;
      g.moved = false;
      if (e.pointerType !== 'mouse' && mode === 'cross') hoverAt(p.x, p.y);
    }
  };

  const onPointerMove = (e) => {
    e.stopPropagation();
    if (!n) return;
    const p = posOf(e);
    const g = gesture.current;
    const { plotW } = geometry();
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, p);

    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.abs(a.x - b.x) || 1;
      const mid = (a.x + b.x) / 2;
      const frac = clamp((mid - PAD.l) / plotW, 0, 1);
      zoomAt(g.pinch / dist, frac);
      const v = viewRef.current;
      panBy(-((mid - g.mid) / plotW) * v.count);
      g.pinch = dist;
      g.mid = mid;
      return;
    }

    if (e.pointerType === 'mouse') {
      if (e.buttons & 1) {
        const v = viewRef.current;
        if (Math.abs(p.x - g.startX) > 3) g.moved = true;
        panBy(-((p.x - g.lastX) / plotW) * v.count);
        g.lastX = p.x;
      } else hoverAt(p.x, p.y);
      return;
    }

    if (!pointers.current.has(e.pointerId)) return;
    if (mode === 'cross') { hoverAt(p.x, p.y); return; }
    if (Math.abs(p.x - g.startX) > 6) g.moved = true;
    if (g.moved) {
      const v = viewRef.current;
      panBy(-((p.x - g.lastX) / plotW) * v.count);
    }
    g.lastX = p.x;
  };

  const onPointerUp = (e) => {
    e.stopPropagation();
    const p = posOf(e);
    const g = gesture.current;
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (wasSingle && e.pointerType !== 'mouse' && mode === 'pan' && !g.moved) hoverAt(p.x, p.y);
    if (pointers.current.size === 1) {
      const rest = [...pointers.current.values()][0];
      g.lastX = rest.x;
      g.startX = rest.x;
    }
  };

  const onPointerCancel = (e) => { pointers.current.delete(e.pointerId); };
  const onPointerLeave = (e) => { if (e.pointerType === 'mouse') setHover(null); };

  const idx = hover ? hover.idx : n - 1;
  const cur = n ? candles[idx] : null;
  const prev = idx > 0 ? candles[idx - 1] : null;
  const chg = cur && prev ? cur.close - prev.close : 0;
  const chgPct = cur && prev && prev.close ? (chg / prev.close) * 100 : 0;
  const upColor = cur && cur.close >= cur.open ? C.up : C.down;

  const btn = { padding: '7px 10px', minWidth: 36, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#e2e8f0', fontSize: 13, cursor: 'pointer' };

  if (!n) return null;

  return (
    <div style={{ width: '100%', minWidth: 0 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', fontSize: 11, color: C.text, padding: '4px 2px', minHeight: 32 }}>
        <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{symbol}</span>
        <span>{fullFmt.format(new Date(cur.time))}</span>
        <span>O <b style={{ color: upColor }}>{fmtPrice(cur.open)}</b></span>
        <span>H <b style={{ color: upColor }}>{fmtPrice(cur.high)}</b></span>
        <span>L <b style={{ color: upColor }}>{fmtPrice(cur.low)}</b></span>
        <span>C <b style={{ color: upColor }}>{fmtPrice(cur.close)}</b></span>
        <span>Vol <b style={{ color: '#e2e8f0' }}>{fmtVol(cur.volume)}</b></span>
        {prev && (
          <span style={{ color: chg >= 0 ? C.up : C.down }}>
            {chg >= 0 ? '+' : ''}{fmtPrice(chg)} ({chg >= 0 ? '+' : ''}{chgPct.toFixed(2)}%)
          </span>
        )}
      </div>

      <div ref={wrapRef} style={{ width: '100%', borderRadius: 12, overflow: 'hidden', background: C.bg }}>
        <canvas
          ref={canvasRef}
          onContextMenu={(e) => e.preventDefault()}
          style={{ width: '100%', height, display: 'block', touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', WebkitTapHighlightColor: 'transparent', cursor: 'crosshair' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onPointerLeave={onPointerLeave}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, alignItems: 'center' }}>
        <button type="button" style={btn} onClick={() => zoomAt(1 / 1.3, 1)}>＋</button>
        <button type="button" style={btn} onClick={() => zoomAt(1.3, 1)}>－</button>
        <button type="button" style={btn} onClick={() => panBy(-viewRef.current.count * 0.3)}>◀</button>
        <button type="button" style={btn} onClick={() => panBy(viewRef.current.count * 0.3)}>▶</button>
        <button type="button" style={btn} onClick={() => applyView(n - Math.min(n, 90), Math.min(n, 90))}>Reset</button>
        <button type="button" style={btn} onClick={() => applyView(0, n)}>All</button>
        <button type="button" style={{ ...btn, borderColor: mode === 'cross' ? '#0ea5e9' : '#334155', color: mode === 'cross' ? '#bae6fd' : '#e2e8f0' }} onClick={() => setMode((m) => (m === 'pan' ? 'cross' : 'pan'))}>
          Touch: {mode === 'pan' ? 'Drag' : 'Crosshair'}
        </button>
        {hover && <button type="button" style={btn} onClick={() => setHover(null)}>✕</button>}
      </div>

      <p style={{ fontSize: 10.5, color: C.text, marginTop: 6 }}>
        <span style={{ color: C.sma20 }}>■</span> SMA 20 &nbsp;
        <span style={{ color: C.sma50 }}>■</span> SMA 50 &nbsp;•&nbsp; Pinch to zoom, drag to scroll, tap for values.
      </p>
    </div>
  );
}
