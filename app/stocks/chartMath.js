export function sma(values, p) {
  const out = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= p) sum -= values[i - p];
    if (i >= p - 1) out[i] = sum / p;
  }
  return out;
}

export function ema(values, p) {
  const out = new Array(values.length).fill(null);
  const s = values.findIndex((v) => v != null);
  if (s < 0 || values.length - s < p) return out;
  let seed = 0;
  for (let i = s; i < s + p; i++) seed += values[i];
  let prev = seed / p;
  out[s + p - 1] = prev;
  const k = 2 / (p + 1);
  for (let i = s + p; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function bollinger(values, p = 20, k = 2) {
  const mid = sma(values, p);
  const up = new Array(values.length).fill(null);
  const lo = new Array(values.length).fill(null);
  for (let i = p - 1; i < values.length; i++) {
    let v = 0;
    for (let j = i - p + 1; j <= i; j++) {
      const d = values[j] - mid[i];
      v += d * d;
    }
    const sd = Math.sqrt(v / p);
    up[i] = mid[i] + k * sd;
    lo[i] = mid[i] - k * sd;
  }
  return { mid, up, lo };
}

export function rsi(values, p = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= p) return out;
  let g = 0;
  let l = 0;
  for (let i = 1; i <= p; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) g += d;
    else l -= d;
  }
  let ag = g / p;
  let al = l / p;
  out[p] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  for (let i = p + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    ag = (ag * (p - 1) + Math.max(d, 0)) / p;
    al = (al * (p - 1) + Math.max(-d, 0)) / p;
    out[i] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  }
  return out;
}

export function macd(closes, f = 12, s = 26, g = 9) {
  const ef = ema(closes, f);
  const es = ema(closes, s);
  const line = closes.map((_, i) => (ef[i] != null && es[i] != null ? ef[i] - es[i] : null));
  const signal = ema(line, g);
  const hist = line.map((v, i) => (v != null && signal[i] != null ? v - signal[i] : null));
  return { line, signal, hist };
}

export function superTrend(cs, period = 10, mult = 3) {
  const n = cs.length;
  const out = new Array(n).fill(null);
  if (n <= period) return out;
  const tr = cs.map((c, i) =>
    i === 0
      ? c.high - c.low
      : Math.max(c.high - c.low, Math.abs(c.high - cs[i - 1].close), Math.abs(c.low - cs[i - 1].close))
  );
  const atr = new Array(n).fill(null);
  let s = 0;
  for (let i = 0; i < period; i++) s += tr[i];
  atr[period - 1] = s / period;
  for (let i = period; i < n; i++) atr[i] = (atr[i - 1] * (period - 1) + tr[i]) / period;

  let fu = 0;
  let fl = 0;
  let dir = 1;
  for (let i = period - 1; i < n; i++) {
    const c = cs[i];
    const hl = (c.high + c.low) / 2;
    const bu = hl + mult * atr[i];
    const bl = hl - mult * atr[i];
    if (i === period - 1) {
      fu = bu;
      fl = bl;
      dir = c.close >= hl ? 1 : -1;
    } else {
      const pc = cs[i - 1].close;
      const pfu = fu;
      const pfl = fl;
      fu = bu < pfu || pc > pfu ? bu : pfu;
      fl = bl > pfl || pc < pfl ? bl : pfl;
      if (c.close > pfu) dir = 1;
      else if (c.close < pfl) dir = -1;
    }
    out[i] = { v: dir === 1 ? fl : fu, up: dir === 1 };
  }
  return out;
}

export function heikinAshi(cs) {
  const out = [];
  cs.forEach((c, i) => {
    const close = (c.open + c.high + c.low + c.close) / 4;
    const open = i === 0 ? (c.open + c.close) / 2 : (out[i - 1].open + out[i - 1].close) / 2;
    out.push({
      time: c.time,
      open,
      close,
      high: Math.max(c.high, open, close),
      low: Math.min(c.low, open, close),
      volume: c.volume
    });
  });
  return out;
}

export function detectPatterns(cs) {
  const out = new Array(cs.length).fill(null);
  for (let i = 3; i < cs.length; i++) {
    const c = cs[i];
    const p = cs[i - 1];
    const q = cs[i - 2];
    const range = c.high - c.low;
    if (range <= 0) continue;
    const body = Math.abs(c.close - c.open);
    const upper = c.high - Math.max(c.open, c.close);
    const lower = Math.min(c.open, c.close) - c.low;
    const pBody = Math.abs(p.close - p.open);
    const qBody = Math.abs(q.close - q.open);
    const qRange = q.high - q.low;

    if (q.close < q.open && qRange > 0 && qBody >= 0.6 * qRange && pBody <= 0.3 * qBody && c.close > c.open && c.close > (q.open + q.close) / 2) {
      out[i] = { label: 'MS', name: 'Morning Star', bull: true };
    } else if (q.close > q.open && qRange > 0 && qBody >= 0.6 * qRange && pBody <= 0.3 * qBody && c.close < c.open && c.close < (q.open + q.close) / 2) {
      out[i] = { label: 'ES', name: 'Evening Star', bull: false };
    } else if (p.close < p.open && c.close > c.open && c.open <= p.close && c.close >= p.open && body > pBody) {
      out[i] = { label: 'BE', name: 'Bullish Engulfing', bull: true };
    } else if (p.close > p.open && c.close < c.open && c.open >= p.close && c.close <= p.open && body > pBody) {
      out[i] = { label: 'BE', name: 'Bearish Engulfing', bull: false };
    } else if (body > 0 && lower >= 2 * body && upper <= 0.1 * range && c.close < cs[i - 3].close) {
      out[i] = { label: 'H', name: 'Hammer', bull: true };
    } else if (body <= 0.1 * range) {
      out[i] = { label: 'D', name: 'Doji', bull: null };
    }
  }
  return out;
}

export function pivotLevels(cs, intraday) {
  if (cs.length < 2) return null;
  let h;
  let l;
  let c;
  if (intraday) {
    const key = (t) => new Date(t + 19800000).toISOString().slice(0, 10);
    const lastKey = key(cs[cs.length - 1].time);
    let i = cs.length - 1;
    while (i >= 0 && key(cs[i].time) === lastKey) i--;
    if (i < 0) return null;
    const pk = key(cs[i].time);
    h = -Infinity;
    l = Infinity;
    c = cs[i].close;
    for (; i >= 0 && key(cs[i].time) === pk; i--) {
      h = Math.max(h, cs[i].high);
      l = Math.min(l, cs[i].low);
    }
  } else {
    const p = cs[cs.length - 2];
    h = p.high;
    l = p.low;
    c = p.close;
  }
  const P = (h + l + c) / 3;
  return { P, R1: 2 * P - l, S1: 2 * P - h, R2: P + (h - l), S2: P - (h - l), R3: h + 2 * (P - l), S3: l - 2 * (h - P) };
}
