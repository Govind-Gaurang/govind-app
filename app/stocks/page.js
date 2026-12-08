'use client';
import { useState, useEffect, useRef } from 'react';

const POPULAR_STOCKS = [
  { sym: 'TCS', name: 'Tata Consultancy Services' },
  { sym: 'RELIANCE', name: 'Reliance Industries' },
  { sym: 'TATAMOTORS', name: 'Tata Motors' },
  { sym: 'HDFCBANK', name: 'HDFC Bank' },
  { sym: 'INFY', name: 'Infosys' },
  { sym: 'SBIN', name: 'State Bank of India' },
  { sym: 'ICICIBANK', name: 'ICICI Bank' },
  { sym: 'BHARTIARTL', name: 'Bharti Airtel' },
  { sym: 'SUNPHARMA', name: 'Sun Pharma' },
  { sym: 'ITC', name: 'ITC Ltd' },
  { sym: 'LT', name: 'Larsen & Toubro' },
  { sym: 'SUZLON', name: 'Suzlon Energy' }
];

const ANALYSIS_TABS = [
  { id: 'PATTERN', label: '📊 Chart Pattern & Levels', promptPrefix: 'Provide a detailed Chart Pattern, Price Action, Candlestick structure, Support (S1, S2), Resistance (R1, R2), 50-DMA/200-DMA, and RSI technical study for Indian stock:' },
  { id: 'FUNDAMENTAL', label: '🏢 Fundamental Audit', promptPrefix: 'Provide an institutional-grade Fundamental Analysis (Business Model, P/E vs Sector, ROE, ROCE, Debt-to-Equity, Revenue & Profit CAGR, Promoter/FII holding) for Indian stock:' },
  { id: 'FULL', label: '📑 Full 360° Research Report', promptPrefix: 'Provide a complete 360-degree Technical + Chart Pattern + Fundamental + Bull Case vs Bear Risk report for Indian stock:' }
];
export default function GovindShareMarketPage() {
  const [symbol, setSymbol] = useState('TCS');
  const [searchInput, setSearchInput] = useState('');
  const [activeTab, setActiveTab] = useState('PATTERN');
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [watchlist, setWatchlist] = useState(['TCS', 'RELIANCE', 'TATAMOTORS', 'HDFCBANK']);
  const chartBoxRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('govind_stock_watchlist') || 'null');
      if (Array.isArray(saved) && saved.length) setWatchlist(saved);
    } catch {}
  }, []);

  useEffect(() => {
    const box = chartBoxRef.current;
    if (!box) return;
    box.innerHTML = '';
    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = '380px';
    widgetDiv.style.width = '100%';
    const script = document.createElement('script');
    script.src = 'https://tradingview.com';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: `BSE:${symbol}`,
      interval: 'D',
      timezone: 'Asia/Kolkata',
      theme: 'dark',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      allow_symbol_change: true,
      calendar: false,
      studies: ['STD;RSI', 'STD;SMA'],
      support_host: 'https://tradingview.com'
    });
    box.appendChild(widgetDiv);
    box.appendChild(script);
  }, [symbol]);

  function selectStock(rawSym) {
    const clean = String(rawSym || '').trim().toUpperCase().replace(/[^A-Z0-9&-]/g, '');
    if (!clean) return;
    setSymbol(clean);
    setSearchInput('');
    setReport('');
  }

  function toggleWatchlist(sym) {
    const updated = watchlist.includes(sym) ? watchlist.filter((s) => s !== sym) : [sym, ...watchlist];
    setWatchlist(updated);
    try { localStorage.setItem('govind_stock_watchlist', JSON.stringify(updated)); } catch {}
  }

  async function runDeepAnalysis(tabObj = ANALYSIS_TABS[0], targetSym = symbol) {
    if (loading) return;
    setActiveTab(tabObj.id);
    setLoading(true);
    setReport('');
    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'STOCKS',
          prompt: `${tabObj.promptPrefix} ${targetSym} (India BSE/NSE). Structure clearly with headings, bullet points, key levels, risk factors, and end with SEBI Educational Disclaimer.`
        })
      });
      if (!res.body) {
        setReport(await res.text());
        setLoading(false);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setReport((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setReport('Network busy — please tap again to load analysis.');
    }
    setLoading(false);
  }
  return (
    <main style={{ maxWidth: 520, margin: '0 auto', minHeight: '100vh', background: '#090D16', color: '#F8FAFC', fontFamily: 'sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#0F172A', padding: '11px 14px', borderBottom: '2px solid #FACC15', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ color: '#FACC15', fontSize: 12, fontWeight: 'bold', textDecoration: 'none' }}>← Home</a>
        <b style={{ fontSize: 14, color: '#fff' }}>📈 SHARE MARKET APNA GOVIND</b>
        <span style={{ background: '#16A34A', color: '#fff', padding: '2px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>BSE/NSE LIVE</span>
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && selectStock(searchInput)}
            placeholder="🔍 Search Any Indian Stock (e.g. TCS, RELIANCE, SUZLON, ZOMATO)..."
            style={{ flex: 1, padding: 9, borderRadius: 9, border: '1.5px solid #3B82F6', background: '#1E293B', color: '#fff', fontSize: 12 }}
          />
          <button onClick={() => selectStock(searchInput)} style={{ padding: '0 14px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: '900', fontSize: 12 }}>Load</button>
        </div>

        <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 6, marginBottom: 8 }}>
          {POPULAR_STOCKS.map((st) => (
            <button
              key={st.sym}
              onClick={() => selectStock(st.sym)}
              style={{
                padding: '5px 10px',
                borderRadius: 8,
                border: symbol === st.sym ? '1.5px solid #FACC15' : '1px solid #334155',
                background: symbol === st.sym ? '#1E3A8A' : '#1E293B',
                color: symbol === st.sym ? '#FACC15' : '#E2E8F0',
                fontWeight: 'bold',
                fontSize: 10.5,
                whiteSpace: 'nowrap'
              }}
            >
              {st.sym}
            </button>
          ))}
        </div>

        <div style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 12, overflow: 'hidden', marginBottom: 10 }}>
          <div style={{ padding: '8px 11px', background: '#1E293B', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b style={{ fontSize: 14, color: '#FACC15' }}>BSE/NSE: {symbol}</b>
              <span style={{ fontSize: 10, color: '#94A3B8', marginLeft: 7 }}>Live Candlestick • RSI • MA</span>
            </div>
            <button onClick={() => toggleWatchlist(symbol)} style={{ background: watchlist.includes(symbol) ? '#16A34A' : '#334155', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: 10, fontWeight: 'bold' }}>
              {watchlist.includes(symbol) ? '★ In Watchlist' : '☆ Watchlist'}
            </button>
          </div>
          <div ref={chartBoxRef} className="tradingview-widget-container" style={{ height: 380, width: '100%' }} />
        </div>

        <div style={{ background: '#0F172A', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 'bold', color: '#FACC15', marginBottom: 7 }}>
            📊 Deep Chart Pattern, Technical &amp; Fundamental Study ({symbol})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 8 }}>
            {ANALYSIS_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => runDeepAnalysis(t, symbol)}
                disabled={loading}
                style={{
                  padding: '8px 5px',
                  borderRadius: 8,
                  border: activeTab === t.id && report ? '1.5px solid #FACC15' : '1px solid #334155',
                  background: activeTab === t.id && report ? '#1D4ED8' : '#1E293B',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: 10
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {!report && !loading && (
            <button onClick={() => runDeepAnalysis(ANALYSIS_TABS[0], symbol)} style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: '900', fontSize: 12.5 }}>
              Analyze {symbol} Chart Pattern &amp; Levels →
            </button>
          )}

          {loading && !report && (
            <div style={{ textAlign: 'center', padding: 14, color: '#FACC15', fontSize: 12, fontWeight: 'bold' }}>
              ⏳ Scanning {symbol} Chart Patterns, Support/Resistance &amp; Financials...
            </div>
          )}

          {report && (
            <div style={{ marginTop: 8, background: '#1E293B', border: '1px solid #22C55E', borderRadius: 10, padding: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 10, color: '#4ADE80', fontWeight: 'bold' }}>● LIVE RESEARCH REPORT • {symbol}</span>
                <button onClick={() => { navigator.clipboard?.writeText(report); alert('Report Copied!'); }} style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 10, fontWeight: 'bold' }}>📋 Copy</button>
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.65, whiteSpace: 'pre-wrap', color: '#F1F5F9' }}>{report}</div>
            </div>
          )}
        </div>

        <div style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 12, padding: 10 }}>
          <b style={{ fontSize: 11.5, color: '#93C5FD' }}>⭐ My Watchlist</b>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            {watchlist.map((w) => (
              <button key={w} onClick={() => selectStock(w)} style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #475569', background: symbol === w ? '#1E3A8A' : '#1E293B', color: '#fff', fontSize: 11, fontWeight: 'bold' }}>
                {w}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 10, fontSize: 9.5, color: '#94A3B8', lineHeight: 1.4 }}>
            SEBI Compliance Notice: Market charts and technical/fundamental studies are for educational and informational purposes only. GOVIND is not a SEBI-registered investment advisor. Please consult a SEBI-registered advisor before investing.
          </div>
        </div>
      </div>
    </main>
  );
}
