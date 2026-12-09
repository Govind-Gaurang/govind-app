import { angelCall, getActiveSession, resolveInstrument, TF, istStamp, aggregateWeekly, summarize, jsonError } from '../../../../lib/angel/core';

export const dynamic = 'force-dynamic';

const num = (v) => (v === null || v === undefined || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null);

const INDEX_YAHOO = {
  'NIFTY 50': '^NSEI',
  'NIFTY': '^NSEI',
  'SENSEX': '^BSESN',
  'BANK NIFTY': '^NSEBANK',
  'BANKNIFTY': '^NSEBANK'
};

async function yahooCandles(sym, tf) {
  const [range, interval] = TF[tf].yahoo;
  const ySym = INDEX_YAHOO[sym] || `${sym.replace(/\s+/g, '')}.NS`;
  for (const host of ['https://yahoo.com', 'https://yahoo.com']) {
    try {
      const res = await fetch(`https://${host}/v8/finance/chart/${encodeURIComponent(ySym)}?range=${range}&interval=${interval}&includePrePost=false`, {
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36' },
        cache: 'no-store'
      });
      if (!res.ok) continue;
      const r = (await res.json())?.chart?.result?.[0];
      const ts = r?.timestamp || [];
      const q = r?.indicators?.quote?.[0] || {};
      const out = [];
      for (let i = 0; i < ts.length; i++) {
        const o = num(q.open?.[i]);
        const h = num(q.high?.[i]);
        const l = num(q.low?.[i]);
        const c = num(q.close?.[i]);
        if ([o, h, l, c].includes(null)) continue;
        out.push({ time: ts[i] * 1000, open: o, high: h, low: l, close: c, volume: num(q.volume?.[i]) || 0 });
      }
      if (out.length) return out;
    } catch {}
  }
  throw new Error('No market candles returned');
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const symbol = String(sp.get('symbol') || '').trim().toUpperCase().replace(/\.(NS|BO)$/, '');
  const tf = TF[sp.get('tf')] ? sp.get('tf') : '1D';
  if (!symbol) return jsonError('symbol is required, e.g. TCS.', 400);

  const session = await getActiveSession(request);
  let warning = '';

  if (session?.j) {
    const inst = await resolveInstrument(request, symbol, session.j);
    if (inst) {
      const cfg = TF[tf];
      const now = Date.now();
      const r = await angelCall(request, '/rest/secure/angelbroking/historical/v1/getCandleData', {
        method: 'POST',
        jwt: session.j,
        body: { exchange: inst.exchange, symboltoken: inst.token, interval: cfg.angel, fromdate: istStamp(now - cfg.days * 86400000), todate: istStamp(now) }
      });
      if (r.ok && Array.isArray(r.data) && r.data.length) {
        let candles = r.data
          .map((x) => ({ time: Date.parse(x[0]), open: num(x[1]), high: num(x[2]), low: num(x[3]), close: num(x[4]), volume: num(x[5]) || 0 }))
          .filter((c) => Number.isFinite(c.time) && [c.open, c.high, c.low, c.close].every((v) => v !== null))
          .sort((a, b) => a.time - b.time);
        if (cfg.weekly) candles = aggregateWeekly(candles);
        if (candles.length) return Response.json({ ...summarize(inst.symbol, tf, candles), source: 'angel' });
      }
      warning = r.ok ? 'Angel One returned no candles; showing market feed.' : `Angel One: ${r.message}.`;
    } else warning = `${symbol} token lookup pending; showing market feed.`;
  } else warning = 'Connecting Angel One; showing market feed.';

  try {
    const candles = await yahooCandles(symbol, tf);
    return Response.json({ ...summarize(symbol, tf, candles), source: 'yahoo', warning });
  } catch (e) {
    return jsonError(`${warning} Market fallback failed: ${e?.message || 'unknown error'}`, 502);
  }
}
