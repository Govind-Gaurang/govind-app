export const C = { bg: '#0b1220', grid: '#1e293b', text: '#94a3b8', up: '#22c55e', down: '#ef4444', sma: '#38bdf8', ema: '#f59e0b', bb: '#a78bfa', cross: '#cbd5e1' };
export const PAD = { l: 4, r: 62, t: 8, b: 22 };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const fmt = (v) => (Number.isFinite(v) ? v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
export const fmtVol = (v) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 2 }).format(v || 0);

export function drawChart(a) {
  const { canvas, W, H, view, candles, disp, data, ind, styleKey, marks, tool, hover, axisFmt, n } = a;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { start, count } = view;
  const plotW = Math.max(1, W - PAD.l - PAD.r);
  const step = plotW / count;
  const i0 = Math.max(0, Math.floor(start));
  const i1 = Math.min(n - 1, Math.ceil(start + count));
  const subs = [ind.rsi && 'rsi', ind.macd && 'macd'].filter(Boolean);
  const gap = 8;
  const inner = H - PAD.t - PAD.b;
  const subH = subs.length ? Math.max(60, Math.round(inner * 0.18)) : 0;
  const mainH = Math.max(100, inner - subs.length * (subH + gap));
  const mainBot = PAD.t + mainH;
  const volH = Math.round(mainH * 0.16);
  const axisBot = H - PAD.b;

  let pMin = Infinity;
  let pMax = -Infinity;
  let vMax = 0;
  for (let i = i0; i <= i1; i++) {
    pMin = Math.min(pMin, disp[i].low);
    pMax = Math.max(pMax, disp[i].high);
    vMax = Math.max(vMax, candles[i].volume || 0);
    if (ind.bb && data.bb.up[i] != null) {
      pMax = Math.max(pMax, data.bb.up[i]);
      pMin = Math.min(pMin, data.bb.lo[i]);
    }
  }
  vMax = vMax || 1;
  const pad = (pMax - pMin) * 0.08 || pMax * 0.01 || 1;
  pMax += pad;
  pMin -= pad + (pMax - pMin) * 0.1;

  const px = (i) => PAD.l + (i - start + 0.5) * step;
  const yP = (v) => PAD.t + ((pMax - v) / (pMax - pMin)) * mainH;
  const yVol = (v) => mainBot - (v / vMax) * volH;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.font = '11px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1;

  for (let k = 0; k <= 5; k++) {
    const price = pMin + ((pMax - pMin) / 5) * k;
    const y = Math.round(yP(price)) + 0.5;
    ctx.strokeStyle = C.grid;
    ctx.beginPath();
    ctx.moveTo(PAD.l, y);
    ctx.lineTo(PAD.l + plotW, y);
    ctx.stroke();
    ctx.fillStyle = C.text;
    ctx.textAlign = 'left';
    ctx.fillText(fmt(price), PAD.l + plotW + 6, y);
  }

  const poly = (arr, color, w = 1.5) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    let s = false;
    for (let i = i0; i <= i1; i++) {
      const v = arr[i];
      if (v == null) {
        s = false;
        continue;
      }
      if (!s) {
        ctx.moveTo(px(i), yP(v));
        s = true;
      } else ctx.lineTo(px(i), yP(v));
    }
    ctx.stroke();
    ctx.lineWidth = 1;
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(PAD.l, PAD.t, plotW, mainH);
  ctx.clip();

  const bw = Math.max(1, Math.min(18, step * 0.7));
  const lineLike = styleKey === 'line' || styleKey === 'area';
  if (lineLike) {
    const closes = disp.map((c) => c.close);
    if (styleKey === 'area') {
      const g = ctx.createLinearGradient(0, PAD.t, 0, mainBot);
      g.addColorStop(0, 'rgba(56,189,248,.35)');
      g.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(px(i0), mainBot);
      for (let i = i0; i <= i1; i++) ctx.lineTo(px(i), yP(closes[i]));
      ctx.lineTo(px(i1), mainBot);
      ctx.closePath();
      ctx.fill();
    }
    poly(closes, '#38bdf8', 2);
  }
  for (let i = i0; i <= i1; i++) {
    const c = disp[i];
    const up = c.close >= c.open;
    const col = up ? C.up : C.down;
    const x = px(i);
    const vy = yVol(candles[i].volume || 0);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = col;
    ctx.fillRect(x - bw / 2, vy, bw, mainBot - vy);
    ctx.globalAlpha = 1;
    if (lineLike) continue;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    const xr = Math.round(x) + 0.5;
    if (styleKey === 'bars') {
      const t = Math.max(2, bw / 2);
      ctx.beginPath();
      ctx.moveTo(xr, yP(c.high));
      ctx.lineTo(xr, yP(c.low));
      ctx.moveTo(xr - t, yP(c.open));
      ctx.lineTo(xr, yP(c.open));
      ctx.moveTo(xr, yP(c.close));
      ctx.lineTo(xr + t, yP(c.close));
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(xr, yP(c.high));
      ctx.lineTo(xr, yP(c.low));
      ctx.stroke();
      const top = yP(Math.max(c.open, c.close));
      const h = Math.max(1, yP(Math.min(c.open, c.close)) - top);
      if (styleKey === 'hollow' && up) ctx.strokeRect(x - bw / 2 + 0.5, top, Math.max(1, bw - 1), h);
      else ctx.fillRect(x - bw / 2, top, bw, h);
    }
  }
  if (ind.bb) {
    poly(data.bb.up, C.bb, 1);
    poly(data.bb.mid, 'rgba(167,139,250,.6)', 1);
    poly(data.bb.lo, C.bb, 1);
  }
  if (ind.sma) poly(data.sma, C.sma);
  if (ind.ema) poly(data.ema, C.ema);
  if (ind.st) {
    ctx.lineWidth = 2;
    for (let i = Math.max(i0, 1); i <= i1; i++) {
      const p = data.st[i - 1];
      const q = data.st[i];
      if (!p || !q || p.up !== q.up) continue;
      ctx.strokeStyle = q.up ? C.up : C.down;
      ctx.beginPath();
      ctx.moveTo(px(i - 1), yP(p.v));
      ctx.lineTo(px(i), yP(q.v));
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }
  if (ind.pivot && data.pivots) {
    Object.entries(data.pivots).forEach(([k, v]) => {
      if (v < pMin || v > pMax) return;
      const col = k === 'P' ? '#facc15' : k[0] === 'R' ? '#fb7185' : '#4ade80';
      ctx.strokeStyle = col;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD.l, yP(v));
      ctx.lineTo(PAD.l + plotW, yP(v));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.textAlign = 'left';
      ctx.fillText(`${k} ${fmt(v)}`, PAD.l + 4, yP(v) - 7);
    });
  }
  if (ind.patterns) {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = i0; i <= i1; i++) {
      const m = data.pat[i];
      if (!m) continue;
      ctx.fillStyle = m.bull === true ? C.up : m.bull === false ? C.down : '#facc15';
      ctx.fillText(m.label, px(i), m.bull === true ? yP(disp[i].low) + 11 : yP(disp[i].high) - 8);
    }
    ctx.font = '11px system-ui, sans-serif';
  }

  marks.hlines.forEach((p) => {
    ctx.strokeStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(PAD.l, yP(p));
    ctx.lineTo(PAD.l + plotW, yP(p));
    ctx.stroke();
  });
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  marks.lines.forEach(({ a: p1, b: p2 }) => {
    ctx.beginPath();
    ctx.moveTo(px(p1.i), yP(p1.p));
    ctx.lineTo(px(p2.i), yP(p2.p));
    ctx.stroke();
  });
  ctx.lineWidth = 1;

  const hp = hover ? { i: start + (hover.x - PAD.l) / step - 0.5, p: pMax - ((hover.y - PAD.t) / mainH) * (pMax - pMin) } : null;
  const drawMeasure = (p1, p2) => {
    const x1 = px(p1.i);
    const x2 = px(p2.i);
    const y1 = yP(p1.p);
    const y2 = yP(p2.p);
    const upM = p2.p >= p1.p;
    ctx.fillStyle = upM ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)';
    ctx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    ctx.strokeStyle = upM ? C.up : C.down;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const dp = p2.p - p1.p;
    const txt = `${dp >= 0 ? '+' : ''}${fmt(dp)} (${p1.p ? ((dp / p1.p) * 100).toFixed(2) : '0.00'}%)  ${Math.abs(Math.round(p2.i - p1.i))} bars`;
    const tw = ctx.measureText(txt).width + 12;
    const tx = clamp((x1 + x2) / 2 - tw / 2, PAD.l, PAD.l + plotW - tw);
    const ty = clamp(Math.min(y1, y2) - 22, PAD.t, mainBot - 20);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx, ty, tw, 18);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(txt, tx + 6, ty + 9);
  };
  if (marks.measure) drawMeasure(marks.measure.a, marks.measure.b);
  if (marks.pending) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(px(marks.pending.i), yP(marks.pending.p), 4, 0, Math.PI * 2);
    ctx.fill();
    if (hp && tool === 'trend') {
      ctx.strokeStyle = '#38bdf8';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px(marks.pending.i), yP(marks.pending.p));
      ctx.lineTo(px(hp.i), yP(hp.p));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (hp && tool === 'measure') drawMeasure(marks.pending, hp);
  }
  ctx.restore();

  const last = candles[n - 1];
  const ly = yP(last.close);
  if (ly > PAD.t && ly < mainBot) {
    const col = last.close >= last.open ? C.up : C.down;
    ctx.strokeStyle = col;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD.l, ly);
    ctx.lineTo(PAD.l + plotW, ly);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = col;
    ctx.fillRect(PAD.l + plotW + 1, ly - 9, PAD.r - 2, 18);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(fmt(last.close), PAD.l + plotW + 5, ly);
  }

  const hi = hover && hover.idx < n ? hover.idx : n - 1;
  subs.forEach((kind, k) => {
    const top = mainBot + gap + k * (subH + gap);
    ctx.strokeStyle = C.grid;
    ctx.strokeRect(PAD.l + 0.5, top + 0.5, plotW, subH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.l, top, plotW, subH);
    ctx.clip();
    const sub = (arr, fy, color) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      let s = false;
      for (let i = i0; i <= i1; i++) {
        if (arr[i] == null) {
          s = false;
          continue;
        }
        if (!s) {
          ctx.moveTo(px(i), fy(arr[i]));
          s = true;
        } else ctx.lineTo(px(i), fy(arr[i]));
      }
      ctx.stroke();
    };
    let label = '';
    if (kind === 'rsi') {
      const fy = (v) => top + ((100 - v) / 100) * subH;
      [30, 70].forEach((lv) => {
        ctx.strokeStyle = C.grid;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(PAD.l, fy(lv));
        ctx.lineTo(PAD.l + plotW, fy(lv));
        ctx.stroke();
        ctx.setLineDash([]);
      });
      sub(data.rsi, fy, '#c084fc');
      label = `RSI 14: ${data.rsi[hi] != null ? data.rsi[hi].toFixed(2) : '—'}`;
    } else {
      let lo = Infinity;
      let hg = -Infinity;
      for (let i = i0; i <= i1; i++) {
        [data.macd.line[i], data.macd.signal[i], data.macd.hist[i]].forEach((v) => {
          if (v != null) {
            lo = Math.min(lo, v);
            hg = Math.max(hg, v);
          }
        });
      }
      if (!Number.isFinite(lo)) {
        lo = -1;
        hg = 1;
      }
      lo = Math.min(lo, 0);
      hg = Math.max(hg, 0);
      const fy = (v) => top + ((hg - v) / (hg - lo || 1)) * subH;
      for (let i = i0; i <= i1; i++) {
        const h = data.macd.hist[i];
        if (h == null) continue;
        ctx.fillStyle = h >= 0 ? 'rgba(34,197,94,.6)' : 'rgba(239,68,68,.6)';
        ctx.fillRect(px(i) - bw / 2, Math.min(fy(0), fy(h)), bw, Math.max(1, Math.abs(fy(h) - fy(0))));
      }
      sub(data.macd.line, fy, '#38bdf8');
      sub(data.macd.signal, fy, '#f59e0b');
      const ml = data.macd.line[hi];
      const ms = data.macd.signal[hi];
      label = `MACD: ${ml != null ? ml.toFixed(2) : '—'}  Signal: ${ms != null ? ms.toFixed(2) : '—'}`;
    }
    ctx.restore();
    ctx.fillStyle = C.text;
    ctx.textAlign = 'left';
    ctx.fillText(label, PAD.l + 6, top + 10);
  });

  ctx.fillStyle = C.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (let k = 0; k < 4; k++) {
    const idx = Math.round(i0 + ((i1 - i0) * (k + 0.5)) / 4);
    ctx.fillText(axisFmt.format(new Date(candles[idx].time)), px(idx), H - 6);
  }
  ctx.textBaseline = 'middle';

  if (hover && hover.idx < n) {
    const x = px(hover.idx);
    const y = clamp(hover.y, PAD.t, axisBot);
    ctx.strokeStyle = C.cross;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, PAD.t);
    ctx.lineTo(x, axisBot);
    ctx.moveTo(PAD.l, y);
    ctx.lineTo(PAD.l + plotW, y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (y <= mainBot) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(PAD.l + plotW + 1, y - 9, PAD.r - 2, 18);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(fmt(pMax - ((y - PAD.t) / mainH) * (pMax - pMin)), PAD.l + plotW + 5, y);
    }
  }

  return { pMin, pMax, mainH, mainBot, axisBot };
}
