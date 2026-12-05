'use client';
import { useState, useEffect } from 'react';
import { SegmentScreen } from '../../components/BrokerPanels';

const BARS =;

export default function StocksPage() {
  const [nav, setNav] = useState('HOME');
  const [cat, setCat] = useState('Stocks');
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('1');
  const [orders, setOrders] = useState([]);
  const [api, setApi] = useState({ broker: 'Angel One SmartAPI', apiKey: '', clientId: '', jwtToken: '', connected: false });

  useEffect(() => {
    fetch('/api/stocks').then((r) => r.json()).then((d) => { if (d.items?.length) setItems(d.items); });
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

  async function sendOrder(side, sym, price, n) {
    const c = Math.max(1, Number(n || 1));
    const res = await (await fetch('/api/broker', { method: 'POST', body: JSON.stringify({ ...api, action: 'order', symbol: sym, qty: c, side }) })).json();
    const next = [{ id: Date.now(), side, name: sym, qty: c, price, status: res.msg }, ...orders];
    setOrders(next);
    localStorage.setItem('govind_stock_orders', JSON.stringify(next));
    alert(`⚡ ${res.msg}`);
  }

  const list = items.filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 70 }}>
      <header style={{ background: '#fff', padding: 10, borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 6 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 9px', borderRadius: 7, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>←</a>
        <input placeholder="Search NIFTY, SENSEX, Reliance, Gold..." value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: '6px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5 }} />
        <span onClick={() => setNav('ACCOUNT')} style={{ background: api.connected ? '#DCFCE7' : '#FEF3C7', color: '#111', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>{api.connected ? '🟢 API' : '👤 Link'}</span>
      </header>

      <div style={{ display: 'flex', gap: 5, overflowX: 'auto', background: '#fff', padding: '7px 10px', borderBottom: '1px solid #E2E8F0' }}>
        {['Stocks', 'F&O', 'Mutual Funds ₹10', 'Commodity', 'FD'].map((c) => <span key={c} onClick={() => { setCat(c); setNav('HOME'); setSel(null); }} style={{ padding: '5px 10px', borderRadius: 12, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 'bold', background: cat === c && nav === 'HOME' ? '#2563EB' : '#F1F5F9', color: cat === c && nav === 'HOME' ? '#fff' : '#334155', cursor: 'pointer' }}>{c}</span>)}
      </div>

      <div style={{ padding: 10, fontSize: 12 }}>
        {nav === 'ACCOUNT' ? (
          <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 12 }}>
            <b style={{ fontSize: 14, color: '#1E3A8A' }}>🔗 Connect Real Broker Trading API</b>
            <p style={{ fontSize: 10.5, color: '#475569', margin: '4px 0 8px' }}>Link Angel One SmartAPI, DhanHQ, or Upstox API Key for Live Exchange Orders.</p>
            <select value={api.broker} onChange={(e) => setApi({ ...api, broker: e.target.value })} style={inp}><option>Angel One SmartAPI</option><option>DhanHQ Live API</option><option>Upstox API v2</option></select>
            <input placeholder="Client ID (e.g. C158812) *" value={api.clientId} onChange={(e) => setApi({ ...api, clientId: e.target.value })} style={inp} />
            <input placeholder="Broker API Key *" value={api.apiKey} onChange={(e) => setApi({ ...api, apiKey: e.target.value })} style={inp} />
            <input type="password" placeholder="Session JWT Token (Optional)" value={api.jwtToken} onChange={(e) => setApi({ ...api, jwtToken: e.target.value })} style={inp} />
            <button onClick={connectBroker} style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Connect Live Broker API →</button>
          </div>
        ) : nav === 'ORDERS' || nav === 'PORTFOLIO' ? (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b>{nav === 'PORTFOLIO' ? '💼 Live Portfolio Holdings' : '📋 Exchange Order Book'}</b>
            {orders.length === 0 ? <p style={{ color: '#64748B', fontSize: 11 }}>No orders placed yet.</p> : orders.map((o) => <div key={o.id} style={{ borderTop: '1px solid #E2E8F0', padding: '7px 0', display: 'flex', justifyContent: 'space-between' }}><div><b style={{ color: o.side.includes('BUY') ? '#16A34A' : '#DC2626' }}>{o.side}</b> <b>{o.name}</b> × {o.qty}<br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{o.status}</small></div><b>₹{(o.price * o.qty).toLocaleString('en-IN')}</b></div>)}
          </div>
        ) : sel ? (
          <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}>
              <button onClick={() => setSel(null)} style={{ padding: '4px 9px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>← Back</button>
              <b style={{ fontSize: 14 }}>{sel.name}</b>
              <b style={{ color: sel.diff >= 0 ? '#16A34A' : '#DC2626' }}>₹{sel.price.toLocaleString('en-IN')}</b>
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4, height: 65, alignItems: 'end', background: '#F1F5F9', padding: 6, borderRadius: 8, marginBottom: 8 }}>
              {BARS.map((h, i) => <div key={i} style={{ height: `${h}%`, background: sel.diff >= 0 ? '#16A34A' : '#DC2626', borderRadius: 3 }} />)}
            </div>
            <input type="number" placeholder="Quantity *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button onClick={() => sendOrder('BUY', sel.name, sel.price, qty)} style={{ padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button>
              <button onClick={() => sendOrder('SELL', sel.name, sel.price, qty)} style={{ padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL</button>
            </div>
          </div>
        ) : cat !== 'Stocks' ? (
          <SegmentScreen cat={cat} onOrder={sendOrder} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {list.map((x) => (
              <div key={x.sym} onClick={() => setSel(x)} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 9, cursor: 'pointer' }}>
                <b style={{ fontSize: 11.5 }}>{x.name}</b><br />
                <b style={{ fontSize: 13.5 }}>₹{x.price.toLocaleString('en-IN')}</b> <small style={{ color: x.diff >= 0 ? '#16A34A' : '#DC2626', fontWeight: 'bold', fontSize: 9.5 }}>{x.diff >= 0 ? `+${x.pct}%` : `${x.pct}%`}</small>
              </div>
            ))}
          </div>
        )}
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #CBD5E1', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '6px 0', textAlign: 'center', fontSize: 9.5 }}>
        {[['HOME', '🏠'], ['WATCHLIST', '⭐'], ['PORTFOLIO', '💼'], ['ORDERS', '📋'], ['ACCOUNT', '👤']].map(([k, ic]) => (
          <div key={k} onClick={() => { setNav(k); setSel(null); }} style={{ color: nav === k ? '#2563EB' : '#64748B', fontWeight: nav === k ? 'bold' : 'normal', cursor: 'pointer' }}><span style={{ fontSize: 15, display: 'block' }}>{ic}</span>{k}</div>
        ))}
      </nav>
    </main>
  );
}
