'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { capApi } from '../../lib/partner/client';
import { usePolling, useDutyGps, useWakeLock } from '../../lib/captain/liveHooks';
import LiveMap from '../rider/LiveMap';

const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 13, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 14.5, marginTop: 8, cursor: 'pointer' });
const fmtDate = (d) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);

const GOODS_VEHICLES = ['eeco', 'chhota_hathi', 'bolero', 'truck', 'medium_truck', 'heavy_truck', 'container'];
const isGoods = (v) => GOODS_VEHICLES.indexOf(String(v || '').toLowerCase()) >= 0;
const kmBetween = (aLat, aLon, bLat, bLon) => {
  const la1 = Number(aLat); const lo1 = Number(aLon); const la2 = Number(bLat); const lo2 = Number(bLon);
  if (![la1, lo1, la2, lo2].every(Number.isFinite)) return null;
  const R = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * R) / 2) ** 2 + Math.cos(la1 * R) * Math.cos(la2 * R) * Math.sin(((lo2 - lo1) * R) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const badge = (bg, col = '#fff') => ({ background: bg, color: col, padding: '6px 11px', borderRadius: 9, fontSize: 13, fontWeight: 900 });
const cargoBox = { marginTop: 8, padding: 10, borderRadius: 10, background: '#FEF3C7', border: '2px solid #F59E0B', color: '#78350F', fontWeight: 800, fontSize: 13.5, lineHeight: 1.4, wordBreak: 'break-word' };
const cargoTitle = { fontSize: 10.5, letterSpacing: 0.6, color: '#92400E', fontWeight: 900, marginBottom: 3 };

const MONTH_RATES = { eeco: 999, chhota_hathi: 1199, bolero: 1699, medium_truck: 2199, heavy_truck: 2999, container: 3499 };

const CAPTAIN_QUICK = [
  'I am on my way to your pickup location',
  'Reached pickup point',
  'Please share exact location',
  'I will reach in 5 minutes'
];

function chatRequest(url, opts) {
  const o = opts || {};
  return capApi(url, o.method === 'POST' ? { method: 'POST', body: o.body } : {});
}

function customerPhone(r) {
  if (!r) return '';
  const direct = String(r.customer_phone || '').replace(/\D/g, '').slice(-10);
  if (direct.length === 10) return direct;
  const s = String(r.stop_text || '');
  const m = s.match(/\((\d{10})\)/) || s.match(/(?:^|\D)(\d{10})(?:\D|$)/);
  return m ? m[1] : '';
}

const CHAT_ROLE = 'captain';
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
const DASH_TXT = {
  gu: {
    congrats: '🎫 અભિનંદન!',
    shiftTicket: 'તમારો Part-Time Shift SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% રાઇડ કમિશન)!',
    dayTicket: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી તમારો SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!`,
    monthTicket: '30 દિવસ સુધી તમારો SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!',
    shiftHint: 'પાર્ટ-ટાઇમ શિફ્ટ (8–12, 12–4, 4–7, 7–11) માટે SaaS Platform Access રિચાર્જ — 0% રાઇડ કમિશન, ગ્રાહક પાસેથી મળતા પૂરા પૈસા તમારા!',
    dayHint: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી SaaS Platform Access રિચાર્જ (0% કમિશન).`,
    monthHint: 'આજથી 30 દિવસ સુધી SaaS Platform Access રિચાર્જ (0% કમિશન — ગ્રાહક પાસેથી 100% સીધા પૈસા તમારા!).'
  },
  hi: {
    congrats: '🎫 बधाई हो!',
    shiftTicket: 'आपका Part-Time Shift SaaS Platform Access पास शुरू हो गया है (0% राइड कमीशन)!',
    dayTicket: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक आपका SaaS Platform Access पास शुरू हो गया है (0% कमीशन)!`,
    monthTicket: '30 दिनों तक आपका SaaS Platform Access पास शुरू हो गया है (0% कमीशन)!',
    shiftHint: 'पार्ट-टाइम शिफ्ट (8–12, 12–4, 4–7, 7–11) के लिए SaaS Platform Access रिचार्ज — 0% राइड कमीशन, ग्राहक से मिलने वाले पूरे पैसे आपके!',
    dayHint: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक SaaS Platform Access रिचार्ज (0% कमीशन)।`,
    monthHint: 'आज से 30 दिनों तक SaaS Platform Access रिचार्ज (0% कमीशन — ग्राहक से 100% सीधे पैसे आपके!).'
  },
  en: {
    congrats: '🎫 Congratulations!',
    shiftTicket: 'Your Part-Time Shift SaaS Platform Access Pass is active (0% Ride Commission)!',
    dayTicket: (dt) => `Your Full Day SaaS Platform Access Pass is active until 12:00 Midnight today (${dt})!`,
    monthTicket: 'Your 30-Day SaaS Platform Access Pass is active (0% Ride Commission)!',
    shiftHint: 'Part-Time Shift (8–12, 12–4, 4–7, 7–11) SaaS Platform Software Recharge — 0% Ride Commission, 100% of customer fare stays with you!',
    dayHint: (dt) => `Full Day SaaS Platform Software Recharge valid until 12:00 Midnight today (${dt}) — 0% Ride Commission.`,
    monthHint: '30-Day SaaS Platform Software Recharge valid for 30 days — 0% Commission, 100% of customer fare stays with you!'
  }
};

export default function CaptainDashboard({ driver, gps, onRefresh, onEditSetup }) {
  const [tab, setTab] = useState('home');
  const [planData, setPlanData] = useState(null);
  const [selectedKind, setSelectedKind] = useState('month');
  const [ticket, setTicket] = useState(null);
  const [active, setActive] = useState(null);
  const [offers, setOffers] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [goToOpen, setGoToOpen] = useState(false);
  const [goToArea, setGoToArea] = useState('');
  const [goToActive, setGoToActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const offerKeyRef = useRef('');
  const [chatOpen, setChatOpen] = useState(false);

  const L = DASH_TXT[driver?.lang] || DASH_TXT.en;
  useWakeLock(!!driver?.online);

  const chatLive = !!active && ['accepted', 'arrived', 'started'].indexOf(active.status) >= 0;
  const chat = useRideChat({ rideId: active ? active.id : '', enabled: chatLive, fast: chatOpen });
  const chatUnread = useChatUnread(chat.messages, chatOpen);
  const custPhone = customerPhone(active);
  useEffect(() => { if (!chatLive) setChatOpen(false); }, [chatLive]);

  const { pos: livePos, error: gpsErr, latest: latestGps } = useDutyGps({
    enabled: !!driver?.online,
    send: (fix) => capApi(`/api/partner/rides?lat=${fix.lat}&lon=${fix.lon}`)
  });

  const curLat = livePos?.lat || gps?.lat || driver?.lat || null;
  const curLon = livePos?.lon || gps?.lon || driver?.lon || null;

  const loadPlans = useCallback(async () => {
    try {
      const d = await capApi('/api/partner/wallet/plans');
      setPlanData(d);
    } catch {}
  }, []);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  const { kick: refreshOrders } = usePolling(
    async () => {
      const f = latestGps.current;
      const q = f ? `?lat=${f.lat}&lon=${f.lon}` : curLat && curLon ? `?lat=${curLat}&lon=${curLon}` : '';
      const d = await capApi(`/api/partner/rides${q}`);
      setActive(d.active || null);
      const next = Array.isArray(d.offers) ? d.offers : [];
      const k = next.map((o) => o.id).join('|');
      if (k !== offerKeyRef.current) {
        offerKeyRef.current = k;
        setOffers(next);
      }
    },
    { enabled: !!driver?.online, intervalMs: 4000 }
  );

  async function toggleOnline() {
    setBusy(true); setErr('');
    try {
      let lat = curLat;
      let lon = curLon;
      if (!driver.online && (!lat || !lon) && navigator.geolocation) {
        const p = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 10000 }));
        lat = p.coords.latitude;
        lon = p.coords.longitude;
      }
      if (!driver.online && (!lat || !lon)) {
        throw new Error('Turn on GPS (Precise Location) to go ON DUTY.');
      }
      await capApi('/api/partner/online', {
        method: 'POST',
        body: JSON.stringify({ online: !driver.online, lat, lon })
      });
      await onRefresh();
      refreshOrders();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function paySelectedPlan(kind) {
    setBusy(true); setErr('');
    try {
      const o = await capApi('/api/partner/wallet/order', { method: 'POST', body: JSON.stringify({ kind }) });
      if (typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: o.keyId,
          amount: o.amount,
          currency: 'INR',
          name: 'Govind Captain SaaS',
          description: `${kind.toUpperCase()} Platform Access Recharge`,
          order_id: o.orderId,
          handler: async (resp) => {
            const v = await capApi('/api/partner/wallet/verify', { method: 'POST', body: JSON.stringify(resp) });
            if (v?.order) setTicket(v.order);
            await Promise.all([onRefresh(), loadPlans()]);
          }
        });
        rzp.open();
      } else {
        setErr('Payment checkout loading. Please retry in 2 seconds.');
      }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function rideAction(action, rideId, extra = {}) {
    setBusy(true); setErr('');
    try {
      const d = await capApi('/api/partner/rides', { method: 'POST', body: JSON.stringify({ action, rideId, ...extra }) });
      setActive(action === 'complete' ? null : d.ride || null);
      if (action === 'complete') { setPinInput(''); await onRefresh(); }
      refreshOrders();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const veh = driver?.vehicle_type || 'bike';
  const isCommercial = !!MONTH_RATES[veh];
  const fallbackPlans = isCommercial
    ? [{ kind: 'month', baseInr: MONTH_RATES[veh], feeInr: Number((MONTH_RATES[veh] * 0.024).toFixed(2)), totalInr: Number((MONTH_RATES[veh] * 1.024).toFixed(2)), locked: false }]
    : [
        { kind: 'shift', baseInr: veh === 'cab' ? 39 : veh === 'auto' ? 22 : 15, feeInr: veh === 'cab' ? 0.94 : veh === 'auto' ? 0.53 : 0.36, totalInr: veh === 'cab' ? 39.94 : veh === 'auto' ? 22.53 : 15.36, locked: false },
        { kind: 'day', baseInr: veh === 'cab' ? 69 : veh === 'auto' ? 39 : 25, feeInr: veh === 'cab' ? 1.66 : veh === 'auto' ? 0.94 : 0.60, totalInr: veh === 'cab' ? 70.66 : veh === 'auto' ? 39.94 : 25.60, locked: false },
        { kind: 'month', baseInr: veh === 'cab' ? 1199 : veh === 'auto' ? 799 : 499, feeInr: veh === 'cab' ? 28.78 : veh === 'auto' ? 19.18 : 11.98, totalInr: veh === 'cab' ? 1227.78 : veh === 'auto' ? 818.18 : 510.98, locked: false }
      ];

  const plans = (planData?.plans || fallbackPlans).filter((p) => p.kind !== 'topup');
  const currentPass = planData?.current || null;
  const shiftInfo = planData?.shift || { label: '8 AM–12 PM, 12–4, 4–7, 7–11 PM' };
  const chosen = plans.find((p) => p.kind === selectedKind && !p.locked) || plans.find((p) => !p.locked) || plans[0];
  const activeFare = active ? Math.round((Number(active.fare_paise) + Number(active.tip_paise || 0)) / 100) : 0;
  const activeTip = active ? Math.round(Number(active.tip_paise || 0) / 100) : 0;
  const activeGoods = active ? isGoods(active.vehicle || veh) : false;
  const activePickKm = active && ['accepted', 'arrived'].includes(active.status) ? kmBetween(curLat, curLon, active.pickup_lat, active.pickup_lon) : null;
  const filteredOffers = goToActive && goToArea.trim()
    ? offers.filter((o) => String(o.drop_text || '').toLowerCase().includes(goToArea.trim().toLowerCase()))
    : offers;

  return (
    <div style={{ padding: '4px 0 64px' }}>
      {(err || gpsErr) && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err || gpsErr}</p>}

      <div style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px' }}>
        <div>
          <small style={{ color: '#64748B', fontWeight: 700 }}>{veh.toUpperCase()} • 0% Commission</small>
          <div style={{ fontSize: 13.5, fontWeight: 900, color: currentPass ? '#15803D' : '#B45309', marginTop: 2 }}>
            {currentPass ? `✅ ${currentPass.kind.toUpperCase()} Pass Active` : '⚠️ No Active SaaS Pass'}
          </div>
        </div>
        <button type="button" disabled={busy} onClick={toggleOnline} style={{ padding: '10px 18px', borderRadius: 999, border: '2px solid ' + (driver.online ? '#16A34A' : '#CBD5E1'), background: driver.online ? '#16A34A' : '#F1F5F9', color: driver.online ? '#fff' : '#475569', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
          {driver.online ? '🟢 ON DUTY' : '⚪ OFF DUTY'}
        </button>
      </div>

      {ticket && (
        <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
          <b style={{ fontSize: 16, color: '#15803D' }}>{L.congrats}</b>
          <p style={{ fontSize: 13, margin: '6px 0', color: '#0F172A' }}>
            {ticket.result === 'pass_shift'
              ? L.shiftTicket
              : ticket.result === 'pass_day'
              ? L.dayTicket(fmtDate(new Date()))
              : L.monthTicket}
          </p>
          <button type="button" onClick={() => setTicket(null)} style={{ ...btn('#16A34A', '#fff'), padding: 8, fontSize: 12 }}>OK</button>
        </div>
      )}
      {tab === 'home' && (
        <>
          {active ? (
            <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
              <b style={{ fontSize: 16, color: '#15803D' }}>Active Order ({active.status.toUpperCase()}) • ₹{activeFare}</b>
              {activeTip > 0 && <span style={{ marginLeft: 8, background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{activeTip} Tip</span>}
              {activeGoods && (
                <div style={{ margin: '8px 0' }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {activePickKm != null && <span style={badge('#0F172A', '#FACC15')}>Pickup {activePickKm.toFixed(1)} km away</span>}
                    <span style={badge('#1D4ED8')}>Trip {active.km} km</span>
                    <span style={badge('#15803D')}>Net fare ₹{activeFare}</span>
                  </div>
                  <div style={cargoBox}>
                    <div style={cargoTitle}>LOAD DETAILS (CARGO / TONNAGE / COMPANY)</div>
                    {active.stop_text || 'No load details were given. Call the customer to confirm the load.'}
                  </div>
                </div>
              )}
              <p style={{ fontSize: 13, margin: '6px 0' }}><b>Pickup:</b> {active.pickup_text}<br /><b>Drop:</b> {active.drop_text}{active.stop_text && !activeGoods ? <><br /><b>Details:</b> {active.stop_text}</> : null}</p>
              <div style={{ display: 'grid', gridTemplateColumns: custPhone ? '1fr 1fr' : '1fr', gap: 8, marginTop: 8 }}>
                {custPhone ? (
                  <a href={'tel:+91' + custPhone} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 12, background: '#16A34A', color: '#fff', fontSize: 14.5, fontWeight: 900, textDecoration: 'none' }}>📞 Call Customer</a>
                ) : null}
                <button type="button" onClick={() => setChatOpen(true)} style={{ position: 'relative', minHeight: 48, borderRadius: 12, border: '1.5px solid #0F172A', background: '#fff', color: '#0F172A', fontSize: 14.5, fontWeight: 900, cursor: 'pointer' }}>
                  💬 Chat with Customer
                  {chatUnread > 0 ? <span style={{ position: 'absolute', top: -7, right: -4, minWidth: 22, height: 22, borderRadius: 11, background: '#DC2626', color: '#fff', fontSize: 12, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{chatUnread}</span> : null}
                </button>
              </div>
              {!custPhone ? <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>Customer phone is not shared for this order. Use Chat to talk to the customer.</div> : null}
              {active.status === 'accepted' && <button type="button" disabled={busy} onClick={() => rideAction('arrived', active.id)} style={btn('#2563EB', '#fff')}>📍 Arrived at Pickup</button>}
              {['accepted', 'arrived'].includes(active.status) && (
                <div style={{ marginTop: 10 }}>
                  <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Ask Customer 4-Digit PIN" inputMode="numeric" maxLength={4} style={{ width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10, border: '1.5px solid #0F172A', fontSize: 18, fontWeight: 800, textAlign: 'center', letterSpacing: 6 }} />
                  <button type="button" disabled={busy} onClick={() => rideAction('start', active.id, { pin: pinInput })} style={btn('#16A34A', '#fff')}>Verify PIN &amp; Start</button>
                </div>
              )}
              {active.status === 'started' && (
                <div style={{ marginTop: 10 }}>
                  <button type="button" disabled={busy} onClick={() => rideAction('complete', active.id, { payMode: 'cash' })} style={btn('#16A34A', '#fff')}>✅ Payment Collected Directly • Complete</button>
                </div>
              )}
            </div>
          ) : (
            filteredOffers.map((o) => {
              const tipAmt = Math.round(Number(o.tip_paise || 0) / 100);
              const earn = Math.round((Number(o.fare_paise) + Number(o.tip_paise || 0)) / 100);
              const pickKm = o.pickup_km != null ? `${Number(o.pickup_km).toFixed(1)} km` : '0.5 km';
              const goods = isGoods(o.vehicle || veh);
              const pickKmReal = o.pickup_km != null ? `${Number(o.pickup_km).toFixed(1)} km` : '—';
              return (
                <div key={o.id} style={{ ...box, border: goods ? '3px solid #0F172A' : '2px solid #FACC15', background: '#FFFDF5' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800 }}>🚚 {String(o.vehicle || veh).toUpperCase()}</span>
                    {tipAmt > 0 && <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{tipAmt} Tip</span>}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, margin: '6px 0' }}>₹{earn} <small style={{ fontSize: 14, color: '#64748B', fontWeight: 600 }}>(100% Direct Cash / UPI)</small></div>
                  {goods && (
                    <div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span style={badge('#0F172A', '#FACC15')}>Pickup {pickKmReal}</span>
                        <span style={badge('#1D4ED8')}>Trip {o.km} km</span>
                        <span style={badge('#15803D')}>Net fare ₹{earn}</span>
                      </div>
                      <div style={cargoBox}>
                        <div style={cargoTitle}>LOAD DETAILS (CARGO / TONNAGE / COMPANY)</div>
                        {o.stop_text || 'No load details were given. Call the customer to confirm the load.'}
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: 13.5, margin: '6px 0', lineHeight: 1.4 }}>
                    <div><b>● {pickKm}</b> — <span style={{ color: '#475569' }}>{o.pickup_text}</span></div>
                    <div style={{ marginTop: 6 }}><b>▼ {o.km} km</b> — <span style={{ color: '#475569' }}>{o.drop_text}</span></div>
                    {o.stop_text && !goods && <div style={{ marginTop: 6, color: '#1E3A8A', fontWeight: 700 }}>📦 {o.stop_text}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                    <button type="button" disabled={busy} onClick={() => rideAction('decline', o.id)} style={{ width: 52, height: 48, borderRadius: 999, border: '1.5px solid #CBD5E1', background: '#F8FAFC', fontSize: 20, fontWeight: 900 }}>—</button>
                    <button type="button" disabled={busy} onClick={() => rideAction('accept', o.id)} style={{ flex: 1, height: 48, borderRadius: 999, border: 0, background: '#FACC15', color: '#0F172A', fontSize: 17, fontWeight: 900 }}>Accept</button>
                  </div>
                </div>
              );
            })
          )}
          {curLat && curLon && (
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <LiveMap role="captain" pickup={{ lat: curLat, lon: curLon }} drop={active ? { lat: active.drop_lat, lon: active.drop_lon } : null} driver={driver.online ? { lat: curLat, lon: curLon } : null} />
              <button type="button" onClick={() => setGoToOpen((v) => !v)} style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 10, padding: '9px 18px', borderRadius: 999, border: 0, background: goToActive ? '#16A34A' : '#1D4ED8', color: '#fff', fontWeight: 800, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
                📍 {goToActive ? `Go to: ${goToArea}` : 'Go to Area'}
              </button>
            </div>
          )}

          {goToOpen && (
            <div style={box}>
              <b>Get orders towards your home area</b>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input value={goToArea} onChange={(e) => setGoToArea(e.target.value)} placeholder="Enter destination area" style={{ flex: 1, padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
                <button type="button" onClick={() => { setGoToActive((v) => !v); setGoToOpen(false); }} style={{ padding: '10px 14px', borderRadius: 10, border: 0, background: goToActive ? '#DC2626' : '#16A34A', color: '#fff', fontWeight: 800 }}>{goToActive ? 'OFF' : 'ON'}</button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'money' && (
        <div style={box}>
          <b>SaaS Platform Access Recharge (0% Commission)</b>
          <div style={{ fontSize: 12.5, color: currentPass ? '#15803D' : '#64748B', fontWeight: 700, marginTop: 4 }}>
            {currentPass ? `✅ Active ${currentPass.kind.toUpperCase()} Platform Pass` : 'Select a Software Access Recharge below to go ON DUTY:'}
          </div>
          {!isCommercial && <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4 }}>⏰ Part-Time Shifts: <b>{shiftInfo.label}</b></div>}
          <div style={{ display: 'grid', gridTemplateColumns: plans.length === 1 ? '1fr' : '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
            {plans.map((p) => {
              const label = p.kind === 'shift' ? `₹${p.baseInr} / Shift` : p.kind === 'day' ? `₹${p.baseInr} / Day` : `₹${p.baseInr} / Mo`;
              const sub = p.kind === 'shift' ? 'Part-Time' : p.kind === 'day' ? 'Full Day' : '30 Days Monthly';
              const isSel = chosen?.kind === p.kind && !p.locked;
              return (
                <button key={p.kind} type="button" disabled={p.locked || busy} onClick={() => setSelectedKind(p.kind)} style={{ padding: 10, borderRadius: 10, border: isSel ? '2px solid #0F172A' : '1.5px solid #CBD5E1', background: p.locked ? '#F1F5F9' : isSel ? '#FEFCE8' : '#fff', opacity: p.locked ? 0.45 : 1, fontWeight: 800, fontSize: 12 }}>
                  {p.locked ? '🔒 ' : ''}{label}<br /><small>{sub}</small>
                </button>
              );
            })}
          </div>

          {chosen && !chosen.locked && (
            <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 12.5 }}>
              <p style={{ margin: '0 0 6px', color: '#334155' }}>
                {chosen.kind === 'shift' ? L.shiftHint : chosen.kind === 'day' ? L.dayHint(fmtDate(new Date())) : L.monthHint}
              </p>
              <div style={{ color: '#64748B', fontSize: 11.5 }}>Software Access Fee: ₹{chosen.baseInr} + Payment Gateway (2.4%): ₹{chosen.feeInr} = <b>Total ₹{chosen.totalInr}</b></div>
              <button type="button" disabled={busy} onClick={() => paySelectedPlan(chosen.kind)} style={btn('#16A34A', '#fff')}>Recharge ₹{chosen.totalInr} &amp; Activate →</button>
            </div>
          )}
          <button type="button" onClick={onEditSetup} style={{ marginTop: 10, border: 0, background: 'none', color: '#2563EB', fontSize: 12.5, fontWeight: 700 }}>Edit Documents / Vehicle →</button>
        </div>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: '#fff', borderTop: '1px solid #E2E8F0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '8px 4px', zIndex: 40 }}>
        {[['home', '🏠', 'Home'], ['money', '💰', 'Platform Pass'], ['home', '📋', `Orders (${offers.length})`]].map(([id, ic, lb], i) => (
          <button key={i} type="button" onClick={() => setTab(id)} style={{ border: 0, background: 'none', fontWeight: tab === id && i !== 2 ? 900 : 600, fontSize: 11.5, color: tab === id && i !== 2 ? '#0F172A' : '#64748B' }}>
            <div style={{ fontSize: 18 }}>{ic}</div>{lb}
          </button>
        ))}
      </nav>

      {chatOpen && active ? (
        <ChatSheet
          title="Chat with Customer"
          quick={CAPTAIN_QUICK}
          messages={chat.messages}
          onSend={chat.send}
          onClose={() => setChatOpen(false)}
          closed={!chatLive}
          err={chat.chatErr}
        />
      ) : null}
    </div>
  );
}
