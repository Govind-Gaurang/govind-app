'use client';
import { useState, useEffect } from 'react';

const MODES = [
  { id: 'EDUCATION', icon: '📚', title: 'Global Exam Papers', ph: 'Type ANY Exam in the World (e.g. Civil Eng GPSC Last Paper All MCQs, UPSC Prelims GS, GATE, NEET, JEE)...' },
  { id: 'SHOW', icon: '🎭', title: 'Chunav Bhavai & Shows', ph: 'e.g. Tonight 8 PM Chunav Bhavai Full Show, Live Cricket Analysis, Bollywood & Music...' },
  { id: 'ASTRO', icon: '🔮', title: 'Master AI Jyotish', ph: 'e.g. DOB 15-08-1998, Time 10:30 AM, Bhavnagar — Full Kundli, Career & Business Reading...' },
  { id: 'STOCKS', icon: '📈', title: 'Deep Stock Research', ph: 'e.g. Full Institutional Analysis of Tata Motors, Reliance, HDFC Bank, Suzlon...' },
  { id: 'DOCTOR', icon: '🩺', title: 'Senior AI Doctor', ph: 'e.g. Explain CBC Blood Report / Fever & BP symptoms with complete guidance...' },
  { id: 'HELPLINE', icon: '🎧', title: '24x7 Super Helpline', ph: 'Ask anything about GOVIND Shop, 0% Commission, Delivery, IT Officer, Banq...' }
];

export default function GovindAiHubPage() {
  const [mode, setMode] = useState('EDUCATION');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [meta, setMeta] = useState('');
  const [busy, setBusy] = useState(false);
  const [nvKey, setNvKey] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);

  useEffect(() => {
    try { setNvKey(localStorage.getItem('govind_nvidia_key') || ''); } catch {}
  }, []);

  function saveKey() {
    localStorage.setItem('govind_nvidia_key', nvKey.trim());
    setShowKeyBox(false);
    alert('✅ NVIDIA API Key Saved! Now tap Generate!');
  }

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
        body: JSON.stringify({ mode, prompt: q, clientKey: nvKey })
      });
      const data = await res.json();
      setReply(data.reply || 'No response.');
      setMeta(data.source === 'NVIDIA_NIM' ? `NVIDIA Full Power (${data.model || '70B'})` : 'GOVIND AI Core');
      if (data.source === 'NEED_KEY') setShowKeyBox(true);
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
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#0F172A', color: '#fff', fontFamily: 'sans-serif', paddingBottom: 35 }}>
      <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#0F172A)', padding: '12px 14px', borderBottom: '2px solid #FACC15' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <a href="/" style={{ color: '#FACC15', fontSize: 11.5, fontWeight: 'bold', textDecoration: 'none' }}>← Back to Govind</a>
          <button onClick={() => setShowKeyBox(!showKeyBox)} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>⚙️ Set NVIDIA Key</button>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>🧠 GOVIND UNLIMITED AI STUDIO &amp; WORLD EXAMS</b>
      </div>

      <div style={{ padding: 11 }}>
        {showKeyBox && (
          <div style={{ background: '#1E293B', border: '2px solid #FACC15', borderRadius: 11, padding: 10, marginBottom: 9 }}>
            <b style={{ fontSize: 11.5, color: '#FACC15' }}>🔑 Paste NVIDIA API Key (nvapi-...)</b>
            <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
              <input value={nvKey} onChange={(e) => setNvKey(e.target.value)} placeholder="nvapi-..." style={{ flex: 1, padding: 7, borderRadius: 7, border: 'none', fontSize: 11 }} />
              <button onClick={saveKey} style={{ background: '#22C55E', color: '#111', border: 'none', borderRadius: 7, padding: '0 12px', fontWeight: 'bold', fontSize: 11 }}>Save</button>
            </div>
          </div>
        )}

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
          <button onClick={() => askAiBrain()} disabled={busy} style={{ width: '100%', padding: 12, background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: '900', fontSize: 13.5 }}>
            {busy ? '⚡ NVIDIA Supercomputer Generating Full Answer...' : '🚀 Generate Unlimited Full Answer →'}
          </button>

          {mode === 'EDUCATION' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginTop: 7 }}>
              {['25 Qs GPSC Full Paper', '25 Qs UPSC Prelims GS', '25 Qs Civil Eng GATE'].map((preset) => (
                <button key={preset} onClick={() => { setPrompt(preset + ' with detailed step-by-step solutions'); askAiBrain(preset + ' with detailed step-by-step solutions'); }} style={{ padding: '6px 4px', background: '#1D4ED8', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 9.5 }}>
                  📝 {preset}
                </button>
              ))}
            </div>
          )}
        </div>

        {reply && (
          <div style={{ marginTop: 10, background: '#1E293B', border: '1.5px solid #22C55E', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7, flexWrap: 'wrap', gap: 5 }}>
              <span style={{ fontSize: 10, color: '#4ADE80', fontWeight: 'bold' }}>✅ {meta}</span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button onClick={() => { navigator.clipboard?.writeText(reply); alert('📋 Full Paper / Report Copied!'); }} style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 7, padding: '3px 8px', fontWeight: 'bold', fontSize: 10 }}>📋 Copy</button>
                <button onClick={speakMastermindVoice} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '3px 9px', fontWeight: 'bold', fontSize: 10 }}>🔊 Mastermind Voice</button>
              </div>
            </div>
            <div style={{ fontSize: 12.5, lineHeight: 1.65, whiteSpace: 'pre-wrap', color: '#F8FAFC' }}>{reply}</div>
          </div>
        )}
      </div>
    </main>
  );
}
