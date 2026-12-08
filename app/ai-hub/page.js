'use client';
import { useState } from 'react';

const MODES = [
  { id: 'EDUCATION', icon: '📚', title: 'AI Mock Papers', ph: 'e.g. GPSC Class 1-2 Mock Test or Class 10 Science MCQs...' },
  { id: 'SHOW', icon: '🎭', title: 'Chunav Bhavai & Shows', ph: 'e.g. Tonight 8 PM Chunav Bhavai or Ind vs Aus Analysis...' },
  { id: 'ASTRO', icon: '🔮', title: 'AI Jyotish & Kundli', ph: 'e.g. DOB 15-08-1998, Bhavnagar — Career & Shubh Time...' },
  { id: 'STOCKS', icon: '📈', title: 'Share Market AI', ph: 'e.g. Tata Motors or Reliance Technical & Fundamental...' },
  { id: 'DOCTOR', icon: '🩺', title: 'AI Health Guide', ph: 'e.g. Mild fever and headache first aid tips...' },
  { id: 'HELPLINE', icon: '🎧', title: '24x7 AI Helpline', ph: 'e.g. How to register shop with 0% commission?' }
];

export default function GovindAiHubPage() {
  const [mode, setMode] = useState('EDUCATION');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);

  const activeObj = MODES.find((m) => m.id === mode) || MODES[0];

  async function askAiBrain(customText) {
    const q = (customText || prompt).trim();
    if (!q) return;
    setBusy(true);
    setReply('');
    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt: q })
      });
      const data = await res.json();
      setReply(data.reply || 'No response.');
      setSource(data.source || 'SMART_CORE');
    } catch {
      setReply('Network busy — please try again.');
    }
    setBusy(false);
  }

  function speakMastermindVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis || !reply) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(reply);
    u.lang = 'hi-IN';
    u.rate = 0.92;
    u.pitch = 0.85;
    window.speechSynthesis.speak(u);
  }
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#0F172A', color: '#fff', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#0F172A)', padding: '12px 14px', borderBottom: '2px solid #FACC15' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <a href="/" style={{ color: '#FACC15', fontSize: 11.5, fontWeight: 'bold', textDecoration: 'none' }}>← Back to Govind</a>
          <span style={{ background: '#16A34A', padding: '2px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>⚡ NVIDIA NIM POWERED</span>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>🧠 GOVIND AI STUDIO, MOCK PAPERS &amp; 24x7 HELPLINE</b>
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
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => askAiBrain()} disabled={busy} style={{ flex: 1, padding: 11, background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: '900', fontSize: 13 }}>
              {busy ? '⚡ NVIDIA AI Thinking...' : '🚀 Ask GOVIND AI →'}
            </button>
            {mode === 'EDUCATION' && (
              <button onClick={() => { setPrompt('Generate 5 GPSC / UPSC Mock Test MCQs with Answers'); askAiBrain('Generate 5 GPSC / UPSC Mock Test MCQs with Answers'); }} style={{ padding: '0 10px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 10.5 }}>📝 5 MCQs</button>
            )}
          </div>
        </div>

        {reply && (
          <div style={{ marginTop: 10, background: '#1E293B', border: '1.5px solid #22C55E', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 10, color: '#4ADE80', fontWeight: 'bold' }}>✅ {source === 'NVIDIA_NIM' ? 'NVIDIA Llama-3.3 70B Live' : 'GOVIND AI Core'}</span>
              <button onClick={speakMastermindVoice} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '3px 9px', fontWeight: 'bold', fontSize: 10.5 }}>🔊 Listen Mastermind Voice</button>
            </div>
            <div style={{ fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre-wrap', color: '#F8FAFC' }}>{reply}</div>
          </div>
        )}
      </div>
    </main>
  );
}
