'use client';

import { useEffect, useState } from 'react';
import { inr } from './geo';

const REASONS = [
  { label: 'Driver asked me to cancel', valid: true },
  { label: 'Driver is taking too long', valid: true },
  { label: 'Vehicle or driver does not match', valid: true },
  { label: 'Safety concern', valid: true },
  { label: 'Changed my plan', valid: false },
  { label: 'Booked by mistake', valid: false },
  { label: 'Other', valid: false }
];

const ASSIGNED = ['ACCEPTED', 'ARRIVING', 'ARRIVED'];
const TEXT = {
  ACCEPTED: 'Driver accepted your ride',
  ARRIVING: 'Driver is on the way',
  ARRIVED: 'Driver has arrived',
  STARTED: 'Trip in progress',
  COMPLETED: 'Trip completed',
  CANCELLED: 'Ride cancelled',
  NO_DRIVER_FOUND: 'No driver found nearby'
};
const QUICK_MESSAGES = [
  'I am at the pickup point',
  'Please call me',
  'How far are you?',
  'I have heavy luggage / goods'
];
const btn = (bg, color = '#fff') => ({ width: '100%', padding: 13, border: 0, borderRadius: 12, background: bg, color, fontWeight: 800, fontSize: 15 });

function tenDigits(p) {
  const d = String(p || '').replace(/\D/g, '').slice(-10);
  return d.length === 10 ? d : '';
}

function UpiQr({ link }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let off = false;
    import('qrcode')
      .then((m) => (m.default || m).toDataURL(link, { margin: 1, width: 220 }))
      .then((u) => { if (!off) setSrc(u); })
      .catch(() => { if (!off) setSrc(''); });
    return () => { off = true; };
  }, [link]);
  return src ? <img src={src} alt="UPI QR code to pay the driver" width={200} height={200} style={{ display: 'block', margin: '0 auto' }} /> : <p style={{ fontSize: 13, color: '#64748B' }}>Preparing QR…</p>;
}

