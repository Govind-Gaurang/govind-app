'use client';
import { useState, useEffect } from 'react';

export default function StocksPage() {
  const [items, setItems] = useState([]);
  const [upd, setUpd] = useState('Loading...');
  const [sel, setSel] = useState('NIFTY 50');
  const [qty, setQty] = useState('10');

  async function loadLive() {
    try {
      const d = await (await fetch('/api/stocks')).json();
      if (d.items?.length) { setItems(d.items); setUpd(d.updated); }
    } catch {}
  }

  useEffect(() => {
    loadLive();
    const t = setInterval(loadLive, 30000);
    return () => clearInterval(t);
  }, []);

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#090D16', color: '#fff', padding: 12, fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <a href="/" style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>← Home</a>
        <b style={{ color: '#FACC15', fontSize: 14 }}>📈 GOVIND SHARE MARKET</b>
        <button onClick={loadLive} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>↻ Live</button>
      </header>

      <div style={{ background: '#111827', border: '1px solid #38BDF8', borderRadius: 10, padding: '5px 9px', marginBottom: 9, fontSize: 10, color: '#38BDF8', display: 'flex', justifyContent: 'space-between' }}>
        <span>● NSE / BSE FREE LIVE API CONNECTED</span>
        <span>Updated: {upd}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        {items.map((x) => {
          const up = x.diff >= 0;
          return (
            <div key={x.sym} onClick={() => setSel(x.name)} style={{ background: sel === x.name ? '#1E293B' : '#111827', border: sel === x.name ? '1.5px solid #FACC15' : '1px solid #334155', borderRadius: 10, padding: 9, cursor: 'pointer' }}>
              <b style={{ fontSize: 11.5, color: '#FEF08A', display: 'block' }}>{x.name}</b>
              <b style={{ fontSize: 14 }}>{x.price ? `₹${x.price.toLocaleString('en-IN')}` : 'Market Closed'}</b><br />
              <small style={{ color: up ? '#4ADE80' : '#F87171', fontWeight: 'bold', fontSize: 10 }}>{up ? `▲ +${x.diff} (+${x.pct}%)` : `▼ ${x.diff} (${x.pct}%)`}</small>
            </div>
          );
        })}
      </div>

      <div style={{ background: '#fff', color: '#111', borderRadius: 12, padding: 11, fontSize: 12 }}>
        <b style={{ color: '#0F172A', display: 'block', marginBottom: 5 }}>⚡ Instant Demat / Equity Order ({sel}):</b>
        <input type="number" placeholder="Quantity (Shares) *" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <a href={'https://wa.me' + encodeURIComponent(`📈 GOVIND BUY ORDER:\nStock: ${sel}\nQty: ${qty}`)} target="_blank" style={{ padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>BUY {sel} →</a>
          <a href={'https://wa.me' + encodeURIComponent(`📉 GOVIND SELL ORDER:\nStock: ${sel}\nQty: ${qty}`)} target="_blank" style={{ padding: 9, background: '#DC2626', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>SELL {sel} →</a>
        </div>
      </div>
    </main>
  );
}
