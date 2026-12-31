'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiJson, inr } from './geo';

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
const RIDER_QUICK = [
  'Are you coming ❓',
  'Waiting at pickup 📍',
  'My location is as per map 🗺️',
  'Message when reached 💬'
];
const btn = (bg, color = '#fff') => ({ width: '100%', padding: 13, border: 0, borderRadius: 12, background: bg, color, fontWeight: 800, fontSize: 15 });

function tenDigits(p) {
  const d = String(p || '').replace(/\D/g, '').slice(-10);
  return d.length === 10 ? d : '';
}

function kmBetween(aLat, aLon, bLat, bLon) {
  const la1 = Number(aLat), lo1 = Number(aLon), la2 = Number(bLat), lo2 = Number(bLon);
  if (![la1, lo1, la2, lo2].every(Number.isFinite)) return null;
  const R = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * R) / 2) ** 2 + Math.cos(la1 * R) * Math.cos(la2 * R) * Math.sin(((lo2 - lo1) * R) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function chatRequest(url, opts) {
  const o = opts || {};
  return apiJson(url, { method: o.method || 'GET', headers: { 'Content-Type': 'application/json' }, body: o.body }, 12000);
}

const CHAT_ROLE = 'rider';
const CHAT_MIC_LANGS = [['en-IN', 'EN'], ['gu-IN', 'ગુ'], ['hi-IN', 'हि']];

function chatTime(m) { return new Date(m && m.created_at ? m.created_at : 0).getTime(); }

function useRideChat({ rideId, enabled, fast }) {
  const [messages, setMessages] = useState([]);
  const [chatErr, setChatErr] = useState('');

  const load = useCallback(async () => {
    if (!rideId) return;
    try {
      const d = await chatRequest('/api/ride/chat?rideId=' + encodeURIComponent(rideId) + '&as=' + CHAT_ROLE);
      const list = Array.isArray(d && d.messages) ? d.messages : [];
      setMessages((prev) => {
        const pend = prev.filter((m) => m.pending && !list.some((s) => s.sender === m.sender && s.body === m.body && Math.abs(chatTime(s) - chatTime(m)) < 15000));
        return list.concat(pend);
      });
    } catch (e) {}
  }, [rideId]);

  useEffect(() => { setMessages([]); setChatErr(''); }, [rideId]);

  useEffect(() => {
    if (!enabled || !rideId) return undefined;
    load();
    const iv = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') load();
    }, fast ? 3000 : 6000);
    return () => clearInterval(iv);
  }, [enabled, rideId, fast, load]);

  const send = useCallback(async (text) => {
    const body = String(text || '').trim().slice(0, 500);
    if (!body || !rideId) return false;
    const temp = { id: 'tmp-' + Date.now(), sender: CHAT_ROLE, body, created_at: new Date().toISOString(), pending: true };
    setMessages((m) => m.concat([temp]));
    setChatErr('');
    try {
      const d = await chatRequest('/api/ride/chat', { method: 'POST', body: JSON.stringify({ rideId, sender: CHAT_ROLE, body }) });
      setMessages((m) => m.filter((x) => x.id !== temp.id).concat(d && d.message ? [d.message] : []));
      return true;
    } catch (e) {
      setMessages((m) => m.filter((x) => x.id !== temp.id));
      setChatErr(e && e.message ? e.message : 'Message not sent.');
      return false;
    }
  }, [rideId]);

  return { messages, send, chatErr, reload: load };
}

