'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { SegmentScreen } from '../../components/BrokerPanels';
import AccountFundsPanel from '../../components/AccountFundsPanel';
import CandleChart from './CandleChart';

const CHART_RANGES = ['1D', '5D', '1M', '3M', '6M', '1Y'];

export default function StocksPage() {
  const [nav, setNav] = useState('HOME');
  const [cat, setCat] = useState('Stocks');
  const [items, setItems] = useState([]);
  const [extra, setExtra] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('1');
  const [orders, setOrders] = useState([]);
  const [funds, setFunds] = useState(0);
  const [api, setApi] = useState({ broker: 'Govind NSE/BSE', apiKey: 'gdrOQaHH', clientId: '', mpin: '', totp: '' });

  const [chartRange, setChartRange] = useState('3M');
  const [quoteData, setQuoteData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartErr, setChartErr] = useState('');
  const [studyText, setStudyText] = useState('');
  const [studyLoading, setStudyLoading] = useState(false);
  const [studyErr, setStudyErr] = useState('');
  const abortRef = useRef(null);
  useEffect(() => {
    const load = () => fetch('/api/stocks').then((r) => r.json()).then((d) => d.items?.length && setItems(d.items)).catch(() => {});
    load();
    const iv = setInterval(load, 4000);
    try {
      setOrders(JSON.parse(localStorage.getItem('govind_stock_orders') || '[]'));
      const f = localStorage.getItem('govind_demat_funds');
      if (f) setFunds(Number(f));
    } catch {}
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) return setExtra([]);
    const t = setTimeout(() => fetch(`/api/scrip?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => setExtra(d.list || [])).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [q]);

  const runStockStudy = useCallback(async (stockSym, qData) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStudyLoading(true);
    setStudyText('');
    setStudyErr('');

    const context = qData ? JSON.stringify({
      symbol: qData.symbol,
      price: qData.regularMarketPrice,
      previousClose: qData.previousClose,
      changePercent: qData.changePercent,
      range: qData.range,
      recentCandles: (qData.candles || []).slice(-60)
    }) : '';

    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'STOCKS',
          prompt: `Educational research for Indian stock ${stockSym}: chart patterns, support/resistance levels, and fundamentals.`,
          context
        }),
        signal: ctrl.signal
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let full = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          try {
            const ev = JSON.parse(t.slice(5).trim());
            if (ev.error) setStudyErr(ev.error);
            if (ev.text) {
              full += ev.text;
              setStudyText(full);
            }
          } catch {}
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') setStudyErr(e.message || 'Study unavailable.');
    } finally {
      if (abortRef.current === ctrl) setStudyLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sel) {
      setQuoteData(null);
      setStudyText('');
      return;
    }
    let cancelled = false;
    const rawSym = String(sel.sym || sel.name || '').replace(/\.NS$|\.BO$/i, '').trim().toUpperCase();
    (async () => {
      setChartLoading(true);
      setChartErr('');
      try {
        const res = await fetch(`/api/stock-quote?symbol=${encodeURIComponent(rawSym)}&range=${chartRange}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Chart unavailable');
        if (!cancelled) {
          setQuoteData(data);
          runStockStudy(rawSym, data);
        }
      } catch (e) {
        if (!cancelled) {
          setChartErr(e.message);
          runStockStudy(rawSym, null);
        }
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, [sel, chartRange, runStockStudy]);

  async function connectAngel() {
    const res = await (await fetch('/api/broker', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...api, action: 'connect' }) })).json();
    alert(res.ok ? '✅ ' + res.msg : '⚠️ ' + res.msg);
  }

  async function sendOrder(side, sym, price, n) {
    const c = Math.max(1, Number(n || 1));
    const cost = Math.round(price * c);
    if (side.includes('BUY') && cost > funds) return alert(`⚠️ Insufficient Funds (₹${funds.toLocaleString('en-IN')}). Add Funds in Account!`);
    const res = await (await fetch('/api/broker', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...api, action: 'order', symbol: sym, qty: c, side }) })).json();
    const nextF = side.includes('BUY') ? funds - cost : funds + cost;
    setFunds(nextF); localStorage.setItem('govind_demat_funds', String(nextF));
    const next = [{ id: Date.now(), side, name: sym, qty: c, price, status: res.msg }, ...orders];
    setOrders(next); localStorage.setItem('govind_stock_orders', JSON.stringify(next));
    alert(`⚡ ${res.msg}`);
  }

  function updateFunds(add, rawAmt) {
    const v = Math.max(100, Number(rawAmt || 0));
    if (!add && v > funds) return alert('Insufficient Balance!');
    const nextF = add ? funds + v : funds - v;
    setFunds(nextF); localStorage.setItem('govind_demat_funds', String(nextF));
    alert(add ? `✅ ₹${v.toLocaleString('en-IN')} Added via Govind Bank / UPI!` : `✅ ₹${v.toLocaleString('en-IN')} Withdrawn to Bank!`);
  }

  function clearHistory() {
    setOrders([]); setFunds(0);
    localStorage.removeItem('govind_stock_orders'); localStorage.removeItem('govind_demat_funds');
    alert('✅ History & Demo Balance Cleared!');
  }
  const combined = [...extra, ...items.filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()))];
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 70 }}>
      <header style={{ background: '#fff', padding: 10, borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 6 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 9px', borderRadius: 7, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>←</a>
        <input placeholder="Search 5,000+ NSE/BSE Stocks (Zomato, IRCTC, MRF)..." value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: '6px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11 }} />
        <span onClick={() => setNav('ACCOUNT')} style={{ background: '#DCFCE7', color: '#14532D', padding: '5px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>🟢 NSE Live</span>
      </header>
      <div style={{ display: 'flex', gap: 5, overflowX: 'auto', background: '#fff', padding: '7px 10px', borderBottom: '1px solid #E2E8F0' }}>
        {['Stocks', 'F&O', 'Mutual Funds ₹10', 'Commodity', 'FD'].map((c) => <span key={c} onClick={() => { setCat(c); setNav('HOME'); setSel(null); }} style={{ padding: '5px 10px', borderRadius: 12, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 'bold', background: cat === c && nav === 'HOME' ? '#2563EB' : '#F1F5F9', color: cat === c && nav === 'HOME' ? '#fff' : '#334155', cursor: 'pointer' }}>{c}</span>)}
      </div>
      <div style={{ padding: 10, fontSize: 12 }}>
        {nav === 'ACCOUNT' ? <AccountFundsPanel funds={funds} updateFunds={updateFunds} api={api} setApi={setApi} connectAngel={connectAngel} /> : nav === 'ORDERS' || nav === 'PORTFOLIO' ? (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}><b>{nav === 'PORTFOLIO' ? '💼 Live Portfolio Holdings' : '📋 Exchange Order Book'}</b>{orders.length > 0 ? <button onClick={clearHistory} style={{ padding: '3px 7px', background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: 6, fontSize: 10 }}>Clear</button> : null}</p>
            {orders.length === 0 ? <p style={{ color: '#64748B', fontSize: 11 }}>No orders placed yet.</p> : orders.map((o) => <div key={o.id} style={{ borderTop: '1px solid #E2E8F0', padding: '7px 0', display: 'flex', justifyContent: 'space-between' }}><div><b style={{ color: o.side.includes('BUY') ? '#16A34A' : '#DC2626' }}>{o.side}</b> <b>{o.name}</b> × {o.qty}<br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{o.status}</small></div><b>₹{(o.price * o.qty).toLocaleString('en-IN')}</b></div>)}
          </div>
        ) : sel ? (
          <div>
            <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 9 }}>
              <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}><button onClick={() => setSel(null)} style={{ padding: '4px 9px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>← Back</button><b style={{ fontSize: 14 }}>{sel.name}</b><b style={{ color: sel.diff >= 0 ? '#16A34A' : '#DC2626' }}>₹{sel.price.toLocaleString('en-IN')} ({sel.pct}%)</b></p>
              <input type="number" placeholder="Quantity *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}><button onClick={() => sendOrder('BUY', sel.name, sel.price, qty)} style={{ padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button><button onClick={() => sendOrder('SELL', sel.name, sel.price, qty)} style={{ padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL</button></div>
            </div>

            <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 10, marginBottom: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <b style={{ fontSize: 12, color: '#FACC15' }}>📊 Live Candlestick Chart ({sel.name})</b>
                <div style={{ display: 'flex', gap: 3 }}>
                  {CHART_RANGES.map((r) => (
                    <button key={r} onClick={() => setChartRange(r)} style={{ padding: '2px 6px', borderRadius: 5, border: 'none', background: chartRange === r ? '#2563EB' : '#1E293B', color: '#fff', fontSize: 9.5, fontWeight: 'bold' }}>{r}</button>
                  ))}
                </div>
              </div>
              {chartLoading && <div style={{ padding: 12, textAlign: 'center', color: '#94A3B8', fontSize: 11 }}>Loading live chart...</div>}
              {chartErr && <div style={{ color: '#FCA5A5', fontSize: 10.5, padding: 6 }}>{chartErr}</div>}
              {quoteData && <CandleChart candles={quoteData.candles} symbol={quoteData.symbol} />}
            </div>

            <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <b style={{ fontSize: 12.5, color: '#1E3A8A' }}>📑 Chart Pattern &amp; Fundamental Study</b>
                <button onClick={() => runStockStudy(String(sel.sym || sel.name).replace(/\.NS$|\.BO$/i, ''), quoteData)} disabled={studyLoading} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#F1F5F9', fontSize: 10, fontWeight: 'bold' }}>
                  {studyLoading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>
              {studyLoading && !studyText && <div style={{ color: '#64748B', fontSize: 11 }}>Analyzing price candles, support &amp; resistance...</div>}
              {studyErr && <div style={{ color: '#DC2626', fontSize: 11 }}>{studyErr}</div>}
              {studyText && <div style={{ whiteSpace: 'pre-wrap', fontSize: 11.5, lineHeight: 1.6, color: '#1E293B' }}>{studyText}</div>}
              <div style={{ marginTop: 8, padding: 7, background: '#FEF3C7', borderRadius: 7, fontSize: 9.5, color: '#78350F' }}>
                SEBI Disclaimer: Educational research only, not investment advice. Consult a SEBI-registered adviser before investing.
              </div>
            </div>
          </div>
        ) : cat !== 'Stocks' ? <SegmentScreen cat={cat} onOrder={sendOrder} /> : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {combined.map((x) => <div key={x.sym} onClick={() => setSel(x)} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 9, cursor: 'pointer' }}><b style={{ fontSize: 11.5 }}>{x.name}</b><br /><b style={{ fontSize: 13.5 }}>₹{x.price.toLocaleString('en-IN')}</b> <small style={{ color: x.diff >= 0 ? '#16A34A' : '#DC2626', fontWeight: 'bold', fontSize: 9.5 }}>{x.diff >= 0 ? `+${x.pct}%` : `${x.pct}%`}</small></div>)}
          </div>
        )}
      </div>
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #CBD5E1', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '6px 0', textAlign: 'center', fontSize: 9.5 }}>
        {[['HOME', '🏠'], ['WATCHLIST', '⭐'], ['PORTFOLIO', '💼'], ['ORDERS', '📋'], ['ACCOUNT', '👤']].map(([k, ic]) => <div key={k} onClick={() => { setNav(k); setSel(null); }} style={{ color: nav === k ? '#2563EB' : '#64748B', fontWeight: nav === k ? 'bold' : 'normal', cursor: 'pointer' }}><span style={{ fontSize: 15, display: 'block' }}>{ic}</span>{k}</div>)}
      </nav>
    </main>
  );
}
