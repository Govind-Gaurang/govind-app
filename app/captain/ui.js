'use client';

import { useState } from 'react';
import { api } from '../../lib/captain/browser';

export const Y = '#FFC400';
export const INK = '#111827';
export const GREY = '#6B7280';
export const RED = '#B91C1C';

export const btn = (on = true) => ({ width: '100%', padding: '15px 16px', borderRadius: 14, border: 0, background: on ? Y : '#E5E7EB', color: on ? INK : '#9CA3AF', fontSize: 16, fontWeight: 800, cursor: on ? 'pointer' : 'not-allowed' });
export const inputStyle = { width: '100%', boxSizing: 'border-box', padding: 14, borderRadius: 12, border: '1.5px solid #D1D5DB', fontSize: 16, outline: 'none', background: '#fff', color: INK };
export const cardStyle = { border: '1.5px solid #E5E7EB', borderRadius: 16, padding: 14, background: '#fff' };
export const linkBtn = { background: 'none', border: 0, color: '#1D4ED8', fontSize: 14, fontWeight: 700, padding: '6px 0', cursor: 'pointer' };
export const smallBtn = { border: '1.5px solid #D1D5DB', background: '#fff', borderRadius: 10, padding: '8px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: INK };

export function ErrorText({ children }) {
  return children ? <p role="alert" style={{ color: RED, fontSize: 13, margin: '8px 0 0' }}>{children}</p> : null;
}

function HelpSheet({ t, lang, onClose }) {
  const [text, setText] = useState('');
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);

  async function send() {
    const q = text.trim();
    if (!q || busy) return;
    setText('');
    setBusy(true);
    setLog((l) => [...l, { me: true, text: q }]);
    let reply = t('err');
    try {
      const d = await api('/api/ai-brain', { message: q, prompt: q, lang });
      reply = d.reply || d.answer || d.text || d.message || reply;
    } catch {}
    setLog((l) => [...l, { me: false, text: String(reply) }]);
    setBusy(false);
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: '100%', maxWidth: 480, borderRadius: '20px 20px 0 0', padding: 16, maxHeight: '75dvh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <b>{t('help')}</b>
          <button type="button" onClick={onClose} aria-label="Close" style={{ border: 0, background: 'none', fontSize: 22 }}>×</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, minHeight: 120 }}>
          {log.map((m, i) => (
            <div key={i} style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', background: m.me ? Y : '#F3F4F6', padding: '8px 12px', borderRadius: 12, maxWidth: '85%', fontSize: 14, whiteSpace: 'pre-wrap' }}>{m.text}</div>
          ))}
          {busy && <div style={{ color: GREY, fontSize: 13 }}>…</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={t('ask')} style={{ ...inputStyle, padding: 12 }} />
          <button type="button" onClick={send} disabled={busy} style={{ ...smallBtn, background: Y, border: 0 }}>{t('send')}</button>
        </div>
      </div>
    </div>
  );
}

export function Shell({ t, lang, step, total = 9, onBack, children }) {
  const [help, setHelp] = useState(false);
  return (
    <div style={{ minHeight: '100dvh', maxWidth: 480, margin: '0 auto', background: '#fff', color: INK, display: 'flex', flexDirection: 'column', fontFamily: 'system-ui,-apple-system,"Noto Sans",sans-serif' }}>
      <style>{'@keyframes gmq{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}'}</style>
      <div style={{ background: INK, color: Y, overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 13, fontWeight: 700, padding: '7px 0' }}>
        <div style={{ display: 'inline-block', paddingLeft: '100%', animation: 'gmq 22s linear infinite' }}>{t('banner')}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px' }}>
        {step > 1 ? <button type="button" onClick={onBack} aria-label={t('back')} style={{ border: 0, background: 'none', fontSize: 22, padding: 4 }}>←</button> : <span style={{ width: 30 }} />}
        <div style={{ flex: 1, height: 6, background: '#E5E7EB', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ width: `${(step / total) * 100}%`, height: '100%', background: Y }} />
        </div>
        <button type="button" onClick={() => setHelp(true)} style={smallBtn}>{t('help')}</button>
        <a href="tel:112" style={{ ...smallBtn, background: RED, color: '#fff', border: 0, textDecoration: 'none' }}>{t('sos')}</a>
      </div>
      <div style={{ flex: 1, padding: '8px 18px 28px', display: 'flex', flexDirection: 'column' }}>{children}</div>
      {help && <HelpSheet t={t} lang={lang} onClose={() => setHelp(false)} />}
    </div>
  );
}

export const H1 = ({ children }) => <h1 style={{ fontSize: 24, fontWeight: 800, margin: '12px 0 6px', lineHeight: 1.25 }}>{children}</h1>;
export const Sub = ({ children }) => <p style={{ fontSize: 14, color: GREY, margin: '0 0 16px', lineHeight: 1.5 }}>{children}</p>;
