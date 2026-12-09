'use client';

import { QUICK_PLACES, STOP_FEE, straightKm } from './geo';

const field = { width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: 12, border: '1.5px solid #0F172A', fontSize: 16, background: '#fff' };

export default function DestinationPanel({ pickup, dropText, onDropText, suggestions, onPickSuggestion, onQuick, showStop, onToggleStop, stopText, onStopText, voiceOk, onVoice, voiceMsg }) {
  const approx = (lat, lon) => (pickup.lat == null ? '' : `~${Math.round(straightKm(pickup.lat, pickup.lon, lat, lon) * 1.18)} km`);

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input aria-label="Drop location" value={dropText} onChange={(e) => onDropText(e.target.value)} placeholder="Where to? (type 3 letters)" autoComplete="off" style={{ ...field, flex: 1 }} />
        {voiceOk && (
          <button type="button" onClick={onVoice} aria-label="Voice search" style={{ padding: '0 14px', borderRadius: 12, border: '1.5px solid #111', background: '#FACC15', fontWeight: 800, fontSize: 14 }}>🎤 बोलें</button>
        )}
      </div>
      {voiceMsg && <p style={{ fontSize: 12, color: '#475569', margin: '6px 0 0' }}>{voiceMsg}</p>}

      {suggestions.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
          {suggestions.map((s, i) => (
            <li key={`${s.name}-${i}`} style={{ borderBottom: i === suggestions.length - 1 ? 0 : '1px solid #F1F5F9' }}>
              <button type="button" onClick={() => onPickSuggestion(s)} style={{ width: '100%', textAlign: 'left', padding: '10px 12px', border: 0, background: '#fff', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span><b style={{ fontSize: 14 }}>{s.name}</b><br /><small style={{ color: '#64748B' }}>{s.area}</small></span>
                <small style={{ color: '#16A34A', fontWeight: 700 }}>{approx(s.lat, s.lon)}</small>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" onClick={onToggleStop} style={{ width: '100%', marginTop: 8, padding: 10, borderRadius: 12, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 13, fontWeight: 700 }}>
        {showStop ? '− Remove extra stop' : `+ Add extra stop (+₹${STOP_FEE})`}
      </button>
      {showStop && <input aria-label="Extra stop" value={stopText} onChange={(e) => onStopText(e.target.value)} placeholder={`Extra stop location (+₹${STOP_FEE})`} style={{ ...field, marginTop: 8, border: '1px solid #CBD5E1' }} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10 }}>
        {QUICK_PLACES.map((p) => (
          <button key={p.name} type="button" onClick={() => onQuick(p)} style={{ padding: '8px 4px', borderRadius: 12, border: '1px solid #E2E8F0', background: '#F8FAFC', textAlign: 'center' }}>
            <b style={{ fontSize: 11, display: 'block' }}>{p.name}</b>
            <small style={{ fontSize: 10, color: '#16A34A', fontWeight: 700 }}>{approx(p.lat, p.lon)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
