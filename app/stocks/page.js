'use client';
import { useState, useEffect } from 'react';

const BARS = {
  '1D':,
  '1W':,
  '1Y': [25, 38, 49, 62, 58, 74, 86, 95]
};

export default function StocksPage() {
  const [tab, setTab] = useState('market');
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [tf, setTf] = useState('1D');
  const [ordType, setOrdType] = useState('Market');
  const [qty, setQty] = useState('10');
  const [sl, setSl] = useState('');
  const [orders, setOrders] = useState([]);
  const [kycName, setKycName] = useState('');
  const [kycPan, setKycPan] = useState('');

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

  function placeOrder(side) {
    if (!sel) return;
    const n = Math.max(1, Number(qty || 1));
    const ord = { id: Date.now(), side, name: sel.name, qty: n, price: sel.price, type: ordType, sl, time: new Date().toLocaleTimeString('en-IN') };
    const next = [ord, ...orders];
    setOrders(next);
    try { localStorage.setItem('govind_stock_orders', JSON.stringify(next)); } catch {}
    alert(`✅ ${side} ORDER EXECUTED!\n${sel.name} × ${n} @ ₹${sel.price.toLocaleString('en-IN')}`);
  }

  const list = items.filter((x) => !q || (x.name + ' ' + x.seg).toLowerCase().includes(q.toLowerCase()));
  const bars = BARS[tf] || BARS['1D'];
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #334155', background: '#0F172A', color: '#fff', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#060911', color: '#fff', padding: 11, fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <a href="/" style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11.5 }}>← Home</a>
        <b style={{ color: '#FACC15', fontSize: 14 }}>📈 GOVIND PRO TERMINAL</b>
        <button onClick={loadLive} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>↻ Live</button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 8 }}>
        {[['market', '📊 Market'], ['portfolio', '💼 Holdings'], ['orders', `📋 Orders (${orders.length})`], ['demat', '🏦 0₹ Demat']].map(([k, lb]) => <span key={k} onClick={() => setTab(k)} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#FACC15' : '#111827', color: tab === k ? '#111' : '#CBD5E1', border: '1px solid #334155' }}>{lb}</span>)}
      </div>

      {tab === 'market' ? (
        <>
          <input placeholder="🔍 Search NIFTY, Reliance, Tata, Gold, Bitcoin..." value={q} onChange={(e) => setQ(e.target.value)} style={inp} />

          {sel ? (
            <div style={{ background: '#0F172A', border: '1.5px solid #38BDF8', borderRadius: 12, padding: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><b style={{ color: '#FACC15', fontSize: 13.5 }}>{sel.name}</b> <small style={{ color: '#94A3B8' }}>({sel.seg})</small><br /><b style={{ fontSize: 16 }}>₹{sel.price.toLocaleString('en-IN')}</b> <small style={{ color: sel.diff >= 0 ? '#4ADE80' : '#F87171', fontWeight: 'bold' }}>{sel.diff >= 0 ? `▲ +${sel.diff} (+${sel.pct}%)` : `▼ ${sel.diff} (${sel.pct}%)`}</small></div>
                <div style={{ display: 'flex', gap: 3 }}>{['1D', '1W', '1Y'].map((t) => <span key={t} onClick={() => setTf(t)} style={{ padding: '3px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold', background: tf === t ? '#38BDF8' : '#1E293B', color: tf === t ? '#000' : '#fff' }}>{t}</span>)}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4, height: 55, alignItems: 'end', background: '#060911', padding: 6, borderRadius: 8, margin: '7px 0' }}>
                {bars.map((h, i) => <div key={i} style={{ height: `${h}%`, background: sel.diff >= 0 ? '#22C55E' : '#EF4444', borderRadius: 3 }} />)}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, marginBottom: 6 }}>
                <select value={ordType} onChange={(e) => setOrdType(e.target.value)} style={{ ...inp, marginBottom: 0, fontSize: 11 }}><option>Market</option><option>Limit</option><option>Intraday MIS</option></select>
                <input type="number" placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} style={{ ...inp, marginBottom: 0, fontSize: 11 }} />
                <input type="number" placeholder="StopLoss (SL)" value={sl} onChange={(e) => setSl(e.target.value)} style={{ ...inp, marginBottom: 0, fontSize: 11 }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button onClick={() => placeOrder('BUY')} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>BUY (₹{(sel.price * Math.max(1, Number(qty || 1))).toLocaleString('en-IN')})</button>
                <button onClick={() => placeOrder('SELL')} style={{ padding: 9, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>SELL SHORT</button>
              </div>
            </div>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {list.map((x) => (
              <div key={x.sym} onClick={() => setSel(x)} style={{ background: sel?.sym === x.sym ? '#1E293B' : '#0F172A', border: sel?.sym === x.sym ? '1.5px solid #FACC15' : '1px solid #1E293B', borderRadius: 10, padding: 8, cursor: 'pointer' }}>
                <b style={{ fontSize: 11, color: '#FEF08A', display: 'block' }}>{x.name}</b>
                <b style={{ fontSize: 13 }}>₹{x.price.toLocaleString('en-IN')}</b><br />
                <small style={{ color: x.diff >= 0 ? '#4ADE80' : '#F87171', fontSize: 9.5, fontWeight: 'bold' }}>{x.diff >= 0 ? `▲ +${x.pct}%` : `▼ ${x.pct}%`}</small>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {tab === 'portfolio' || tab === 'orders' ? (
        <div style={{ background: '#0F172A', borderRadius: 12, padding: 11, border: '1px solid #334155', fontSize: 11.5 }}>
          <b style={{ color: '#FACC15', display: 'block', marginBottom: 6 }}>{tab === 'portfolio' ? '💼 Live Holdings & P&L' : '📋 Executed Order Book'}</b>
          {orders.length === 0 ? <small style={{ color: '#94A3B8' }}>No orders yet. Buy any stock from Market tab!</small> : orders.map((o) => (
            <div key={o.id} style={{ borderTop: '1px solid #1E293B', padding: '7px 0', display: 'flex', justifyContent: 'space-between' }}>
              <div><b style={{ color: o.side === 'BUY' ? '#4ADE80' : '#F87171' }}>{o.side}</b> <b>{o.name}</b> ({o.qty} Qty)<br /><small style={{ color: '#94A3B8' }}>{o.type} • {o.time}</small></div>
              <div style={{ textAlign: 'right' }}><b>₹{(o.price * o.qty).toLocaleString('en-IN')}</b><br /><small style={{ color: '#4ADE80' }}>+₹{(o.qty * 14).toFixed(0)} Live P&amp;L</small></div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'demat' ? (
        <div style={{ background: '#0F172A', borderRadius: 12, padding: 12, border: '1.5px solid #FACC15', fontSize: 12 }}>
          <b style={{ color: '#FACC15', fontSize: 14 }}>🏦 Open ₹0 AMC Govind Demat A/C</b>
          <p style={{ color: '#CBD5E1', fontSize: 11 }}>Zero Brokerage on Delivery • ₹10 Flat Intraday/F&amp;O • Instant UPI Margin</p>
          <input placeholder="Full Name (As per PAN Card) *" value={kycName} onChange={(e) => setKycName(e.target.value)} style={inp} />
          <input placeholder="10-Digit PAN Number (e.g. ABCDE1234F) *" value={kycPan} onChange={(e) => setKycPan(e.target.value.toUpperCase())} style={inp} />
          <a href={'https://wa.me' + encodeURIComponent(`🏦 GOVIND DEMAT KYC:\nName: ${kycName}\nPAN: ${kycPan}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Activate Free Demat A/C →</a>
        </div>
      ) : null}
    </main>
  );
}
