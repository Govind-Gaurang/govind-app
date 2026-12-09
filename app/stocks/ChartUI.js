'use client';

import { useState } from 'react';

export const TIMEFRAMES = ['1m', '5m', '15m', '30m', '1H', '1D', '1W'];
export const STYLES = [
  ['candles', 'Candles'],
  ['hollow', 'Hollow candles'],
  ['bars', 'Bars'],
  ['line', 'Line'],
  ['area', 'Area'],
  ['ha', 'Heikin Ashi']
];
export const INDICATORS = [
  ['sma', 'SMA 20'],
  ['ema', 'EMA 50'],
  ['bb', 'Bollinger Bands'],
  ['st', 'SuperTrend'],
  ['rsi', 'RSI (14)'],
  ['macd', 'MACD'],
  ['pivot', 'Pivot Points (S1-S3, R1-R3)'],
  ['patterns', 'Candlestick Patterns']
];
export const TOOLS = [
  ['pan', '☝', 'Pan'],
  ['cross', '✛', 'Crosshair'],
  ['trend', '↗', 'Trend line'],
  ['hline', '―', 'Horizontal line'],
  ['measure', '📏', 'Measure']
];

const btn = (on) => ({
  padding: '6px 10px',
  minWidth: 34,
  borderRadius: 6,
  border: `1px solid ${on ? '#0ea5e9' : '#334155'}`,
  background: on ? 'rgba(14,165,233,.2)' : '#0f172a',
  color: on ? '#bae6fd' : '#e2e8f0',
  fontSize: 13,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  flex: '0 0 auto'
});

const panel = {
  position: 'absolute',
  left: 8,
  top: '100%',
  marginTop: 4,
  background: '#0f172a',
  border: '1px solid #334155',
  borderRadius: 10,
  padding: 6,
  minWidth: 230,
  maxHeight: '60vh',
  overflowY: 'auto',
  boxShadow: '0 8px 24px rgba(0,0,0,.5)'
};

const item = (on) => ({
  display: 'flex',
  justifyContent: 'space-between',
  width: '100%',
  padding: '10px 12px',
  border: 0,
  borderRadius: 8,
  background: on ? 'rgba(14,165,233,.2)' : 'transparent',
  color: '#e2e8f0',
  fontSize: 14,
  textAlign: 'left',
  cursor: 'pointer'
});

export function TopBar({ tf, onTf, styleKey, onStyle, ind, onInd, fs, onFs, sidebar, onSidebar }) {
  const [menu, setMenu] = useState(null);
  const toggle = (m) => setMenu((x) => (x === m ? null : m));
  const styleLabel = STYLES.find((s) => s[0] === styleKey)?.[1] || 'Candles';

  return (
    <div style={{ position: 'relative', zIndex: 20, borderBottom: '1px solid #1e293b' }}>
      <div style={{ display: 'flex', gap: 6, padding: 6, overflowX: 'auto', alignItems: 'center' }}>
        <button type="button" style={btn(sidebar)} onClick={onSidebar} aria-label="Toggle drawing tools">✎</button>
        {TIMEFRAMES.map((t) => (
          <button key={t} type="button" style={btn(tf === t)} onClick={() => onTf(t)}>{t}</button>
        ))}
        <button type="button" style={btn(menu === 'style')} onClick={() => toggle('style')}>{styleLabel} ▾</button>
        <button type="button" style={btn(menu === 'ind')} onClick={() => toggle('ind')}>fx Indicators ▾</button>
        <button type="button" style={btn(fs)} onClick={onFs}>{fs ? '⤡ Exit' : '⤢ Full'}</button>
      </div>

      {menu === 'style' && (
        <div style={panel}>
          {STYLES.map(([k, label]) => (
            <button
              key={k}
              type="button"
              style={item(styleKey === k)}
              onClick={() => {
                onStyle(k);
                setMenu(null);
              }}
            >
              <span>{label}</span>
              {styleKey === k && <span>✓</span>}
            </button>
          ))}
        </div>
      )}

      {menu === 'ind' && (
        <div style={panel}>
          {INDICATORS.map(([k, label]) => (
            <button key={k} type="button" style={item(!!ind[k])} onClick={() => onInd(k)}>
              <span>{label}</span>
              <span>{ind[k] ? '✓' : ''}</span>
            </button>
          ))}
          <button type="button" style={{ ...btn(false), width: '100%', marginTop: 6 }} onClick={() => setMenu(null)}>Done</button>
        </div>
      )}
    </div>
  );
}

export function LeftBar({ tool, onTool, onZoomIn, onZoomOut, onClear }) {
  const sq = (on) => ({ ...btn(on), width: 40, height: 40, padding: 0, fontSize: 16 });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 6, borderRight: '1px solid #1e293b', overflowY: 'auto', flex: '0 0 auto' }}>
      {TOOLS.map(([k, icon, label]) => (
        <button key={k} type="button" title={label} aria-label={label} style={sq(tool === k)} onClick={() => onTool(k)}>{icon}</button>
      ))}
      <button type="button" title="Zoom in" aria-label="Zoom in" style={sq(false)} onClick={onZoomIn}>＋</button>
      <button type="button" title="Zoom out" aria-label="Zoom out" style={sq(false)} onClick={onZoomOut}>－</button>
      <button type="button" title="Clear drawings" aria-label="Clear drawings" style={sq(false)} onClick={onClear}>🗑</button>
    </div>
  );
}

const TABS = [
  ['chart', 'Chart'],
  ['orders', 'Open Orders'],
  ['positions', 'Positions'],
  ['ai', 'Chart Study']
];

export function BottomBar({ tab, onTab, onBuy, onSell, price }) {
  const big = (bg) => ({
    flex: 1,
    padding: '12px 8px',
    border: 0,
    borderRadius: 10,
    background: bg,
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer'
  });
  const p = Number.isFinite(price) ? ` ₹${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '';
  return (
    <div style={{ position: 'sticky', bottom: 0, zIndex: 10, background: '#0b1220', borderTop: '1px solid #1e293b', padding: '6px 6px calc(6px + env(safe-area-inset-bottom))' }}>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
        {TABS.map(([k, label]) => (
          <button key={k} type="button" style={btn(tab === k)} onClick={() => onTab(k)}>{label}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
        <button type="button" style={big('#16a34a')} onClick={onBuy}>BUY{p}</button>
        <button type="button" style={big('#dc2626')} onClick={onSell}>SELL{p}</button>
      </div>
    </div>
  );
}
