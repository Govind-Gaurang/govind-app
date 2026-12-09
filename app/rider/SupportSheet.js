'use client';

import { useEffect, useRef, useState } from 'react';

export default function SupportSheet({ open, onClose }) {
  const [q, setQ] = useState('');
  const [ans, setAns] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const ctrl = useRef(null);

  useEffect(() => {
    if (!open) ctrl.current?.abort();
  }, [open]);

  if (!open) return null;

  async function ask() {
    if (!q.trim() || busy) return;
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setBusy(true);
    setAns('');
    setErr('');
    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'HELPLINE',
          prompt: q.trim().slice(0, 500),
          context: 'Rider Govind ride-hailing support in India. Reply briefly in the same language as the user. For emergencies tell them to call 112.'
        }),
        signal: c.signal
      });
      if (!res.ok || !res.body) {
        const raw = await res.text().catch(() => '');
        let m = '';
        try {
          m = JSON.parse(raw).error;
        } catch {}
        throw new Error(m || `Support is unavailable (HTTP ${res.status}).`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let full = '';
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
            setAns(full);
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
    } catch (e) {
      if (e.name !== 'AbortError') setErr(e.message || 'Support is busy. For emergencies call 112.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(15,23,42,.6)', display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 16 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <b style={{ fontSize: 16 }}>Rider Govind Support</b>
          <button type="button" onClick={onClose} aria-label="Close support" style={{ border: 0, background: 'none', fontSize: 20 }}>✕</button>
        </div>
        <input aria-label="Your question" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about fare, PIN or safety" style={{ width: '100%', boxSizing: 'border-box', padding: 12, fontSize: 16, borderRadius: 12, border: '1px solid #CBD5E1' }} />
        <button type="button" disabled={busy} onClick={ask} style={{ width: '100%', marginTop: 8, padding: 13, borderRadius: 12, border: 0, background: '#0F172A', color: '#fff', fontWeight: 700, fontSize: 15, opacity: busy ? 0.6 : 1 }}>{busy ? 'Connecting…' : 'Ask support'}</button>
        {err && <p style={{ color: '#B91C1C', fontSize: 13, marginTop: 8, wordBreak: 'break-word' }}>{err}</p>}
        {ans && <div style={{ marginTop: 10, fontSize: 14, lineHeight: 1.55, background: '#F1F5F9', padding: 12, borderRadius: 12, maxHeight: 220, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>{ans}</div>}
        <p style={{ fontSize: 12, color: '#64748B', marginTop: 10 }}>In an emergency call <a href="tel:112">112</a> immediately. Do not rely on this chat for emergencies.</p>
      </div>
    </div>
  );
}
