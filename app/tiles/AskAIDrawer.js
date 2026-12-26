'use client';
import { useState, useRef, useEffect } from 'react';
import { G, arr } from './itemUtils';

function pickReply(j) {
  if (!j) return '';
  if (typeof j === 'string') return j;
  if (j.reply) return j.reply;
  if (j.message && typeof j.message === 'string') return j.message;
  if (j.message && j.message.content) return j.message.content;
  if (j.content) return j.content;
  if (j.text) return j.text;
  if (j.answer) return j.answer;
  if (j.choices && j.choices[0] && j.choices[0].message) return j.choices[0].message.content;
  return '';
}

export default function AskAIDrawer({ context, onClose }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const system = 'You are a Morbi ceramic tile expert for buyers, dealers and exporters. Reply in the same language the user writes (Gujarati, Hindi or English), briefly and practically. Never invent prices; if price is unknown say it is on request from the factory. Current tile context: ' + (context || 'none selected');

  async function send(q) {
    const content = (q || text).trim();
    if (!content || busy) return;
    const next = arr(msgs).concat([{ role: 'user', content }]);
    setMsgs(next); setText(''); setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: system }].concat(next),
          message: content,
          context: context || '',
          system,
        }),
      });
      const raw = await res.text();
      let reply = '';
      try { reply = pickReply(JSON.parse(raw)); } catch (e) { reply = raw; }
      if (!reply) reply = 'No answer received. Please try again.';
      setMsgs(next.concat([{ role: 'assistant', content: reply }]));
    } catch (e) {
      setMsgs(next.concat([{ role: 'assistant', content: 'Network problem. Please try again.' }]));
    }
    setBusy(false);
  }

  const quick = ['Is this good for a modular kitchen countertop?', 'Mare 15x12 hall mate ketla box joie?', 'Yah tile bathroom ke liye sahi hai?'];
  return (
    <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, top: '25%', zIndex: 75, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div style={{ pointerEvents: 'auto', width: '100%', maxWidth: 560, background: '#161616', color: '#fff', borderRadius: '16px 16px 0 0', borderTop: '2px solid ' + G, display: 'flex', flexDirection: 'column', boxShadow: '0 -8px 30px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: '1px solid #333' }}>
          <strong style={{ color: G }}>Ask AI Expert</strong>
          <button onClick={onClose} style={{ background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, padding: '8px 12px', fontSize: 14 }}>Close</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 14, minHeight: 120 }}>
          {arr(msgs).length === 0 ? (
            <div>
              <div style={{ color: '#aaa', fontSize: 13, marginBottom: 10 }}>Ask in Gujarati, Hindi or English. The selected tile details are shared automatically.</div>
              {quick.map((q) => (
                <button key={q} onClick={() => send(q)} style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: 8, padding: 10, background: '#222', color: '#fff', border: '1px solid #444', borderRadius: 8, fontSize: 14 }}>{q}</button>
              ))}
            </div>
          ) : null}
          {arr(msgs).map((m, i) => (
            <div key={i} style={{ marginBottom: 10, textAlign: m.role === 'user' ? 'right' : 'left' }}>
              <div style={{ display: 'inline-block', maxWidth: '88%', padding: '9px 12px', borderRadius: 12, background: m.role === 'user' ? G : '#262626', color: m.role === 'user' ? '#000' : '#fff', fontSize: 14, whiteSpace: 'pre-wrap', textAlign: 'left' }}>{m.content}</div>
            </div>
          ))}
          {busy ? <div style={{ color: '#aaa', fontSize: 13 }}>Thinking...</div> : null}
          <div ref={endRef} />
        </div>
        <div style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid #333' }}>
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Type your question" style={{ flex: 1, padding: 12, fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' }} />
          <button onClick={() => send()} disabled={busy} style={{ padding: '0 18px', background: G, color: '#000', fontWeight: 700, border: 'none', borderRadius: 8, fontSize: 15 }}>Send</button>
        </div>
      </div>
    </div>
  );
}
