import crypto from 'crypto';

export const BASE = 'https://angelone.in';
const COOKIE = 'angel_session';

export const TF = {
  '1m': { angel: 'ONE_MINUTE', days: 5, ms: 60000, count: 90, yahoo: ['5d', '1m'] },
  '5m': { angel: 'FIVE_MINUTE', days: 20, ms: 300000, count: 90, yahoo: ['1mo', '5m'] },
  '15m': { angel: 'FIFTEEN_MINUTE', days: 60, ms: 900000, count: 90, yahoo: ['1mo', '15m'] },
  '30m': { angel: 'THIRTY_MINUTE', days: 90, ms: 1800000, count: 90, yahoo: ['1mo', '30m'] },
  '1H': { angel: 'ONE_HOUR', days: 180, ms: 3600000, count: 90, yahoo: ['3mo', '60m'] },
  '1D': { angel: 'ONE_DAY', days: 730, ms: 86400000, count: 120, yahoo: ['1y', '1d'] },
  '1W': { angel: 'ONE_DAY', days: 1825, ms: 604800000, count: 100, weekly: true, yahoo: ['5y', '1wk'] }
};

export const jsonError = (message, status = 500, extra = {}) => Response.json({ error: message, ...extra }, { status });

export function generateTotp(secret) {
  const clean = String(secret || '').replace(/\s+/g, '').toUpperCase();
  if (!clean) return '';
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of clean) {
    const val = alphabet.indexOf(ch);
    if (val >= 0) bits += val.toString(2).padStart(5, '0');
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  const key = Buffer.from(bytes);
  const epoch = Math.floor(Date.now() / 1000 / 30);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(epoch));
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    1000000;
  return String(code).padStart(6, '0');
}

export function angelHeaders(request, jwt) {
  const ip = (request.headers.get('x-forwarded-for') || '127.0.0.1').split(',')[0].trim();
  const h = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-UserType': 'USER',
    'X-SourceID': 'WEB',
    'X-ClientLocalIP': process.env.ANGEL_LOCAL_IP || '192.168.1.1',
    'X-ClientPublicIP': ip,
    'X-MACAddress': process.env.ANGEL_MAC || '00:00:00:00:00:00',
    'X-PrivateKey': String(process.env.ANGEL_API_KEY || '').trim()
  };
  if (jwt) h.Authorization = `Bearer ${jwt}`;
  return h;
}

