import { NextResponse } from 'next/server';

const LIST = [
  ['^NSEI', 'NIFTY 50', 'Index', 24852.40, 142.80],
  ['^BSESN', 'SENSEX', 'Index', 81745.10, 468.25],
  ['^NSEBANK', 'BANK NIFTY', 'Index', 52910.25, 315.40],
  ['RELIANCE.NS', 'Reliance Ind.', 'NSE', 1318.50, 18.40],
  ['TCS.NS', 'TCS Ltd.', 'NSE', 4185.00, 42.15],
  ['HDFCBANK.NS', 'HDFC Bank', 'NSE', 1764.80, -9.20],
  ['TATAMOTORS.NS', 'Tata Motors', 'NSE', 842.30, 15.60],
  ['INFY.NS', 'Infosys Ltd.', 'NSE', 1892.45, 24.10],
  ['SBIN.NS', 'SBI Bank', 'NSE', 836.90, 11.25],
  ['ADANIENT.NS', 'Adani Ent.', 'NSE', 2514.00, 48.50],
  ['GC=F', 'Gold 24K (10g)', 'MCX', 78450.00, 320.00],
  ['BTC-USD', 'Bitcoin (24x7)', 'Crypto', 8425000, 125000]
];

export async function GET() {
  const out = await Promise.all(LIST.map(async ([sym, name, seg, fbPrice, fbDiff]) => {
    try {
      const r = await fetch(`https://yahoo.com{encodeURIComponent(sym)}?interval=1d&range=5d`, { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 60 } });
      const d = await r.json();
      const meta = d?.chart?.result?.[0]?.meta || {};
      const price = Number(meta.regularMarketPrice || fbPrice);
      const prev = Number(meta.chartPreviousClose || meta.previousClose || (price - fbDiff) || 1);
      const diff = Number((price - prev).toFixed(2));
      return { sym, name, seg, price, diff, pct: Number(((diff / prev) * 100).toFixed(2)) };
    } catch {
      return { sym, name, seg, price: fbPrice, diff: fbDiff, pct: Number(((fbDiff / fbPrice) * 100).toFixed(2)) };
    }
  }));
  return NextResponse.json({ items: out, updated: new Date().toLocaleTimeString('en-IN') });
}
