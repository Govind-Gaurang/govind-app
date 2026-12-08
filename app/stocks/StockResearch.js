'use client';

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import CandleChart from './CandleChart';

const RANGES = ['1D', '5D', '1M', '3M', '6M', '1Y'];

function inlineMd(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <Fragment key={i}>{part}</Fragment>
  );
}

function ResearchMarkdown({ text }) {
  const lines = text.split(/\r?\n/);
  return (
    <div style={{ fontSize: 12, lineHeight: 1.65, color: '#1e293b' }}>
      {lines.map((raw, i) => {
        const line = raw.trimEnd();
        if (!line.trim()) return <div key={i} style={{ height: 5 }} />;
        const h = line.match(/^#{1,4}\s+(.*)$/);
        if (h) return <h4 key={i} style={{ fontSize: 13.5, fontWeight: 800, color: '#1e3a8a', margin: '10px 0 3px' }}>{inlineMd(h[1])}</h4>;
        const b = line.match(/^\s*[-*•]\s+(.*)$/);
        if (b) return <div key={i} style={{ paddingLeft: 14, textIndent: -10 }}>• {inlineMd(b[1])}</div>;
        return <div key={i}>{inlineMd(line)}</div>;
      })}
    </div>
  );
}

async function readSafeError(res) {
  const raw = await res.text().catch(() => '');
  try {
    const d = JSON.parse(raw);
    if (d?.error) return typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
  } catch {}
  if (/^\s*</.test(raw)) return `Server returned an HTML error page (HTTP ${res.status}).`;
  return raw.slice(0, 300) || `Request failed (HTTP ${res.status}).`;
}
export default function StockResearch({ stock }) {
  const rawSym = String(stock?.sym || stock?.name || 'TCS').replace(/\.(NS|BO)$/i, '').trim().toUpperCase();
  const livePrice = Number(stock?.price || 0);

  const [range, setRange] = useState('3M');
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setAnalysis('');
    setAiError('');
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/stock-quote?symbol=${encodeURIComponent(rawSym)}&range=${range}&price=${livePrice}`);
        if (!res.ok) throw new Error(await readSafeError(res));
        const data = await res.json();
        if (!data?.candles?.length) throw new Error('No chart data returned.');
        if (!cancelled) setQuote(data);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load chart.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [rawSym, range, livePrice]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const runAnalysis = useCallback(async () => {
    if (!quote || aiLoading) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setAiLoading(true);
    setAnalysis('');
    setAiError('');

    const cs = quote.candles;
    const recent = cs.slice(-60).map((c) => ({
      d: new Date(c.time).toISOString().slice(0, 16),
      o: c.open,
      h: c.high,
      l: c.low,
      c: c.close,
      v: c.volume
    }));
    const context = JSON.stringify({
      symbol: quote.symbol,
      exchange: quote.exchange,
      price: quote.regularMarketPrice,
      previousClose: quote.previousClose,
      changePercent: quote.changePercent,
      range: quote.range,
      periodHigh: Math.max(...cs.map((c) => c.high)),
      periodLow: Math.min(...cs.map((c) => c.low)),
      recentCandles: recent
    });

    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'STOCKS',
          prompt: `Give educational research on the Indian stock ${rawSym}: chart patterns, support S1-S3, resistance R1-R3, and fundamentals.`,
          context
        }),
        signal: ctrl.signal
      });

      if (!res.ok) throw new Error(await readSafeError(res));
      if (!res.body) throw new Error('Streaming not supported in this browser.');

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let full = '';

      const handle = (line) => {
        const t = line.trim();
        if (!t.startsWith('data:')) return;
        const payload = t.slice(5).trim();
        if (!payload || payload === '[DONE]') return;
        try {
          const ev = JSON.parse(payload);
          if (ev.error) setAiError(String(ev.error));
          if (ev.text) {
            full += ev.text;
            setAnalysis(full);
          }
        } catch {}
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split(/\r?\n/);
        buf = lines.pop() || '';
        lines.forEach(handle);
      }
      if (buf) handle(buf);
      if (!full) setAiError((p) => p || 'Empty response returned. Tap again to retry.');
    } catch (e) {
      if (e?.name !== 'AbortError') setAiError(e?.message || 'Analysis failed.');
    } finally {
      if (abortRef.current === ctrl) setAiLoading(false);
    }
  }, [quote, aiLoading, rawSym]);

  return (
    <div style={{ marginTop: 9 }}>
      <div style={{ background: '#0b1220', color: '#fff', borderRadius: 12, padding: 10, marginBottom: 9, border: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 5, marginBottom: 6 }}>
          <b style={{ fontSize: 12, color: '#FACC15' }}>📊 Pro Candlestick Chart ({rawSym})</b>
          <div style={{ display: 'flex', gap: 3 }}>
            {RANGES.map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)} style={{ padding: '3px 7px', borderRadius: 6, border: 'none', background: range === r ? '#0284c7' : '#1e293b', color: '#fff', fontSize: 9.5, fontWeight: 'bold' }}>
                {r}
              </button>
            ))}
          </div>
        </div>
        {loading && <div style={{ padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: 11 }}>Loading live chart…</div>}
        {error && <div style={{ background: 'rgba(127,29,29,.4)', border: '1px solid #991b1b', color: '#fecaca', padding: 8, borderRadius: 8, fontSize: 11 }}>{error}</div>}
        {quote && <CandleChart candles={quote.candles} symbol={quote.symbol} interval={quote.interval || '1d'} height={460} />}
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 7 }}>
          <b style={{ fontSize: 12.5, color: '#1e3a8a' }}>📑 Chart Pattern &amp; Fundamental Study</b>
          {analysis && (
            <button type="button" disabled={aiLoading || !quote} onClick={runAnalysis} style={{ padding: '4px 9px', borderRadius: 7, border: '1px solid #cbd5e1', background: '#f1f5f9', fontSize: 10, fontWeight: 'bold' }}>
              {aiLoading ? 'Analyzing…' : '↻ Refresh'}
            </button>
          )}
        </div>

        {!analysis && !aiLoading && (
          <button type="button" disabled={!quote} onClick={runAnalysis} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 12, opacity: quote ? 1 : 0.6 }}>
            Analyze {rawSym} Chart Patterns &amp; Levels →
          </button>
        )}

        {aiLoading && !analysis && <div style={{ color: '#475569', fontSize: 11.5, padding: '6px 0' }}>⏳ Reading {rawSym} price candles, support &amp; resistance…</div>}
        {aiError && <div style={{ background: '#FEE2E2', border: '1px solid #DC2626', color: '#991B1B', padding: 9, borderRadius: 8, fontSize: 11, marginTop: 6, wordBreak: 'break-word' }}>{aiError}</div>}
        {analysis && <div style={{ marginTop: 6 }}><ResearchMarkdown text={analysis} /></div>}

        <div style={{ marginTop: 9, padding: 8, background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 8, fontSize: 9.5, color: '#78350F', lineHeight: 1.4 }}>
          <strong>SEBI Educational Disclaimer:</strong> This content is for education and research only. It is not investment advice or a recommendation to buy or sell securities. Consult a SEBI-registered adviser before investing.
        </div>
      </div>
    </div>
  );
}
