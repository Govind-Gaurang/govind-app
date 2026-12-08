export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const YAHOO = 'https://yahoo.com';

const INDEX_MAP = {
  'NIFTY 50': '^NSEI',
  'NIFTY': '^NSEI',
  'SENSEX': '^BSESN',
  'BANK NIFTY': '^NSEBANK',
  'BANKNIFTY': '^NSEBANK',
  'FINNIFTY': 'NIFTY_FIN_SERVICE.NS',
  'INDIA VIX': '^INDIAVIX',
  'GOLD': 'GC=F',
  'SILVER': 'SI=F'
};

const RANGES = {
  '1D': ['1d', '5m'],
  '5D': ['5d', '15m'],
  '1M': ['1mo', '1d'],
  '3M': ['3mo', '1d'],
  '6M': ['6mo', '1d'],
  '1Y': ['1y', '1wk'],
  '5Y': ['5y', '1mo']
};

const num = (v) => (Number.isFinite(Number(v)) && v !== null ? Number(v) : null);

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  let raw = String(searchParams.get('symbol') || '').trim().toUpperCase();
  const rangeKey = searchParams.get('range') || '3M';

  if (!raw) {
    return Response.json({ error: 'Stock symbol required (e.g. TCS).' }, { status: 400 });
  }

  let symbol = INDEX_MAP[raw] || raw;
  if (!symbol.includes('.') && !symbol.startsWith('^') && !symbol.includes('=')) {
    symbol += '.NS';
  }

  const [range, interval] = RANGES[rangeKey] || RANGES['3M'];
  const url = `${YAHOO}/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36'
      },
      cache: 'no-store'
    });
    const text = await res.text();

    if (!res.ok) {
      return Response.json(
        { error: `Market data unavailable for ${raw} (${res.status})` },
        { status: res.status }
      );
    }

    const data = JSON.parse(text);
    const result = data?.chart?.result?.[0];
    if (!result) {
      return Response.json(
        { error: data?.chart?.error?.description || `No data found for ${raw}.` },
        { status: 404 }
      );
    }

    const ts = result.timestamp || [];
    const q = result.indicators?.quote?.[0] || {};
    const meta = result.meta || {};
    const candles = [];

    for (let i = 0; i < ts.length; i++) {
      const open = num(q.open?.[i]);
      const high = num(q.high?.[i]);
      const low = num(q.low?.[i]);
      const close = num(q.close?.[i]);
      if ([open, high, low, close].includes(null)) continue;
      candles.push({ time: ts[i] * 1000, open, high, low, close, volume: num(q.volume?.[i]) || 0 });
    }

    if (!candles.length) {
      return Response.json({ error: `No candle data for ${raw}.` }, { status: 404 });
    }

    const last = candles[candles.length - 1];
    const prev = meta.chartPreviousClose ?? (candles[candles.length - 2] || last).close;
    const price = meta.regularMarketPrice ?? last.close;

    return Response.json({
      symbol: raw,
      exchange: meta.exchangeName || 'NSE',
      currency: meta.currency || 'INR',
      regularMarketPrice: price,
      previousClose: prev,
      change: price - prev,
      changePercent: prev ? ((price - prev) / prev) * 100 : 0,
      range: rangeKey,
      interval,
      candles
    });
  } catch (e) {
    return Response.json(
      { error: `Could not load market data: ${e?.message || 'Unknown error'}` },
      { status: 502 }
    );
  }
}