function useChatUnread(messages, open) {
  const [seen, setSeen] = useState(0);
  const others = messages.filter((m) => m.sender !== CHAT_ROLE).length;
  useEffect(() => { if (open) setSeen(others); }, [open, others]);
  return open ? 0 : Math.max(0, others - seen);
}
function ChatSheet({ title, quick, messages, onSend, onClose, closed, err }) {
  const [text, setText] = useState('');
  const [qOpen, setQOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState(0);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const recRef = useRef(null);
  const endRef = useRef(null);

  const byId = {};
  messages.forEach((m) => { byId[m.id] = m; });
  const list = Object.keys(byId).map((k) => byId[k]).sort((a, b) => chatTime(a) - chatTime(b));

  useEffect(() => {
    if (endRef.current && endRef.current.scrollIntoView) endRef.current.scrollIntoView({ block: 'end' });
  }, [list.length]);

  useEffect(() => () => { try { if (recRef.current) recRef.current.stop(); } catch (e) {} }, []);

  async function sendNow(t) {
    const v = String(t == null ? text : t).trim();
    if (!v || sending || closed) return;
    setSending(true);
    const ok = await onSend(v);
    if (ok && t == null) setText('');
    setSending(false);
  }

  function toggleMic() {
    const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    if (!SR) { setNote('Voice typing is not supported in this browser.'); return; }
    if (listening) { try { if (recRef.current) recRef.current.stop(); } catch (e) {} return; }
    setNote('');
    const rec = new SR();
    rec.lang = CHAT_MIC_LANGS[micLang][0];
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const r = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      if (r) setText((cur) => (cur ? cur + ' ' : '') + r);
    };
    rec.onerror = () => { setNote('Could not hear you. Please try again.'); setListening(false); };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try { rec.start(); } catch (e) { setListening(false); }
  }

  const clock = (m) => new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const isSeen = (m) => list.some((x) => x.sender !== CHAT_ROLE && chatTime(x) > chatTime(m));

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, height: '88vh', background: '#fff', borderRadius: '18px 18px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 -8px 30px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#0F172A', color: '#fff' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, fontSize: 15.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
            <div style={{ fontSize: 11.5, color: '#94A3B8' }}>{closed ? 'Chat closed' : 'Live chat'}</div>
          </div>
          <button type="button" aria-label="Close chat" onClick={onClose} style={{ width: 38, height: 38, borderRadius: 19, border: 0, background: '#1E293B', color: '#fff', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: '#F1F5F9', padding: 12 }}>
          {list.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#64748B', fontSize: 13, marginTop: 24 }}>No messages yet. Tap Quick Chat or type below.</div>
          ) : null}
          {list.map((m) => {
            const mine = m.sender === CHAT_ROLE;
            return (
              <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                <div style={{ maxWidth: '80%', padding: '8px 11px', borderRadius: mine ? '14px 14px 3px 14px' : '14px 14px 14px 3px', background: mine ? '#FACC15' : '#fff', color: '#0F172A', border: mine ? '0' : '1px solid #E2E8F0', fontSize: 14.5, lineHeight: 1.35, wordBreak: 'break-word' }}>
                  {m.body}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 3, fontSize: 10.5, color: '#475569' }}>
                    <span>{clock(m)}</span>
                    {mine ? <span style={{ fontWeight: 900, color: m.pending ? '#94A3B8' : isSeen(m) ? '#2563EB' : '#64748B' }}>{m.pending ? '✓' : '✓✓'}</span> : null}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {err ? <div style={{ padding: '6px 12px', background: '#FEF2F2', color: '#B91C1C', fontSize: 12.5, fontWeight: 700 }}>{err}</div> : null}
        {note ? <div style={{ padding: '6px 12px', background: '#FFFBEB', color: '#92400E', fontSize: 12.5, fontWeight: 700 }}>{note}</div> : null}

        {closed ? (
          <div style={{ padding: 14, textAlign: 'center', fontSize: 13, color: '#64748B', borderTop: '1px solid #E2E8F0' }}>This trip has ended. You can no longer send messages.</div>
        ) : (
          <div style={{ borderTop: '1px solid #E2E8F0', background: '#fff', paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <button type="button" onClick={() => setQOpen((v) => !v)} style={{ width: '100%', padding: '10px 14px', border: 0, background: '#fff', textAlign: 'left', fontWeight: 900, fontSize: 13.5, color: '#0F172A', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
              <span>⚡ Quick Chat</span>
              <span style={{ color: '#64748B' }}>{qOpen ? '▼' : '▲'}</span>
            </button>
            {qOpen ? (
              <div style={{ display: 'grid', gap: 6, padding: '0 12px 10px' }}>
                {quick.map((q) => (
                  <button key={q} type="button" disabled={sending} onClick={() => sendNow(q)} style={{ padding: '11px 12px', borderRadius: 12, border: '1.5px solid #CBD5E1', background: '#F8FAFC', textAlign: 'left', fontSize: 14, fontWeight: 700, color: '#0F172A', cursor: 'pointer' }}>{q}</button>
                ))}
              </div>
            ) : null}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px 10px' }}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') sendNow(); }}
                placeholder="Type here"
                maxLength={500}
                style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '11px 14px', borderRadius: 22, border: '1.5px solid #CBD5E1', fontSize: 16 }}
              />
              <button type="button" onClick={() => setMicLang((i) => (i + 1) % CHAT_MIC_LANGS.length)} aria-label="Voice language" style={{ minWidth: 34, height: 34, borderRadius: 17, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>{CHAT_MIC_LANGS[micLang][1]}</button>
              <button type="button" onClick={toggleMic} aria-label="Voice typing" style={{ width: 44, height: 44, borderRadius: 22, border: 0, background: listening ? '#DC2626' : '#E2E8F0', color: listening ? '#fff' : '#0F172A', fontSize: 19, cursor: 'pointer' }}>🎤</button>
              <button type="button" disabled={sending || !text.trim()} onClick={() => sendNow()} style={{ height: 44, padding: '0 16px', borderRadius: 22, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 900, fontSize: 14, opacity: sending || !text.trim() ? 0.5 : 1, cursor: 'pointer' }}>Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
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
  const [chatOpen, setChatOpen] = useState(false);
  const st = ride.status;
  const total = (Number(ride.fare) || 0) + tipTotal;
  const canCancel = st === 'SEARCHING' || ASSIGNED.includes(st);
  const upi = ride.driver?.upi || ride.driver?.upiId;
  const link = upi ? 'upi://pay?pa=' + encodeURIComponent(upi).replace('%40', '@') + '&pn=' + encodeURIComponent(ride.driver?.name || 'Driver') + '&am=' + total.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent('Rider Govind ' + ride.id) : '';
  const showQr = ride.payMode === 'UPI' && (st === 'STARTED' || st === 'COMPLETED');
  const driverPhone10 = tenDigits(ride.driver?.phone);

  const hasDriver = !!ride.driver && (ASSIGNED.includes(st) || st === 'STARTED');
  const chatClosed = !hasDriver;
  const chat = useRideChat({ rideId: ride.id, enabled: hasDriver, fast: chatOpen });
  const unread = useChatUnread(chat.messages, chatOpen);
  const driverFirst = String(ride.driver?.name || 'Captain').trim().split(/\s+/)[0] || 'Captain';

  useEffect(() => { if (!hasDriver) setChatOpen(false); }, [hasDriver]);

  const awayKm = ride.driver && ride.pickup ? kmBetween(ride.driver.lat, ride.driver.lon, ride.pickup.lat, ride.pickup.lon) : null;
  const mins = awayKm != null ? Math.max(1, Math.round(((awayKm * 1.3) / 25) * 60)) : null;
  let headline = '';
  if (st === 'ARRIVED') headline = 'Captain has reached your pickup point';
  else if (st === 'ACCEPTED' || st === 'ARRIVING') {
    headline = mins != null
      ? 'Pickup in ' + mins + ' min' + (mins > 1 ? 's' : '') + ' • Captain ' + awayKm.toFixed(1) + ' km away'
      : 'Captain is on the way to your pickup';
  }
  const pinDigits = String(ride.otp || '').replace(/\D/g, '').slice(0, 4).split('');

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

      {headline ? (
        <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: '11px 13px', marginBottom: 10, fontSize: 15, fontWeight: 900 }}>{headline}</div>
      ) : null}

      {ASSIGNED.includes(st) && pinDigits.length > 0 && (
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10, background: '#fff' }}>
          <small style={{ fontWeight: 800, color: '#475569' }}>Start your order with PIN</small>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 52, borderRadius: 10, border: '2px solid #0F172A', background: '#FEFCE8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: '#0F172A' }}>{pinDigits[i] || ''}</div>
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 6 }}>Share this PIN with the captain only when you are ready to start.</div>
        </div>
      )}

      {hasDriver && (
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10, background: '#fff' }}>
          <b style={{ fontSize: 16 }}>{ride.driver.name}</b>
          <p style={{ margin: '2px 0 10px', fontSize: 13, color: '#475569' }}>{ride.driver.vehicleNo}{ride.driver.rating ? ' • ★ ' + ride.driver.rating : ''}</p>
          <div style={{ display: 'grid', gridTemplateColumns: ride.driver.phone ? '1fr 2fr' : '1fr', gap: 8 }}>
            {ride.driver.phone ? (
              <a href={driverPhone10 ? 'tel:+91' + driverPhone10 : 'tel:' + ride.driver.phone} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 12, background: '#16A34A', color: '#fff', fontSize: 15, fontWeight: 900, textDecoration: 'none' }}>📞 Call</a>
            ) : null}
            <button type="button" onClick={() => setChatOpen(true)} style={{ position: 'relative', minHeight: 48, borderRadius: 12, border: '1.5px solid #0F172A', background: '#F8FAFC', color: '#0F172A', fontSize: 14.5, fontWeight: 900, cursor: 'pointer' }}>
              💬 Message {driverFirst}
              {unread > 0 ? <span style={{ position: 'absolute', top: -7, right: -4, minWidth: 22, height: 22, borderRadius: 11, background: '#DC2626', color: '#fff', fontSize: 12, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{unread}</span> : null}
            </button>
          </div>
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

      {chatOpen && ride.driver ? (
        <ChatSheet
          title={'Chat with ' + ride.driver.name}
          quick={RIDER_QUICK}
          messages={chat.messages}
          onSend={chat.send}
          onClose={() => setChatOpen(false)}
          closed={chatClosed}
          err={chat.chatErr}
        />
      ) : null}
    </div>
  );
}
