'use client';
import { useState } from 'react';

const MODES = [
  { id: 'EDUCATION', icon: '📚', title: 'Mock Test', ph: 'Type ANY Exam or Subject (e.g. Civil Eng GPSC Paper, RRB JE MCQs, UPSC Prelims, Class 10/12)...' },
  { id: 'SHOW', icon: '🎭', title: 'Chunav Bhavai & Shows', ph: 'e.g. Tonight 8 PM Chunav Bhavai Show, Live Cricket Commentary, Bollywood & Music...' },
  { id: 'ASTRO', icon: '🔮', title: 'Astro & Kundli', ph: 'e.g. DOB 15-08-1998, Time 10:30 AM, Bhavnagar — Career & Business Reading...' },
  { id: 'STOCKS', icon: '📈', title: 'Share Market', ph: 'e.g. Tata Motors, Reliance, HDFC Bank, Suzlon — Technical & Fundamental Analysis...' },
  { id: 'DOCTOR', icon: '🩺', title: '108 & Dr Guide', ph: 'e.g. Explain CBC Blood Report / Fever & BP first-aid guidance...' },
  { id: 'HELPLINE', icon: '🎧', title: '24x7 Helpline', ph: 'Ask anything about GOVIND Shop, 0% Commission, Delivery, IT Officer, Banq...' }
];

export default function GovindMockTestAndSupportPage() {
  const [mode, setMode] = useState('EDUCATION');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const activeObj = MODES.find((m) => m.id === mode) || MODES[0];

  async function runStream(customText) {
    const q = (customText || prompt).trim();
    if (!q || busy) return;
    setBusy(true);
    setReply('');
    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt: q })
      });
      if (!res.body) {
        setReply(await res.text());
        setBusy(false);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setReply((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setReply('Network busy — please try again.');
    }
    setBusy(false);
  }

  function speakVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis || !reply) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(reply);
    u.lang = 'hi-IN';
    u.rate = 0.92;
    u.pitch = 0.85;
    window.speechSynthesis.speak(u);
  }
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#0F172A', color: '#fff', fontFamily: 'sans-serif', paddingBottom: 35 }}>
      <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#0F172A)', padding: '12px 14px', borderBottom: '2px solid #FACC15' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <a href="/" style={{ color: '#FACC15', fontSize: 11.5, fontWeight: 'bold', textDecoration: 'none' }}>← Back to Govind</a>
          <span style={{ fontSize: 10, color: '#93C5FD', fontWeight: 'bold' }}>🇮🇳 ALL-INDIA LIVE</span>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>📚 GOVIND MOCK TEST, SHOWS &amp; 24x7 HELPLINE</b>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
          {MODES.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setReply(''); }} style={{ padding: '8px 4px', borderRadius: 10, border: mode === m.id ? '2px solid #FACC15' : '1px solid #334155', background: mode === m.id ? '#1E3A8A' : '#1E293B', color: '#fff', fontWeight: 'bold', fontSize: 10.5 }}>
              <span style={{ fontSize: 18, display: 'block', marginBottom: 2 }}>{m.icon}</span>
              {m.title}
            </button>
          ))}
        </div>

        <div style={{ background: '#1E293B', borderRadius: 12, padding: 11, border: '1px solid #334155' }}>
          <b style={{ fontSize: 12.5, color: '#FACC15' }}>{activeObj.icon} {activeObj.title}</b>
          <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={activeObj.ph} style={{ width: '100%', padding: 9, marginTop: 7, marginBottom: 8, borderRadius: 9, border: '1px solid #475569', background: '#0F172A', color: '#fff', fontSize: 12, boxSizing: 'border-box' }} />
          <button onClick={() => runStream()} disabled={busy} style={{ width: '100%', padding: 12, background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: '900', fontSize: 13.5 }}>
            {busy ? '⏳ Live Typing...' : 'Start Now →'}
          </button>
        </div>

        {reply && (
          <div style={{ marginTop: 10, background: '#1E293B', border: '1.5px solid #22C55E', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
              <span style={{ fontSize: 10, color: '#4ADE80', fontWeight: 'bold' }}>● LIVE RESULT</span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button onClick={() => { navigator.clipboard?.writeText(reply); alert('Copied!'); }} style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 7, padding: '3px 8px', fontWeight: 'bold', fontSize: 10 }}>📋 Copy</button>
                <button onClick={speakVoice} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '3px 9px', fontWeight: 'bold', fontSize: 10 }}>🔊 Listen</button>
              </div>
            </div>
            <div style={{ fontSize: 12.5, lineHeight: 1.65, whiteSpace: 'pre-wrap', color: '#F8FAFC' }}>{reply}</div>
          </div>
        )}
      </div>
    </main>
  );
}
