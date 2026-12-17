'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const LANGS = [
  { code: 'gu-IN', label: 'ગુ' },
  { code: 'hi-IN', label: 'हि' },
  { code: 'en-IN', label: 'EN' }
];

const QUICK = {
  'gu-IN': ['મારો ડ્રાઈવર ક્યાં છે?', 'રાઈડ કેન્સલ કરો', 'ભાડું અને પેમેન્ટ', 'SOS મદદ'],
  'hi-IN': ['मेरा ड्राइवर कहां है?', 'राइड कैंसल करो', 'किराया और पेमेंट', 'SOS मदद'],
  'en-IN': ['Where is my driver?', 'Cancel my ride', 'Fare & UPI payment', 'SOS emergency']
};

function speakText(text, lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (match) u.voice = match;
    u.lang = lang;
    u.rate = 1;
    window.speechSynthesis.speak(u);
  } catch {}
}

export default function SupportSheet({ open, onClose, ride, onCancelRide }) {
  const [lang, setLang] = useState('gu-IN');
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [handsFree, setHandsFree] = useState(true);
  const [sosAlert, setSosAlert] = useState(false);

  const ctrl = useRef(null);
  const recRef = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    if (!open) {
      ctrl.current?.abort();
      try { recRef.current?.abort(); } catch {}
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      setListening(false);
    }
    return () => { alive.current = false; };
  }, [open]);

  const ask = useCallback(async (inputText, autoListenNext = false) => {
    const text = String(inputText || '').trim();
    if (!text || busy) return;

    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;

    setQ('');
    setErr('');
    setMessages((prev) => [...prev, { role: 'user', text }]);

    const low = text.toLowerCase();
    const isSos = ['sos', 'emergency', 'help me', 'save me', 'bachao', 'બચાવો', 'મદદ', 'बचाओ', 'खतरा'].some((w) => low.includes(w));
    if (isSos) {
      setSosAlert(true);
      const reply = lang === 'gu-IN'
        ? 'તમારી સુરક્ષા સૌથી મહત્વની છે. નીચે લાલ Call 112 બટન પર તરત કૉલ કરો.'
        : lang === 'hi-IN'
          ? 'आपकी सुरक्षा सबसे ज़रूरी है। नीचे लाल Call 112 बटन पर तुरंत कॉल करें।'
          : 'Your safety comes first. Tap Call 112 below immediately.';
      setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      speakText(reply, lang);
      return;
    }

    const isCancel = ['cancel', 'કેન્સલ', 'રદ', 'कैंसल', 'रद्द'].some((w) => low.includes(w));
    if (isCancel) {
      const canNow = ride && ['SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED'].includes(ride.status);
      const reply = canNow
        ? (lang === 'gu-IN' ? 'હું રાઈડ કેન્સલ સ્ક્રીન ખોલું છું.' : lang === 'hi-IN' ? 'मैं राइड कैंसल स्क्रीन खोल रहा हूँ।' : 'Opening ride cancellation options now.')
        : (lang === 'gu-IN' ? 'હાલમાં કેન્સલ કરવા માટે કોઈ ચાલુ રાઈડ નથી.' : lang === 'hi-IN' ? 'अभी कैंसल करने के लिए कोई चालू राइड नहीं है।' : 'You do not have an active ride to cancel.');
      setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      speakText(reply, lang);
      if (canNow) setTimeout(() => { if (alive.current) { onClose(); onCancelRide?.(); } }, 900);
      return;
    }

    const isFare = ['fare', 'upi', 'payment', 'ભાડું', 'પેમેન્ટ', 'किराया', 'पेमेंट'].some((w) => low.includes(w));
    if (isFare) {
      const reply = lang === 'gu-IN'
        ? 'Govind 0% કમિશન લે છે. રાઈડ પૂરી થયા પછી તમે સીધા ડ્રાઈવરને UPI QR અથવા Cash થી ભાડું ચૂકવી શકો છો.'
        : lang === 'hi-IN'
          ? 'Govind 0% कमीशन लेता है। राइड पूरी होने पर आप सीधे ड्राइवर को UPI QR या Cash से भुगतान कर सकते हैं।'
          : 'Govind charges 0% commission. You pay the driver directly via UPI QR or Cash after your ride.';
      setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      speakText(reply, lang);
      return;
    }

    const isWhere = ['where', 'driver', 'ક્યાં', 'ક્યારે', 'कहां', 'कहाँ', 'कब'].some((w) => low.includes(w));
    if (isWhere) {
      let reply = '';
      if (!ride) {
        reply = lang === 'gu-IN' ? 'હાલમાં તમારી કોઈ ચાલુ રાઈડ નથી.' : lang === 'hi-IN' ? 'अभी आपकी कोई चालू राइड नहीं है।' : 'You do not have an active ride right now.';
      } else if (ride.status === 'SEARCHING') {
        reply = lang === 'gu-IN' ? 'અમે હજી તમારી નજીક ડ્રાઈવર શોધી રહ્યા છીએ.' : lang === 'hi-IN' ? 'हम अभी आपके पास ड्राइवर खोज रहे हैं।' : 'We are still searching for a nearby driver.';
      } else if (ride.status === 'ARRIVED') {
        reply = lang === 'gu-IN' ? `તમારા ડ્રાઈવર ${ride.driver?.name || ''} પિકઅપ સ્થળે પહોંચી ગયા છે.` : lang === 'hi-IN' ? `आपके ड्राइवर ${ride.driver?.name || ''} पिकअप स्थान पर पहुँच गए हैं।` : `Your driver ${ride.driver?.name || ''} has arrived at pickup.`;
      } else {
        const dName = ride.driver?.name || 'Captain';
        const vNo = ride.driver?.vehicleNo || '';
        reply = lang === 'gu-IN'
          ? `તમારા ડ્રાઈવર ${dName} (${vNo}) તમારી તરફ આવી રહ્યા છે. સ્ટાર્ટ પિન ${ride.otp || ''} છે.`
          : lang === 'hi-IN'
            ? `आपके ड्राइवर ${dName} (${vNo}) आपकी ओर आ रहे हैं। स्टार्ट पिन ${ride.otp || ''} है।`
            : `Your driver ${dName} (${vNo}) is on the way. Your start PIN is ${ride.otp || ''}.`;
      }
      setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      speakText(reply, lang);
      return;
    }

    setBusy(true);
    const rideSummary = ride ? `Active Ride: status=${ride.status}, vehicle=${ride.vehicle}, fare=Rs.${ride.fare}.` : 'No active ride.';

    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'HELPLINE',
          prompt: text.slice(0, 500),
          context: `You are Govind Super App voice helpline in Gujarat, India. Reply in 1-2 short spoken sentences ONLY in ${lang === 'gu-IN' ? 'Gujarati' : lang === 'hi-IN' ? 'Hindi' : 'English'}. No markdown. ${rideSummary} For emergencies call 112.`
        }),
        signal: c.signal
      });
      if (!res.ok) throw new Error(`Support unavailable (HTTP ${res.status}).`);

      const ctype = res.headers.get('content-type') || '';
      if (!ctype.includes('text/event-stream') || !res.body) {
        const d = await res.json().catch(() => ({}));
        const reply = d.reply || d.text || d.answer || d.message || 'Please call 112 for emergencies.';
        setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
        speakText(reply, lang);
        return;
      }

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let full = '';
      setMessages((prev) => [...prev, { role: 'ai', text: '…' }]);

      const handle = (line) => {
        const t = line.trim();
        if (!t.startsWith('data:')) return;
        const p = t.slice(5).trim();
        if (!p || p === '[DONE]') return;
        try {
          const ev = JSON.parse(p);
          if (ev.error) setErr(String(ev.error));
          if (ev.text) {
            full += ev.text;
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = { role: 'ai', text: full };
              return copy;
            });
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
      if (!full) {
        full = lang === 'gu-IN' ? 'મદદ માટે 112 પર કૉલ કરો અથવા તમારો પ્રશ્ન ફરી પૂછો.' : 'Please ask your question again or call 112 in an emergency.';
        setMessages((prev) => { const copy = [...prev]; copy[copy.length - 1] = { role: 'ai', text: full }; return copy; });
      }
      speakText(full, lang);
      if (autoListenNext && handsFree && alive.current) {
        setTimeout(() => { if (alive.current) startVoice(); }, 2500);
      }
    } catch (e) {
      if (e.name !== 'AbortError') setErr(e.message || 'Support busy. Call 112 in emergency.');
    } finally {
      if (alive.current) setBusy(false);
    }
  }, [busy, lang, ride, onClose, onCancelRide, handsFree]);
  function startVoice() {
    if (typeof window === 'undefined') return;
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setErr('Voice mic is not supported in this browser. Please type your message.');
      return;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    try { recRef.current?.abort(); } catch {}
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    setErr('');

    rec.onresult = (e) => {
      const said = e.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (said.trim()) ask(said.trim(), true);
    };
    rec.onerror = (e) => {
      setListening(false);
      if (e.error !== 'aborted' && e.error !== 'no-speech') {
        setErr(e.error === 'not-allowed' ? 'Please allow Microphone permission in Chrome.' : 'Could not hear clearly. Tap mic and speak again.');
      }
    };
    rec.onend = () => { if (alive.current) setListening(false); };
    try { rec.start(); } catch { setListening(false); }
  }

  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(15,23,42,.65)', display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 14, boxSizing: 'border-box', maxHeight: '85dvh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, paddingBottom: 10, borderBottom: '1px solid #E2E8F0' }}>
          <b style={{ flex: 1, fontSize: 15, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>🎙️ Govind AI Call</b>
          {LANGS.map((l) => (
            <button key={l.code} type="button" onClick={() => setLang(l.code)} style={{ flexShrink: 0, padding: '4px 8px', borderRadius: 99, border: '1.5px solid ' + (lang === l.code ? '#0F172A' : '#CBD5E1'), background: lang === l.code ? '#0F172A' : '#fff', color: lang === l.code ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 11.5 }}>{l.label}</button>
          ))}
          <button type="button" onClick={onClose} aria-label="Close support" style={{ flexShrink: 0, width: 30, height: 30, borderRadius: 99, border: 0, background: '#F1F5F9', fontSize: 16, fontWeight: 800 }}>✕</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 2px', minHeight: 130, maxHeight: 260 }}>
          {messages.length === 0 && (
            <p style={{ color: '#64748B', fontSize: 13.5, margin: 0 }}>નીચેના બ્લુ માઇક પર ટચ કરીને ગુજરાતી, હિન્દી કે અંગ્રેજીમાં બોલો (જેમ કે: <b>“મારો ડ્રાઈવર ક્યાં છે?”</b>).</p>
          )}
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', margin: '6px 0' }}>
              <span style={{ maxWidth: '84%', padding: '9px 12px', borderRadius: 14, fontSize: 14, lineHeight: 1.45, background: m.role === 'user' ? '#0F172A' : '#F1F5F9', color: m.role === 'user' ? '#fff' : '#0F172A' }}>{m.text}</span>
            </div>
          ))}
          {err && <p style={{ color: '#B91C1C', fontSize: 13, marginTop: 6 }}>{err}</p>}
        </div>

        {(sosAlert || ride?.driver?.phone) && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <a href="tel:112" style={{ flex: 1, textAlign: 'center', padding: 11, borderRadius: 10, background: '#DC2626', color: '#fff', fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>🚨 Call 112 SOS</a>
            {ride?.driver?.phone && (
              <a href={'tel:' + ride.driver.phone} style={{ flex: 1, textAlign: 'center', padding: 11, borderRadius: 10, background: '#16A34A', color: '#fff', fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>📞 Call Driver</a>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
          {QUICK[lang].map((item) => (
            <button key={item} type="button" onClick={() => ask(item, false)} style={{ whiteSpace: 'nowrap', padding: '6px 11px', borderRadius: 99, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 12.5, fontWeight: 600 }}>{item}</button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask(q, false)} placeholder="Type or tap mic to speak…" style={{ flex: 1, minWidth: 0, padding: 12, fontSize: 15, borderRadius: 12, border: '1.5px solid #CBD5E1' }} />
          {q.trim() ? (
            <button type="button" disabled={busy} onClick={() => ask(q, false)} style={{ flexShrink: 0, padding: '12px 14px', borderRadius: 12, border: 0, background: '#0F172A', color: '#fff', fontWeight: 800, fontSize: 14 }}>Send</button>
          ) : (
            <button type="button" disabled={busy} onClick={startVoice} aria-label="Voice call mic" style={{ width: 48, height: 48, borderRadius: 999, border: 0, background: listening ? '#DC2626' : '#2563EB', color: '#fff', fontSize: 20, fontWeight: 800, flexShrink: 0 }}>
              {listening ? '⏹' : '🎙️'}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, fontSize: 11.5, color: '#64748B' }}>
          <span>{listening ? '🔴 Listening… Speak now' : busy ? '⏳ AI thinking…' : 'Tap 🎙️ to talk'}</span>
          <label style={{ display: 'flex', gap: 4, alignItems: 'center' }}><input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} />Auto-listen</label>
        </div>
      </div>
    </div>
  );
}

