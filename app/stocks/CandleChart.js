'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sma, ema, bollinger, rsi, macd, superTrend, heikinAshi, detectPatterns, pivotLevels } from './chartMath';
import { TopBar, LeftBar, BottomBar } from './ChartUI';
import { drawChart, C, PAD, clamp, fmt, fmtVol } from './chartDraw';

const DRAW_TOOLS = ['trend', 'hline', 'measure'];
const EMPTY = { lines: [], hlines: [], pending: null, measure: null };
const DEFAULT_IND = { sma: true, ema: false, bb: false, st: false, rsi: false, macd: false, pivot: false, patterns: false };

export default function CandleChart({ candles = [], symbol = '', timeframe = '1D', onTimeframeChange, onTabChange, onBuy, onSell, height = 460 }) {
  const n = candles.length;
  const rootRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef({ startX: 0, lastX: 0, moved: false, pinch: 0, mid: 0 });
  const viewRef = useRef({ start: 0, count: 1 });
  const lay = useRef({});
  const nativeFs = useRef(false);
  const prev = useRef({ key: '', n: 0 });

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ start: 0, count: 1 });
  const [hover, setHover] = useState(null);
  const [tool, setToolState] = useState('pan');
  const [styleKey, setStyleKey] = useState('candles');
  const [ind, setInd] = useState(DEFAULT_IND);
  const [tf, setTf] = useState(timeframe);
  const [tab, setTab] = useState('chart');
  const [sidebar, setSidebar] = useState(true);
  const [fs, setFs] = useState(false);
  const [marks, setMarks] = useState(EMPTY);

  useEffect(() => setTf(timeframe), [timeframe]);

  const intraday = n > 1 && candles[n - 1].time - candles[n - 2].time < 20 * 3600 * 1000;

  const data = useMemo(() => {
    const closes = candles.map((c) => c.close);
    return {
      sma: sma(closes, 20),
      ema: ema(closes, 50),
      bb: bollinger(closes, 20, 2),
      st: superTrend(candles, 10, 3),
      rsi: rsi(closes, 14),
      macd: macd(closes),
      ha: heikinAshi(candles),
      pat: detectPatterns(candles),
      pivots: pivotLevels(candles, intraday)
    };
  }, [candles, intraday]);

  const disp = styleKey === 'ha' ? data.ha : candles;

  const axisFmt = useMemo(
    () => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: intraday ? undefined : '2-digit', hour: intraday ? '2-digit' : undefined, minute: intraday ? '2-digit' : undefined, hour12: false }),
    [intraday]
  );
  const fullFmt = useMemo(
    () => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: intraday ? '2-digit' : undefined, minute: intraday ? '2-digit' : undefined, hour12: false }),
    [intraday]
  );

  const applyView = useCallback(
    (start, count) => {
      if (!n) return;
      const c = clamp(count, Math.min(10, n), n);
      const s = clamp(start, 0, n - c);
      viewRef.current = { start: s, count: c };
      setView({ start: s, count: c });
    },
    [n]
  );

  useEffect(() => {
    if (!n) return;
    const key = `${symbol}|${tf}|${candles[0].time}`;
    const v = viewRef.current;
    if (prev.current.key !== key) {
      const count = Math.min(n, 90);
      applyView(n - count, count);
      setHover(null);
      setMarks(EMPTY);
    } else if (prev.current.n !== n) {
      const wasEnd = v.start + v.count >= prev.current.n - 0.5;
      applyView(wasEnd ? n - v.count : v.start, v.count);
    }
    prev.current = { key, n };
  }, [candles, n, symbol, tf, applyView]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setSize({ w: Math.floor(el.clientWidth), h: Math.floor(el.clientHeight) });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomAt = useCallback(
    (factor, frac) => {
      const v = viewRef.current;
      const nc = clamp(v.count * factor, Math.min(10, n), n);
      applyView(v.start + frac * v.count - frac * nc, nc);
    },
    [applyView, n]
  );
  const panBy = useCallback((d) => applyView(viewRef.current.start + d, viewRef.current.count), [applyView]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const plotW = rect.width - PAD.l - PAD.r;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) panBy((e.deltaX / plotW) * viewRef.current.count);
      else zoomAt(e.deltaY > 0 ? 1.12 : 1 / 1.12, clamp((e.clientX - rect.left - PAD.l) / plotW, 0, 1));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [zoomAt, panBy]);
  const exitFs = async () => {
    setFs(false);
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
    try { screen.orientation?.unlock?.(); } catch {}
    nativeFs.current = false;
  };
  const toggleFs = async () => {
    if (fs) return exitFs();
    setFs(true);
    try {
      if (rootRef.current?.requestFullscreen) {
        await rootRef.current.requestFullscreen();
        nativeFs.current = true;
      }
    } catch {}
    try { await screen.orientation?.lock?.('landscape'); } catch {}
  };

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && nativeFs.current) {
        nativeFs.current = false;
        setFs(false);
        try { screen.orientation?.unlock?.(); } catch {}
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!fs) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; };
  }, [fs]);

  const setTool = (t) => {
    setToolState((x) => (x === t ? 'pan' : t));
    setMarks((m) => ({ ...m, pending: null }));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !n || !size.w || !size.h) return;
    lay.current = drawChart({ canvas, W: size.w, H: size.h, view, candles, disp, data, ind, styleKey, marks, tool, hover, axisFmt, n });
  }, [size, view, hover, candles, disp, data, ind, styleKey, marks, tool, n, axisFmt]);

  const posOf = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const stepNow = () => Math.max(1, size.w - PAD.l - PAD.r) / viewRef.current.count;
  const hoverAt = (x, y) => {
    const idx = clamp(Math.floor(viewRef.current.start + (x - PAD.l) / stepNow()), 0, n - 1);
    setHover({ idx, x, y });
  };
  const toPoint = (x, y) => {
    const L = lay.current;
    if (!L.mainH || y < PAD.t || y > L.mainBot) return null;
    return { i: viewRef.current.start + (x - PAD.l) / stepNow() - 0.5, p: L.pMax - ((y - PAD.t) / L.mainH) * (L.pMax - L.pMin) };
  };
  const placePoint = (x, y) => {
    const pt = toPoint(x, y);
    if (!pt) return;
    if (tool === 'hline') {
      setMarks((m) => ({ ...m, hlines: [...m.hlines, pt.p] }));
      setToolState('pan');
    } else if (tool === 'trend') {
      setMarks((m) => (m.pending ? { ...m, lines: [...m.lines, { a: m.pending, b: pt }], pending: null } : { ...m, pending: pt }));
      if (marks.pending) setToolState('pan');
    } else if (tool === 'measure') {
      setMarks((m) => (m.pending && !m.measure ? { ...m, measure: { a: m.pending, b: pt }, pending: null } : { ...m, pending: pt, measure: null }));
      if (marks.pending && !marks.measure) setToolState('pan');
    }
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
      if (e.pointerType !== 'mouse' && tool === 'cross') hoverAt(p.x, p.y);
    }
  };

  const onPointerMove = (e) => {
    e.stopPropagation();
    if (!n) return;
    const p = posOf(e);
    const g = gesture.current;
    const plotW = Math.max(1, size.w - PAD.l - PAD.r);
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, p);

    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.abs(a.x - b.x) || 1;
      const mid = (a.x + b.x) / 2;
      zoomAt(g.pinch / dist, clamp((mid - PAD.l) / plotW, 0, 1));
      panBy(-((mid - g.mid) / plotW) * viewRef.current.count);
      g.pinch = dist;
      g.mid = mid;
      return;
    }
    if (e.pointerType === 'mouse') {
      if (e.buttons & 1) {
        if (Math.abs(p.x - g.startX) > 3) g.moved = true;
        panBy(-((p.x - g.lastX) / plotW) * viewRef.current.count);
        g.lastX = p.x;
      } else hoverAt(p.x, p.y);
      return;
    }
    if (!pointers.current.has(e.pointerId)) return;
    if (tool === 'cross') {
      g.moved = true;
      hoverAt(p.x, p.y);
      return;
    }
    if (Math.abs(p.x - g.startX) > 6) g.moved = true;
    if (g.moved) panBy(-((p.x - g.lastX) / plotW) * viewRef.current.count);
    g.lastX = p.x;
  };

  const onPointerUp = (e) => {
    e.stopPropagation();
    const p = posOf(e);
    const g = gesture.current;
    const single = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (single && !g.moved) {
      if (DRAW_TOOLS.includes(tool)) placePoint(p.x, p.y);
      else if (e.pointerType !== 'mouse' && tool === 'pan') hoverAt(p.x, p.y);
    }
    if (pointers.current.size === 1) {
      const rest = [...pointers.current.values()][0];
      g.lastX = rest.x;
      g.startX = rest.x;
    }
  };

  const idx = hover && hover.idx < n ? hover.idx : n - 1;
  const cur = n ? candles[idx] : null;
  const before = idx > 0 ? candles[idx - 1] : null;
  const chg = cur && before ? cur.close - before.close : 0;
  const col = cur && cur.close >= cur.open ? C.up : C.down;
  const pat = n ? data.pat[idx] : null;
  const lastClose = n ? candles[n - 1].close : undefined;
  const hint =
    tool === 'trend' ? (marks.pending ? 'Tap 2nd point' : 'Tap 1st point')
    : tool === 'hline' ? 'Tap a price level'
    : tool === 'measure' ? (marks.pending ? 'Tap end point' : 'Tap start point')
    : tool === 'cross' ? 'Crosshair: move finger'
    : '';

  const rootStyle = fs
    ? { position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', flexDirection: 'column', background: C.bg }
    : { position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', background: C.bg, borderRadius: 12 };

  return (
    <div ref={rootRef} style={rootStyle}>
      <TopBar
        tf={tf}
        onTf={(t) => {
          setTf(t);
          onTimeframeChange?.(t);
        }}
        styleKey={styleKey}
        onStyle={setStyleKey}
        ind={ind}
        onInd={(k) => setInd((s) => ({ ...s, [k]: !s[k] }))}
        fs={fs}
        onFs={toggleFs}
        sidebar={sidebar}
        onSidebar={() => setSidebar((s) => !s)}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 12px', fontSize: 11.5, color: C.text, padding: '6px 8px', minHeight: 32 }}>
        <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{symbol}</span>
        {cur && (
          <>
            <span>{fullFmt.format(new Date(cur.time))}</span>
            <span>O <b style={{ color: col }}>{fmt(cur.open)}</b></span>
            <span>H <b style={{ color: col }}>{fmt(cur.high)}</b></span>
            <span>L <b style={{ color: col }}>{fmt(cur.low)}</b></span>
            <span>C <b style={{ color: col }}>{fmt(cur.close)}</b></span>
            <span>Vol <b style={{ color: '#e2e8f0' }}>{fmtVol(cur.volume)}</b></span>
            {before && (
              <span style={{ color: chg >= 0 ? C.up : C.down }}>
                {chg >= 0 ? '+' : ''}{fmt(chg)} ({before.close ? ((chg / before.close) * 100).toFixed(2) : '0.00'}%)
              </span>
            )}
            {pat && <span style={{ color: '#facc15', fontWeight: 700 }}>{pat.name}</span>}
          </>
        )}
        {hint && <span style={{ color: '#38bdf8', marginLeft: 'auto' }}>{hint}</span>}
      </div>

      <div style={{ display: 'flex', flex: fs ? '1 1 0' : 'none', minHeight: 0 }}>
        {sidebar && (
          <LeftBar
            tool={tool}
            onTool={setTool}
            onZoomIn={() => zoomAt(1 / 1.3, 1)}
            onZoomOut={() => zoomAt(1.3, 1)}
            onClear={() => setMarks(EMPTY)}
          />
        )}
        <div ref={wrapRef} style={{ flex: 1, minWidth: 0, position: 'relative', height: fs ? undefined : height }}>
          <canvas
            ref={canvasRef}
            style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'block', touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', WebkitTapHighlightColor: 'transparent', cursor: 'crosshair' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
            onContextMenu={(e) => e.preventDefault()}
          />
          {!n && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: C.text, fontSize: 14 }}>No chart data</div>}
        </div>
      </div>

      <BottomBar
        tab={tab}
        onTab={(t) => {
          setTab(t);
          onTabChange?.(t);
        }}
        price={lastClose}
        onBuy={() => onBuy?.({ symbol, price: lastClose })}
        onSell={() => onSell?.({ symbol, price: lastClose })}
      />
    </div>
  );
}
