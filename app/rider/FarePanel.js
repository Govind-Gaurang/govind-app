'use client';

import { VEHICLES, MAX_KM, inr } from './geo';

const pulse = { height: 64, borderRadius: 14, background: '#E2E8F0', animation: 'rg-pulse 1.2s ease-in-out infinite' };
const META = {
  BIKE: { icon: '🏍️', badge: 'FASTEST', eta: '2 mins away' },
  AUTO: { icon: '🛺', badge: 'DOORSTEP', eta: '3 mins away' },
  CAB: { icon: '🚕', badge: 'AC COMFORT', eta: '4 mins away' }
};

function dropClock(mins) {
  if (!Number.isFinite(mins)) return '';
  const d = new Date(Date.now() + (mins + 3) * 60000);
  return ' • Drop ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export default function FarePanel({ quote, vehicle, onVehicle, payMode, onPayMode, onBook, booking, bookError }) {
  const data = quote.data;
  const selected = data?.options?.find((o) => o.vehicle === vehicle);
  const meta = VEHICLES.find((v) => v.id === vehicle);

  if (quote.tooFar) {
    return (
      <div style={{ background: '#FEF2F2', border: '1.5px solid #DC2626', borderRadius: 14, padding: 14, textAlign: 'center' }}>
        <b style={{ color: '#991B1B' }}>Distance is {quote.km} km (maximum {MAX_KM} km)</b>
        <p style={{ fontSize: 13, color: '#475569', margin: '6px 0 10px' }}>For long-distance travel, book a flight or bus.</p>
        <a href="/tickets" style={{ display: 'block', padding: 12, background: '#0F172A', color: '#FACC15', borderRadius: 12, textDecoration: 'none', fontWeight: 700 }}>Book Flight / Bus →</a>
      </div>
    );
  }

  return (
    <div>
      <style>{'@keyframes rg-pulse{0%,100%{opacity:.5}50%{opacity:1}}'}</style>
      {quote.error && <p style={{ background: '#FEF2F2', color: '#991B1B', padding: 10, borderRadius: 12, fontSize: 13 }}>{quote.error}</p>}

      <div style={{ display: 'grid', gap: 8 }}>
        {VEHICLES.map((v) => {
          const opt = data?.options?.find((o) => o.vehicle === v.id);
          const m = META[v.id] || { icon: '🚘', badge: '', eta: '' };
          const active = vehicle === v.id;
          if (quote.loading) return <div key={v.id} style={pulse} />;
          return (
            <button key={v.id} type="button" onClick={() => onVehicle(v.id)} aria-pressed={active} disabled={!opt}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 14, border: active ? '2px solid #0F172A' : '1.5px solid #E2E8F0', background: active ? '#FEFCE8' : '#fff', opacity: opt ? 1 : 0.5 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
                <span aria-hidden="true" style={{ fontSize: 28, width: 42, height: 42, borderRadius: 12, background: active ? '#FACC15' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{m.icon}</span>
                <span>
                  <b style={{ fontSize: 15 }}>{v.label}</b>{' '}
                  {m.badge && <span style={{ fontSize: 10, fontWeight: 800, background: '#DCFCE7', color: '#15803D', padding: '2px 6px', borderRadius: 6 }}>{m.badge}</span>}
                  <br />
                  <small style={{ color: '#64748B' }}>{m.eta}{data ? dropClock(data.minutes) : ''} • 👤 {v.seats}</small>
                </span>
              </span>
              <b style={{ fontSize: 18, color: '#0F172A' }}>{opt ? inr(opt.fare) : '—'}</b>
            </button>
          );
        })}
      </div>

      {selected && !quote.loading && (
        <div style={{ marginTop: 10, background: '#F8FAFC', borderRadius: 12, padding: 12, fontSize: 13 }}>
          {selected.breakdown.map((r) => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}><span>{r.label}</span><span>{inr(r.amount)}</span></div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', marginTop: 6, paddingTop: 6, fontWeight: 800 }}><span>Total ({data.km} km)</span><span>{inr(selected.fare)}</span></div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        {new Array('UPI', 'CASH').map((m) => (
          <button key={m} type="button" onClick={() => onPayMode(m)} aria-pressed={payMode === m} style={{ flex: 1, padding: 11, borderRadius: 12, border: '1.5px solid ' + (payMode === m ? '#16A34A' : '#CBD5E1'), background: payMode === m ? '#DCFCE7' : '#fff', fontWeight: 700, fontSize: 14 }}>Pay {m}</button>
        ))}
      </div>

      {bookError && <p style={{ color: '#B91C1C', fontSize: 13, marginTop: 8, wordBreak: 'break-word' }}>{bookError}</p>}
      <button type="button" onClick={onBook} disabled={!selected || booking || quote.loading}
        style={{ marginTop: 10, width: '100%', padding: 15, background: '#FACC15', color: '#111', border: 0, borderRadius: 14, fontWeight: 900, fontSize: 16, opacity: !selected || booking || quote.loading ? 0.6 : 1 }}>
        {booking ? 'Booking…' : selected ? 'Book ' + (meta?.label || '') + ' • ' + inr(selected.fare) : 'Calculating fare…'}
      </button>
    </div>
  );
}
