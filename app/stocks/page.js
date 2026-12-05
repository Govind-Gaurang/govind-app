'use client';
import { useState, useEffect } from 'react';

const PRODUCTS = [['📊', 'Stocks'], ['⚡', 'F&O'], ['💰', 'Mutual Funds'], ['🪙', 'Commodity'], ['📢', 'IPO (7)'], ['🏷️', 'OFS'], ['📈', 'ETF'], ['💳', 'Pay Later MTF'], ['🏦', 'FD']];

export default function StocksPage() {
  const [nav, setNav] = useState('HOME');
  const [cat, setCat] = useState('Stocks');
  const [prodOpen, setProdOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('1');
  const [orders, setOrders] = useState([]);
  const [api, setApi] = useState({ broker: 'Angel One SmartAPI', apiKey: '', clientId: '', jwtToken: '', connected: false });

  useEffect(() => {
    fetch('/api/stocks').then((r) => r.json()).then((d) => { if (d.items?.length) { setItems(d.items); setSel(d.items[0]); } });
    try {
      setOrders(JSON.parse(localStorage.getItem('govind_stock_orders') || '[]'));
      const saved = JSON.parse(localStorage.getItem('govind_broker_api') || 'null');
      if (saved) setApi(saved);
    } catch {}
  }, []);

  async function connectBroker() {
    const res = await (await fetch('/api/broker', { method: 'POST', body: JSON.stringify({ ...api, action: 'connect' }) })).json();
    if (!res.ok) return alert(res.msg);
    const next = { ...api, connected: true };
    setApi(next);
    localStorage.setItem('govind_broker_api', JSON.stringify(next));
    alert('✅ ' + res.msg);
  }

  async function sendOrder(side) {
    if (!sel) return;
    const res = await (await fetch('/api/broker', { method: 'POST', body: JSON.stringify({ ...api, action: 'order', symbol: sel.name, qty, side }) })).json();
    const next = [{ id: Date.now(), side, name: sel.name, qty, price: sel.price, status: res.msg }, ...orders];
    setOrders(next);
    localStorage.setItem('govind_stock_orders', JSON.stringify(next));
    alert(`⚡ ${res.msg}`);
  }

  const list = items.filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 70 }}>
      <header style={{ background: '#fff', padding: 10, borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 6 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 8px', borderRadius: 7, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>←</a>
        <span onClick={() => setProdOpen(!prodOpen)} style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '5px 8px', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>❖ Products</span>
        <input placeholder="Search Niftybees, Reliance, Gold..." value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: '6px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5 }} />
        <span onClick={() => setNav('ACCOUNT')} style={{ background: api.connected ? '#DCFCE7' : '#FEF3C7', color: '#111', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>{api.connected ? '🟢 API' : '👤 Link'}</span>
      </header>

      {prodOpen ? (
        <div style={{ background: '#fff', padding: 11, borderBottom: '2px solid #2563EB' }}>
          <b style={{ fontSize: 12, display: 'block', marginBottom: 7 }}>Stocks &amp; Mutual Funds (All Products)</b>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {PRODUCTS.map(([ic, nm]) => <div key={nm} onClick={() => { setCat(nm); setProdOpen(false); }} style={{ padding: 8, background: '#F8FAFC', borderRadius: 9, textAlign: 'center', border: '1px solid #E2E8F0' }}><span style={{ fontSize: 18, display: 'block' }}>{ic}</span><b style={{ fontSize: 10 }}>{nm}</b></div>)}
          </div>
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 5, overflowX: 'auto', background: '#fff', padding: '7px 10px', borderBottom: '1px solid #E2E8F0' }}>
        {['Stocks', 'F&O', 'Mutual Funds ₹10', 'Commodity', 'FD'].map((c) => <span key={c} onClick={() => setCat(c)} style={{ padding: '4px 9px', borderRadius: 12, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 'bold', background: cat === c ? '#2563EB' : '#F1F5F9', color: cat === c ? '#fff' : '#334155' }}>{c}</span>)}
      </div>

      <div style={{ padding: 10, fontSize: 12 }}>
        {nav === 'ACCOUNT' ? (
          <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 12 }}>
            <b style={{ fontSize: 14, color: '#1E3A8A' }}>🔗 Connect Real Broker Trading API</b>
            <p style={{ fontSize: 10.5, color: '#475569', margin: '4px 0 8px' }}>Link your Angel One SmartAPI, DhanHQ, or Upstox API Key to execute live exchange orders directly from Govind.</p>
            <select value={api.broker} onChange={(e) => setApi({ ...api, broker: e.target.value })} style={inp}><option>Angel One SmartAPI</option><option>DhanHQ Live API</option><option>Upstox API v2</option><option>Zerodha Kite Connect</option></select>
            <input placeholder="Client ID (e.g. C158812) *" value={api.clientId} onChange={(e) => setApi({ ...api, clientId: e.target.value })} style={inp} />
            <input placeholder="Broker API Key *" value={api.apiKey} onChange={(e) => setApi({ ...api, apiKey: e.target.value })} style={inp} />
            <input type="password" placeholder="Session JWT / Access Token (Optional)" value={api.jwtToken} onChange={(e) => setApi({ ...api, jwtToken: e.target.value })} style={inp} />
            <button onClick={connectBroker} style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Connect Live Broker API →</button>
          </div>
        ) : nav === 'ORDERS' || nav === 'PORTFOLIO' ? (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b>{nav === 'PORTFOLIO' ? '💼 Live Portfolio Holdings' : '📋 Exchange Order Book'}</b>
            {orders.length === 0 ? <p style={{ color: '#64748B', fontSize: 11 }}>No orders placed yet.</p> : orders.map((o) => <div key={o.id} style={{ borderTop: '1px solid #E2E8F0', padding: '7px 0', display: 'flex', justifyContent: 'space-between' }}><div><b style={{ color: o.side === 'BUY' ? '#16A34A' : '#DC2626' }}>{o.side}</b> <b>{o.name}</b> × {o.qty}<br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{o.status}</small></div><b>₹{(o.price * o.qty).toLocaleString('en-IN')}</b></div>)}
          </div>
        ) : (
          <>
            {!api.connected ? <div onClick={() => setNav('ACCOUNT')} style={{ background: '#FEF3C7', border: '1px solid #F59E0B', padding: 8, borderRadius: 9, marginBottom: 8, fontSize: 10.5, fontWeight: 'bold', color: '#92400E' }}>⚠️ Broker API Not Linked — Tap here to connect Angel One / Dhan API Key for Live Orders →</div> : null}

            {sel ? (
              <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 10, marginBottom: 8 }}>
                <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>{sel.name} ({cat})</b><b style={{ color: sel.diff >= 0 ? '#16A34A' : '#DC2626' }}>₹{sel.price.toLocaleString('en-IN')} ({sel.pct}%)</b></p>
                <input type="number" placeholder="Quantity *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button onClick={() => sendOrder('BUY')} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button>
                  <button onClick={() => sendOrder('SELL')} style={{ padding: 9, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL</button>
                </div>
              </div>
            ) : null}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {list.map((x) => (
                <div key={x.sym} onClick={() => setSel(x)} style={{ background: '#fff', border: sel?.sym === x.sym ? '1.5px solid #2563EB' : '1px solid #E2E8F0', borderRadius: 10, padding: 8 }}>
                  <b style={{ fontSize: 11 }}>{x.name}</b><br />
                  <b style={{ fontSize: 13 }}>₹{x.price.toLocaleString('en-IN')}</b> <small style={{ color: x.diff >= 0 ? '#16A34A' : '#DC2626', fontWeight: 'bold', fontSize: 9.5 }}>{x.diff >= 0 ? `+${x.pct}%` : `${x.pct}%`}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #CBD5E1', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '6px 0', textAlign: 'center', fontSize: 9.5 }}>
        {[['HOME', '🏠'], ['WATCHLIST', '⭐'], ['PORTFOLIO', '💼'], ['ORDERS', '📋'], ['ACCOUNT', '👤']].map(([k, ic]) => (
          <div key={k} onClick={() => setNav(k)} style={{ color: nav === k ? '#2563EB' : '#64748B', fontWeight: nav === k ? 'bold' : 'normal' }}><span style={{ fontSize: 15, display: 'block' }}>{ic}</span>{k}</div>
        ))}
      </nav>
    </main>
  );
}
