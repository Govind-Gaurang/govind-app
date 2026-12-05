'use client';
import { useState, useEffect } from 'react';

const CHAIN = [[24750, 185.5, 62.0], [24800, 148.0, 84.5], [24850, 112.4, 109.8], [24900, 82.0, 142.5]];

export default function StocksPage() {
  const [tab, setTab] = useState('stocks');
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('10');
  const [orders, setOrders] = useState([]);
  const [kyc, setKyc] = useState('');

  async function loadLive() {
    try {
      const d = await (await fetch('/api/stocks')).json();
      if (d.items?.length) { setItems(d.items); if (!sel) setSel(d.items[0]); }
    } catch {}
  }

  useEffect(() => {
    loadLive();
    try { setOrders(JSON.parse(localStorage.getItem('govind_stock_orders') || '[]')); } catch {}
  }, []);

  function buySell(side, name, price, n) {
    const c = Math.max(1, Number(n || 1));
    const next = [{ id: Date.now(), side, name, qty: c, price, time: new Date().toLocaleTimeString('en-IN') }, ...orders];
    setOrders(next);
    try { localStorage.setItem('govind_stock_orders', JSON.stringify(next)); } catch {}
    alert(`✅ ${side}: ${name} × ${c} @ ₹${Number(price).toLocaleString('en-IN')}`);
  }

  const list = items.filter((x) => !q || (x.name + ' ' + x.seg).toLowerCase().includes(q.toLowerCase()));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #334155', background: '#0F172A', color: '#fff', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#060911', color: '#fff', padding: 11, fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <a href="/" style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11.5 }}>← Home</a>
        <b style={{ color: '#FACC15', fontSize: 13.5 }}>📈 GOVIND PRO BROKER</b>
        <button onClick={loadLive} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>↻ Live</button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 8 }}>
        {[['stocks', '📊 Stocks'], ['fno', '⚡ F&O Chain'], ['orders', `💼 Orders (${orders.length})`], ['broker', '🏦 Broker']].map(([k, lb]) => (
          <span key={k} onClick={() => setTab(k)} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#FACC15' : '#111827', color: tab === k ? '#111' : '#CBD5E1', border: '1px solid #334155' }}>{lb}</span>
        ))}
      </div>

      {tab === 'stocks' ? (
        <>
          <input placeholder="🔍 Search NIFTY, Reliance, Tata, Gold, Bitcoin..." value={q} onChange={(e) => setQ(e.target.value)} style={inp} />
          {sel ? (
            <div style={{ background: '#0F172A', border: '1.5px solid #38BDF8', borderRadius: 12, padding: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div><b style={{ color: '#FACC15', fontSize: 13.5 }}>{sel.name}</b><br /><b style={{ fontSize: 15 }}>₹{sel.price.toLocaleString('en-IN')}</b> <small style={{ color: sel.diff >= 0 ? '#4ADE80' : '#F87171' }}>{sel.diff >= 0 ? `▲ +${sel.pct}%` : `▼ ${sel.pct}%`}</small></div>
                <span onClick={() => setTab('fno')} style={{ background: '#7C3AED', color: '#fff', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>⚡ Option Chain →</span>
              </div>
              <input type="number" placeholder="Quantity *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button onClick={() => buySell('BUY', sel.name, sel.price, qty)} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button>
                <button onClick={() => buySell('SELL', sel.name, sel.price, qty)} style={{ padding: 9, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL</button>
              </div>
            </div>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {list.map((x) => (
              <div key={x.sym} onClick={() => setSel(x)} style={{ background: sel?.sym === x.sym ? '#1E293B' : '#0F172A', border: sel?.sym === x.sym ? '1.5px solid #FACC15' : '1px solid #1E293B', borderRadius: 10, padding: 8 }}>
                <b style={{ fontSize: 11, color: '#FEF08A', display: 'block' }}>{x.name}</b>
                <b style={{ fontSize: 13 }}>₹{x.price.toLocaleString('en-IN')}</b> <small style={{ color: x.diff >= 0 ? '#4ADE80' : '#F87171', fontSize: 9.5 }}>{x.diff >= 0 ? `+${x.pct}%` : `${x.pct}%`}</small>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {tab === 'fno' ? (
        <div style={{ background: '#0F172A', borderRadius: 12, padding: 10, border: '1.5px solid #7C3AED', fontSize: 11 }}>
          <b style={{ color: '#FACC15', fontSize: 13, display: 'block', marginBottom: 6 }}>⚡ NIFTY 50 OPTION CHAIN (Lot = 75 Qty)</b>
          {CHAIN.map(([st, ce, pe]) => (
            <div key={st} style={{ display: 'grid', gridTemplateColumns: '1fr 0.8fr 1fr', gap: 5, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #1E293B', textAlign: 'center' }}>
              <button onClick={() => buySell('BUY CALL', `NIFTY ${st} CE`, ce, 75)} style={{ padding: 6, background: '#14532D', color: '#4ADE80', border: '1px solid #22C55E', borderRadius: 6, fontWeight: 'bold' }}>CE ₹{ce}</button>
              <b style={{ color: st === 24850 ? '#FACC15' : '#fff' }}>{st}</b>
              <button onClick={() => buySell('BUY PUT', `NIFTY ${st} PE`, pe, 75)} style={{ padding: 6, background: '#7F1D1D', color: '#FCA5A5', border: '1px solid #EF4444', borderRadius: 6, fontWeight: 'bold' }}>PE ₹{pe}</button>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'orders' ? (
        <div style={{ background: '#0F172A', borderRadius: 12, padding: 11, border: '1px solid #334155', fontSize: 11.5 }}>
          <b style={{ color: '#FACC15', display: 'block', marginBottom: 6 }}>💼 Holdings &amp; F&amp;O Positions</b>
          {orders.length === 0 ? <small style={{ color: '#94A3B8' }}>No orders yet.</small> : orders.map((o) => <div key={o.id} style={{ borderTop: '1px solid #1E293B', padding: '6px 0', display: 'flex', justifyContent: 'space-between' }}><span><b style={{ color: o.side.includes('BUY') ? '#4ADE80' : '#F87171' }}>{o.side}</b> {o.name} ({o.qty})</span><b>₹{(o.price * o.qty).toLocaleString('en-IN')}</b></div>)}
        </div>
      ) : null}

      {tab === 'broker' ? (
        <div style={{ background: '#0F172A', borderRadius: 12, padding: 12, border: '1.5px solid #FACC15', fontSize: 12 }}>
          <b style={{ color: '#FACC15', fontSize: 14 }}>🏦 Govind ₹0 AMC Broker &amp; Demat KYC</b>
          <input placeholder="Full Name & 10-Digit PAN Card *" value={kyc} onChange={(e) => setKyc(e.target.value)} style={{ ...inp, marginTop: 7 }} />
          <a href={'https://wa.me' + encodeURIComponent('🏦 GOVIND BROKER KYC: ' + kyc)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Open Free Broker Account →</a>
        </div>
      ) : null}
    </main>
  );
}
