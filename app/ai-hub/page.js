'use client';
import { useState, useEffect } from 'react';

const MODES = [
  { id: 'EDUCATION', icon: '📚', title: 'Global Exam Papers', sys: 'You are GOVIND World Exam Professor. Generate full-length exam Mock Papers (GPSC, UPSC, GATE, NEET, JEE, RRB JE, Civil Eng, Board) with 4 options, exact answers, and step-by-step explanations.', ph: 'Type ANY Exam in the World (e.g. RRB JE Last Paper MCQs, GPSC, UPSC, Civil Eng GATE)...' },
  { id: 'SHOW', icon: '🎭', title: 'Chunav Bhavai & Shows', sys: 'You are GOVIND Mastermind AI Anchor hosting Chunav Bhavai (8 PM IST), Live Cricket & Bollywood Talk. Deliver a witty, unbiased, Election Commission compliant broadcast.', ph: 'e.g. Tonight 8 PM Chunav Bhavai Full Show, Live Cricket Analysis...' },
  { id: 'ASTRO', icon: '🔮', title: 'Master AI Jyotish', sys: 'You are GOVIND Master Jyotish. Give detailed Vedic Kundli, Career, Business & Marriage reading in Hindi/English. End with: Note: Spiritual & entertainment insight only.', ph: 'e.g. DOB 15-08-1998, Time 10:30 AM, Bhavnagar — Full Kundli...' },
  { id: 'STOCKS', icon: '📈', title: 'Deep Stock Research', sys: 'You are GOVIND Equity Analyst. Give deep fundamental & technical analysis of Indian stocks. End with: SEBI Disclaimer: Educational data only, not investment advice.', ph: 'e.g. Full Analysis of Tata Motors, Reliance, HDFC Bank...' },
  { id: 'DOCTOR', icon: '🩺', title: 'Senior AI Doctor', sys: 'You are GOVIND Medical AI Guide. Explain symptoms/reports clearly and advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.', ph: 'e.g. Explain CBC Blood Report / Fever & BP symptoms...' },
  { id: 'HELPLINE', icon: '🎧', title: '24x7 Super Helpline', sys: 'You are GOVIND 24x7 Support AI. Help customers, 0% commission shopkeepers, delivery riders, IT officers, and Bank agents clearly in Hindi/English.', ph: 'Ask anything about GOVIND Shop, Delivery, IT Officer, Banq...' }
];

export default function GovindAiHubPage() {
  const [mode, setMode] = useState('EDUCATION');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [meta, setMeta] = useState('');
  const [busy, setBusy] = useState(false);
  const [nvKey, setNvKey] = useState('');
  const [savedTag, setSavedTag] = useState(false);

  useEffect(() => {
    try {
      const k = localStorage.getItem('govind_nvidia_key') || '';
      setNvKey(k);
      if (k) setSavedTag(true);
    } catch {}
  }, []);

  function saveKeyNow() {
    if (!nvKey.trim().startsWith('nvapi-')) return alert('Please paste valid nvapi-... key!');
    localStorage.setItem('govind_nvidia_key', nvKey.trim());
    setSavedTag(true);
    alert('✅ NVIDIA API Key Saved Successfully!');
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
        body: JSON.stringify({ mode, prompt: q, clientKey: nvKey.trim() })
      });
      const data = await res.json();
      setReply(data.reply || 'No response.');
      setMeta(data.source === 'NVIDIA_NIM' ? `NVIDIA Live (${data.model || 'AI'})` : 'GOVIND AI');
    } catch (e) {
      setReply('Error: ' + String(e?.message || 'Try again'));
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
          <span style={{ background: savedTag ? '#16A34A' : '#DC2626', padding: '2px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>{savedTag ? '🟢 KEY ACTIVE' : '🔴 KEY NEEDED'}</span>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>🧠 GOVIND UNLIMITED AI STUDIO &amp; WORLD EXAMS</b>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ background: '#1E293B', border: '1.5px solid #FACC15', borderRadius: 11, padding: 9, marginBottom: 9 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <input value={nvKey} onChange={(e) => { setNvKey(e.target.value); setSavedTag(false); }} placeholder="Paste nvapi-... key here" style={{ flex: 1, padding: 7, borderRadius: 7, border: 'none', fontSize: 11 }} />
            <button onClick={saveKeyNow} style={{ background: '#22C55E', color: '#111', border: 'none', borderRadius: 7, padding: '0 12px', fontWeight: 'bold', fontSize: 11 }}>Save</button>
          </div>
        </div>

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
            {busy ? '⚡ Generating Full Answer...' : '🚀 Generate Unlimited Full Answer →'}
          </button>
        </div>

        {reply && (
          <div style={{ marginTop: 10, background: '#1E293B', border: '1.5px solid #22C55E', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
              <span style={{ fontSize: 10, color: '#4ADE80', fontWeight: 'bold' }}>✅ {meta}</span>
              <button onClick={speakMastermindVoice} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '3px 9px', fontWeight: 'bold', fontSize: 10 }}>🔊 Mastermind Voice</button>
            </div>
            <div style={{ fontSize: 12.5, lineHeight: 1.65, whiteSpace: 'pre-wrap', color: '#F8FAFC' }}>{reply}</div>
          </div>
        )}
      </div>
    </main>
  );
}
