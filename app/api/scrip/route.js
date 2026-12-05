import { NextResponse } from 'next/server';

export async function GET(req) {
  const q = new URL(req.url).searchParams.get('q') || '';
  if (q.trim().length < 2) return NextResponse.json({ list: [] });
  try {
    const r = await fetch(`https://yahoo.com{encodeURIComponent(q)}&quotesCount=8&newsCount=0`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const d = await r.json();
    const nse = (d.quotes || []).filter((x) => x.symbol?.endsWith('.NS') || x.symbol?.endsWith('.BO') || x.symbol?.startsWith('^'));
    const list = await Promise.all(nse.slice(0, 6).map(async (item) => {
      try {
        const cr = await fetch(`https://yahoo.com{encodeURIComponent(item.symbol)}?interval=1d&range=2d`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const cd = await cr.json();
        const m = cd?.chart?.result?.[0]?.meta || {};
        const price = Number(m.regularMarketPrice || 0);
        const prev = Number(m.chartPreviousClose || price || 1);
        const diff = Number((price - prev).toFixed(2));
        return { sym: item.symbol, name: item.shortname || item.symbol.replace('.NS', ''), seg: item.symbol.endsWith('.BO') ? 'BSE' : 'NSE', price, diff, pct: Number(((diff / prev) * 100).toFixed(2)) };
      } catch {
        return null;
      }
    }));
    return NextResponse.json({ list: list.filter((x) => x && x.price > 0) });
  } catch {
    return NextResponse.json({ list: [] });
  }
}