export async function angelCall(request, path, { method = 'GET', body, jwt } = {}) {
  if (!process.env.ANGEL_API_KEY) return { ok: false, status: 500, message: 'ANGEL_API_KEY is not set in Vercel.' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(BASE + path, {
      method,
      headers: angelHeaders(request, jwt),
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
      cache: 'no-store'
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    if (!json) return { ok: false, status: res.status || 502, message: `Angel One returned non-JSON (HTTP ${res.status})` };
    const failed = json.status === false || json.status === 'false' || json.success === false;
    if (failed) {
      const code = json.errorcode ? ` (${json.errorcode})` : '';
      return { ok: false, status: res.status >= 400 ? res.status : 400, message: `${json.message || 'Angel One error'}${code}`, errorcode: json.errorcode };
    }
    return { ok: true, status: 200, data: json.data };
  } catch (e) {
    return { ok: false, status: 504, message: e?.name === 'AbortError' ? 'Angel One timed out.' : `Network error: ${e?.message || 'unknown'}` };
  } finally {
    clearTimeout(timer);
  }
}
let cachedAutoSession = null;
let lastAuthError = '';

export function getLastAngelError() {
  return lastAuthError;
}

export async function getActiveSession(request) {
  const cookieSess = readSession(request);
  if (cookieSess?.j) return cookieSess;

  if (cachedAutoSession?.j && Date.now() - cachedAutoSession.t < 4 * 3600 * 1000) {
    return cachedAutoSession;
  }

  const clientId = String(process.env.ANGEL_CLIENT_ID || '').trim().toUpperCase();
  const mpin = String(process.env.ANGEL_MPIN || '').trim();
  const secret = String(process.env.ANGEL_TOTP_SECRET || '').trim();
  if (!clientId || !mpin || !secret) {
    lastAuthError = `Missing env vars: ${!clientId ? 'ANGEL_CLIENT_ID ' : ''}${!mpin ? 'ANGEL_MPIN ' : ''}${!secret ? 'ANGEL_TOTP_SECRET' : ''}`.trim();
    return null;
  }

  const totp = generateTotp(secret);
  const r = await angelCall(request, '/rest/auth/angelbroking/user/v1/loginByPassword', {
    method: 'POST',
    body: { clientcode: clientId, password: mpin, totp }
  });
  if (r.ok && r.data?.jwtToken) {
    lastAuthError = '';
    cachedAutoSession = { j: r.data.jwtToken, f: r.data.feedToken || '', c: clientId, t: Date.now() };
    return cachedAutoSession;
  }
  lastAuthError = r.message || 'Angel One login rejected.';
  return null;
}

export function readSession(request) {
  try {
    const v = request.cookies.get(COOKIE)?.value;
    return v ? JSON.parse(Buffer.from(v, 'base64url').toString('utf8')) : null;
  } catch { return null; }
}

export function writeSession(res, s) {
  res.cookies.set(COOKIE, Buffer.from(JSON.stringify(s)).toString('base64url'), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 6 * 3600
  });
}

export function clearSession(res) {
  cachedAutoSession = null;
  res.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
}

const KNOWN = {
  'NIFTY 50': { exchange: 'NSE', symbol: 'NIFTY 50', tradingsymbol: 'Nifty 50', token: '99926000' },
  'BANK NIFTY': { exchange: 'NSE', symbol: 'BANK NIFTY', tradingsymbol: 'Nifty Bank', token: '99926009' },
  'SENSEX': { exchange: 'BSE', symbol: 'SENSEX', tradingsymbol: 'SENSEX', token: '99919000' },
  'TCS': { exchange: 'NSE', symbol: 'TCS', tradingsymbol: 'TCS-EQ', token: '11536' },
  'RELIANCE': { exchange: 'NSE', symbol: 'RELIANCE', tradingsymbol: 'RELIANCE-EQ', token: '2885' },
  'HDFCBANK': { exchange: 'NSE', symbol: 'HDFCBANK', tradingsymbol: 'HDFCBANK-EQ', token: '1333' },
  'INFY': { exchange: 'NSE', symbol: 'INFY', tradingsymbol: 'INFY-EQ', token: '1594' },
  'ICICIBANK': { exchange: 'NSE', symbol: 'ICICIBANK', tradingsymbol: 'ICICIBANK-EQ', token: '4963' },
  'SBIN': { exchange: 'NSE', symbol: 'SBIN', tradingsymbol: 'SBIN-EQ', token: '3045' },
  'ITC': { exchange: 'NSE', symbol: 'ITC', tradingsymbol: 'ITC-EQ', token: '1660' },
  'BHARTIARTL': { exchange: 'NSE', symbol: 'BHARTIARTL', tradingsymbol: 'BHARTIARTL-EQ', token: '10604' },
  'MARUTI': { exchange: 'NSE', symbol: 'MARUTI', tradingsymbol: 'MARUTI-EQ', token: '10999' },
  'ADANIENT': { exchange: 'NSE', symbol: 'ADANIENT', tradingsymbol: 'ADANIENT-EQ', token: '25' },
  'TATAMOTORS': { exchange: 'NSE', symbol: 'TATAMOTORS', tradingsymbol: 'TATAMOTORS-EQ', token: '3456' }
};
const instCache = new Map();

export async function resolveInstrument(request, symbol, jwt) {
  const sym = String(symbol).toUpperCase().replace(/\.(NS|BO)$/, '').replace(/-EQ$/, '').trim();
  if (instCache.has(sym)) return instCache.get(sym);
  if (KNOWN[sym]) {
    instCache.set(sym, KNOWN[sym]);
    return KNOWN[sym];
  }
  if (jwt) {
    const r = await angelCall(request, '/rest/secure/angelbroking/order/v1/searchScrip', { method: 'POST', jwt, body: { exchange: 'NSE', searchscrip: sym } });
    if (r.ok && Array.isArray(r.data)) {
      const hit = r.data.find((x) => x.tradingsymbol === `${sym}-EQ`) || r.data.find((x) => String(x.tradingsymbol || '').startsWith(sym) && /-EQ$/.test(x.tradingsymbol));
      if (hit?.symboltoken) {
        const v = { exchange: 'NSE', symbol: sym, tradingsymbol: hit.tradingsymbol, token: String(hit.symboltoken) };
        instCache.set(sym, v);
        return v;
      }
    }
  }
  return null;
}

export const istStamp = (ms) => new Date(ms + 19800000).toISOString().slice(0, 16).replace('T', ' ');
export const dayKey = (t) => Math.floor((t + 19800000) / 86400000);

export function aggregateWeekly(cs) {
  const wk = (t) => Math.floor((dayKey(t) + 3) / 7);
  const out = [];
  let cur = null;
  let key = null;
  for (const c of cs) {
    const k = wk(c.time);
    if (k !== key) {
      if (cur) out.push(cur);
      cur = { ...c };
      key = k;
    } else {
      cur.high = Math.max(cur.high, c.high);
      cur.low = Math.min(cur.low, c.low);
      cur.close = c.close;
      cur.volume += c.volume;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function summarize(symbol, tf, candles) {
  const n = candles.length;
  const last = candles[n - 1];
  let prevClose = n > 1 ? candles[n - 2].close : last.close;
  if (tf !== '1D' && tf !== '1W') {
    const k = dayKey(last.time);
    for (let i = n - 2; i >= 0; i--) {
      if (dayKey(candles[i].time) !== k) {
        prevClose = candles[i].close;
        break;
      }
    }
  }
  const change = last.close - prevClose;
  return { symbol, exchange: 'NSE', currency: 'INR', regularMarketPrice: last.close, previousClose: prevClose, change, changePercent: prevClose ? (change / prevClose) * 100 : 0, interval: tf, tf, candles };
}
