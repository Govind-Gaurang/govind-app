'use client';
import { useState, useEffect } from 'react';
import { SegmentScreen } from '../../components/BrokerPanels';
import AccountFundsPanel from '../../components/AccountFundsPanel';
import StockResearch from './StockResearch';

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
            <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11 }}>
              <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}><button onClick={() => setSel(null)} style={{ padding: '4px 9px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>← Back</button><b style={{ fontSize: 14 }}>{sel.name}</b><b style={{ color: sel.diff >= 0 ? '#16A34A' : '#DC2626' }}>₹{sel.price.toLocaleString('en-IN')} ({sel.pct}%)</b></p>
              <input type="number" placeholder="Quantity *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}><button onClick={() => sendOrder('BUY', sel.name, sel.price, qty)} style={{ padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button><button onClick={() => sendOrder('SELL', sel.name, sel.price, qty)} style={{ padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL</button></div>
            </div>
            <StockResearch stock={sel} />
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
