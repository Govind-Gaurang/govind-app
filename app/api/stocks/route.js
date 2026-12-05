import { NextResponse } from 'next/server';

const SYMS = [
  ['^NSEI', 'NIFTY 50'],
  ['^BSESN', 'SENSEX'],
  ['^NSEBANK', 'BANK NIFTY'],
  ['RELIANCE.NS', 'Reliance Ind.'],
  ['TCS.NS', 'TCS Ltd.'],
  ['HDFCBANK.NS', 'HDFC Bank'],
  ['TATAMOTORS.NS', 'Tata Motors'],
  ['INFY.NS', 'Infosys Ltd.']
];

export async function GET() {
  const out = [];
  for (const [sym, name] of SYMS) {
    try {
      const r = await fetch(`https://yahoo.com{encodeURIComponent(sym)}?interval=1d&range=1d`, { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 60 } });
      const d = await r.json();
      const meta = d?.chart?.result?.[0]?.meta || {};
      const price = Number(meta.regularMarketPrice || 0);
      const prev = Number(meta.previousClose || price || 1);
      const diff = Number((price - prev).toFixed(2));
      out.push({ sym, name, price, diff, pct: Number(((diff / prev) * 100).toFixed(2)) });
    } catch {
      out.push({ sym, name, price: 0, diff: 0, pct: 0 });
    }
  }
  return NextResponse.json({ items: out, updated: new Date().toLocaleTimeString('en-IN') });
}