export default function RideStep({ ride, tipTotal, error, onTip, onCancel, onRate, onDone }) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [stars, setStars] = useState(0);
  const [rated, setRated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chan, setChan] = useState('wa');
  const st = ride.status;
  const total = (Number(ride.fare) || 0) + tipTotal;
  const canCancel = st === 'SEARCHING' || ASSIGNED.includes(st);
  const upi = ride.driver?.upi || ride.driver?.upiId;
  const link = upi ? 'upi://pay?pa=' + encodeURIComponent(upi).replace('%40', '@') + '&pn=' + encodeURIComponent(ride.driver?.name || 'Driver') + '&am=' + total.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent('Rider Govind ' + ride.id) : '';
  const showQr = ride.payMode === 'UPI' && (st === 'STARTED' || st === 'COMPLETED');
  const driverPhone10 = tenDigits(ride.driver?.phone);
  const msgHref = (text) => (chan === 'wa'
    ? 'https://wa.me' + driverPhone10 + '?text=' + encodeURIComponent(text)
    : 'sms:+91' + driverPhone10 + '?body=' + encodeURIComponent(text));

  const chosen = REASONS.find((r) => r.label === reason);
  const estFee = st === 'SEARCHING' || !chosen || chosen.valid ? 0 : Math.min(Math.round(total * 0.1), 100);

  async function run(fn) {
    setBusy(true);
    try { return await fn(); } finally { setBusy(false); }
  }
  return (
    <div>
      <h2 style={{ fontSize: 18, margin: '0 0 4px' }}>{st === 'SEARCHING' ? 'Finding your driver…' : TEXT[st] || st}</h2>
      <p style={{ margin: '0 0 10px', fontSize: 13, color: '#475569' }}>{ride.vehicle} • {inr(total)} {tipTotal ? '(incl. ₹' + tipTotal + ' tip)' : ''} • {ride.payMode}</p>
      {error && <p style={{ color: '#B91C1C', fontSize: 13, wordBreak: 'break-word' }}>{error}</p>}

      {st === 'SEARCHING' && (
        <div style={{ background: '#FEFCE8', borderRadius: 12, padding: 12, marginBottom: 10 }}>
          <b style={{ fontSize: 13 }}>Add a tip to find a driver faster</b>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {[10, 20, 30].map((a) => (
              <button key={a} type="button" disabled={busy} onClick={() => run(() => onTip(a))} style={{ flex: 1, padding: 10, borderRadius: 10, border: '1.5px solid #CA8A04', background: '#fff', fontWeight: 800 }}>+₹{a}</button>
            ))}
          </div>
        </div>
      )}

      {(ASSIGNED.includes(st) || st === 'STARTED') && ride.driver && (
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10 }}>
          <b style={{ fontSize: 16 }}>{ride.driver.name}</b>
          <p style={{ margin: '2px 0 6px', fontSize: 13, color: '#475569' }}>{ride.driver.vehicleNo}{ride.driver.rating ? ' • ★ ' + ride.driver.rating : ''}</p>
          {ride.driver.phone && (
            <a href={'tel:' + ride.driver.phone} style={{ display: 'inline-block', padding: '7px 14px', borderRadius: 8, background: '#16A34A', color: '#fff', fontSize: 13, fontWeight: 800, textDecoration: 'none' }}>📞 Call driver</a>
          )}

          {driverPhone10 && (
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <small style={{ fontWeight: 800, color: '#475569' }}>Quick message to driver</small>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[['wa', 'WhatsApp'], ['sms', 'SMS']].map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setChan(id)} style={{ padding: '5px 10px', borderRadius: 99, border: chan === id ? '1.5px solid #0F172A' : '1px solid #CBD5E1', background: chan === id ? '#0F172A' : '#fff', color: chan === id ? '#FACC15' : '#475569', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>{label}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {QUICK_MESSAGES.map((m) => (
                  <a key={m} href={msgHref(m)} target={chan === 'wa' ? '_blank' : undefined} rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '8px 6px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#F8FAFC', color: '#0F172A', fontSize: 12.5, fontWeight: 700, textAlign: 'center', textDecoration: 'none', lineHeight: 1.25 }}>{m}</a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {ASSIGNED.includes(st) && ride.otp && (
        <div style={{ background: '#0F172A', color: '#FACC15', borderRadius: 12, padding: 12, textAlign: 'center', marginBottom: 10 }}>
          <small style={{ color: '#CBD5E1' }}>Share this PIN with the driver to start</small>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 8 }}>{ride.otp}</div>
        </div>
      )}

      {showQr && (
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10, textAlign: 'center' }}>
          <b style={{ fontSize: 14 }}>Pay driver directly: {inr(total)}</b>
          {link ? <UpiQr link={link} /> : <p style={{ fontSize: 13, color: '#B91C1C' }}>Driver payment details are not available. Please pay in cash or ask support.</p>}
        </div>
      )}

      {st === 'COMPLETED' && !rated && (
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <b>Rate your trip</b>
          <div style={{ fontSize: 34 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={n + ' star'} disabled={busy} onClick={() => run(async () => { setStars(n); if (await onRate(n)) setRated(true); })} style={{ border: 0, background: 'none', fontSize: 34, color: n <= stars ? '#F59E0B' : '#CBD5E1' }}>★</button>
            ))}
          </div>
        </div>
      )}
      {st === 'COMPLETED' && rated && <p style={{ textAlign: 'center', color: '#15803D', fontWeight: 700 }}>Thank you for your rating!</p>}

      {canCancel && !cancelOpen && <button type="button" onClick={() => setCancelOpen(true)} style={btn('#FEE2E2', '#B91C1C')}>Cancel ride</button>}
      {canCancel && cancelOpen && (
        <div style={{ border: '1px solid #FECACA', borderRadius: 12, padding: 12 }}>
          <b style={{ fontSize: 14 }}>Why are you cancelling?</b>
          {REASONS.map((r) => (
            <label key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', fontSize: 14, borderBottom: '1px solid #F8FAFC' }}>
              <input type="radio" name="reason" checked={reason === r.label} onChange={() => setReason(r.label)} />
              <span style={{ flex: 1 }}>{r.label}</span>
              {r.valid && st !== 'SEARCHING' && <span style={{ fontSize: 11, color: '#15803D', fontWeight: 700 }}>No fee</span>}
            </label>
          ))}
          {reason && <p style={{ margin: '8px 0 4px', fontSize: 13, fontWeight: 800 }}>Estimated cancellation fee: ₹{estFee}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" onClick={() => setCancelOpen(false)} style={{ ...btn('#F1F5F9', '#0F172A'), flex: 1 }}>Keep ride</button>
            <button type="button" disabled={!reason || busy} onClick={() => run(() => onCancel(reason))} style={{ ...btn('#DC2626'), flex: 1, opacity: !reason || busy ? 0.6 : 1 }}>{busy ? 'Cancelling…' : 'Confirm cancel'}</button>
          </div>
        </div>
      )}

      {!canCancel && st !== 'STARTED' && (
        <button type="button" onClick={onDone} style={{ ...btn('#0F172A'), marginTop: 10 }}>Done</button>
      )}
    </div>
  );
}
