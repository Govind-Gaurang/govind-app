'use client';

import { useEffect } from 'react';
import { VEHICLES, MAX_KM, inr } from './geo';

const pulse = { height: 64, borderRadius: 14, background: '#E2E8F0', animation: 'rg-pulse 1.2s ease-in-out infinite' };
const META = {
  BIKE: { icon: '🏍️', badge: 'FASTEST', eta: '2 mins away', desc: 'Comfortable bike rides across cities' },
  AUTO: { icon: '🛺', badge: 'DOORSTEP', eta: '3 mins away', desc: 'Quick local auto pickup' },
  CAB: { icon: '🚕', badge: 'FASTEST', eta: '3 mins away', desc: 'Affordable AC car rides across cities' },
  CAB_PREMIUM: { icon: '🚘', badge: 'PREMIUM AC', eta: '4 mins away', desc: 'Spacious sedan / SUV for long trips' }
};

function dropClock(mins) {
  if (!Number.isFinite(mins)) return '';
  const d = new Date(Date.now() + (mins + 3) * 60000);
  return ' • Drop ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export default function FarePanel({ quote, vehicle, onVehicle, onBook, booking, bookError }) {
  const data = quote.data;
  const km = Number(data?.km || 0);
  const isIntercity = km > 35;

  const visibleVehicles = data?.options
    ? VEHICLES.filter((v) => data.options.some((o) => o.vehicle === v.id))
    : VEHICLES;

  useEffect(() => {
    if (!data?.options?.length) return;
    const stillValid = data.options.some((o) => o.vehicle === vehicle);
    if (!stillValid) {
      onVehicle(data.options[0].vehicle);
    }
  }, [data, vehicle, onVehicle]);

  const selected = data?.options?.find((o) => o.vehicle === vehicle);
  const meta = VEHICLES.find((v) => v.id === vehicle);
  const activeTitle = meta ? (isIntercity ? meta.intercityLabel : meta.label) : '';

  if (quote.zoneBlocked) {
    return (
      <div style={{ background: '#FFFBEB', border: '1.5px solid #D97706', borderRadius: 16, padding: 16, textAlign: 'center' }}>
        <div style={{ fontSize: 28, marginBottom: 4 }}>🚧</div>
        <b style={{ color: '#92400E', fontSize: 15.5 }}>
          Service Coming Soon in {quote.zone?.taluka || 'this area'}!
        </b>
        <p style={{ fontSize: 13, color: '#78350F', margin: '6px 0 10px', lineHeight: 1.45 }}>
          હાલમાં <b>{quote.zone?.taluka} ({quote.zone?.district})</b> વિસ્તારમાં અમારી લોકલ રાઇડ સેવા ઉપલબ્ધ નથી. નજીકના ચાલુ શહેરમાંથી પિકઅપ પસંદ કરો.
        </p>
        {quote.zone?.allow_heavy_truck && (
          <div style={{ fontSize: 12, fontWeight: 800, color: '#15803D', background: '#DCFCE7', padding: '7px 10px', borderRadius: 10 }}>
            🚛 26–42 Ton Heavy Truck &amp; Intercity Logistics Available!
          </div>
        )}
      </div>
    );
  }

  if (quote.tooFar) {
    return (
      <div style={{ background: '#FEF2F2', border: '1.5px solid #DC2626', borderRadius: 14, padding: 14, textAlign: 'center' }}>
        <b style={{ color: '#991B1B' }}>Distance is {quote.km} km (maximum {MAX_KM} km)</b>
        <p style={{ fontSize: 13, color: '#475569', margin: '6px 0 10px' }}>For ultra-long distance travel, book a flight or bus.</p>
        <a href="/tickets" style={{ display: 'block', padding: 12, background: '#0F172A', color: '#FACC15', borderRadius: 12, textDecoration: 'none', fontWeight: 700 }}>Book Flight / Bus →</a>
      </div>
    );
  }

  return (
    <div>
      <style>{'@keyframes rg-pulse{0%,100%{opacity:.5}50%{opacity:1}}'}</style>
      {quote.error && <p style={{ background: '#FEF2F2', color: '#991B1B', padding: 10, borderRadius: 12, fontSize: 13 }}>{quote.error}</p>}

      {data && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: 12, color: '#475569' }}>
          <span><b>{km} km</b> road distance • {isIntercity ? '🛣️ Intercity Trip' : '🏙️ City Ride'}</span>
          <span>0% Commission</span>
        </div>
      )}

      <div style={{ display: 'grid', gap: 8 }}>
        {quote.loading ? [1, 2].map((i) => <div key={i} style={pulse} />) : visibleVehicles.map((v) => {
          const opt = data?.options?.find((o) => o.vehicle === v.id);
          const m = META[v.id] || { icon: '🚘', badge: '', eta: '', desc: '' };
          const active = vehicle === v.id;
          const title = isIntercity ? v.intercityLabel : v.label;
          return (
            <button key={v.id} type="button" onClick={() => onVehicle(v.id)} aria-pressed={active} disabled={!opt}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 14, border: active ? '2px solid #0F172A' : '1.5px solid #E2E8F0', background: active ? '#FEFCE8' : '#fff', opacity: opt ? 1 : 0.5 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
                <span aria-hidden="true" style={{ fontSize: 26, width: 42, height: 42, borderRadius: 12, background: active ? '#FACC15' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{m.icon}</span>
                <span>
                  <b style={{ fontSize: 15 }}>{title}</b>{' '}
                  {m.badge && <span style={{ fontSize: 10, fontWeight: 800, background: '#DCFCE7', color: '#15803D', padding: '2px 6px', borderRadius: 6 }}>{m.badge}</span>}
                  <br />
                  <small style={{ color: '#64748B' }}>{isIntercity ? m.desc : m.eta}{data ? dropClock(data.minutes) : ''} • 👤 {v.seats}</small>
                </span>
              </span>
              <b style={{ fontSize: 18, color: '#0F172A', flexShrink: 0 }}>{opt ? inr(opt.fare) : '—'}</b>
            </button>
          );
        })}
      </div>

      {bookError && <p style={{ color: '#B91C1C', fontSize: 13, marginTop: 8, wordBreak: 'break-word' }}>{bookError}</p>}
      {selected && !quote.loading && (
        <>
          <button type="button" onClick={onBook} disabled={booking}
            style={{ marginTop: 12, width: '100%', padding: 15, background: '#FACC15', color: '#111', border: 0, borderRadius: 14, fontWeight: 900, fontSize: 16, opacity: booking ? 0.6 : 1 }}>
            {booking ? 'Booking…' : 'Book ' + activeTitle + ' • ' + inr(selected.fare)}
          </button>
          <p style={{ fontSize: 11, color: '#64748B', textAlign: 'center', margin: '8px 0 0' }}>
            By booking, you agree to our{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: 800, textDecoration: 'underline' }}>
              Terms &amp; Conditions (PDF)
            </a>
            {' '}• Zero accident/theft liability on Govind SaaS.
          </p>
        </>
      )}
    </div>
  );
}
