'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { EXAM_PAPERS } from '../../components/MockQuestions';
import ExamExtraTabs from '../../components/ExamExtraTabs';

export default function MockTestPage() {
  const [tab, setTab] = useState('INDIA');
  const [papers, setPapers] = useState(EXAM_PAPERS);
  const [active, setActive] = useState(null);
  const [ans, setAns] = useState({});
  const [secs, setSecs] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => { loadDb(); }, []);
  async function loadDb() {
    const { data } = await supabase.from('mock_papers').select('*');
    if (data && data.length) setPapers([...EXAM_PAPERS, ...data]);
  }

  useEffect(() => {
    if (!active || done) return;
    const t = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) { setDone(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [active, done]);

  function startPaper(p) {
    if (!p.is_free) {
      const ok = confirm(`🎯 ${p.exam_name}\nFee: ₹5 per student\nPress OK to Pay ₹5 via Paytm (paytm.s4p7cwf@pty) & Start Test!`);
      if (!ok) return;
      window.open('upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=5&cu=INR&tn=Mock%20Test%205Rs', '_blank');
    }
    setActive(p);
    setAns({});
    setDone(false);
    setSecs((p.mins || 60) * 60);
  }

  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const score = active ? (active.questions || []).filter((q, i) => ans[i] === q.ans).length : 0;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#EEF2FF', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#1E1B4B,#4338CA)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🎓 GOVIND ALL-INDIA &amp; STATE MOCK HUB</h3>
        <small style={{ color: '#C7D2FE' }}>UPSC • JEE/NEET • Bank • Railway • GPSC • Police • Mains (₹5/Test)</small>
      </header>

      <section style={{ padding: 12 }}>
        {active ? (
          <div style={{ background: '#fff', border: '2px solid #4338CA', borderRadius: 14, padding: 12, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#111', color: '#FACC15', padding: '8px 10px', borderRadius: 10, marginBottom: 10 }}>
              <b>⏱️ Time Left: {mm}:{ss}</b>
              <span onClick={() => setActive(null)} style={{ background: '#DC2626', color: '#fff', padding: '2px 8px', borderRadius: 6, fontSize: 11 }}>Exit</span>
            </div>
            <b style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>{active.exam_name}</b>
            {(active.questions || []).map((q, qi) => (
              <div key={qi} style={{ background: '#F8FAFC', padding: 9, borderRadius: 10, marginBottom: 8, border: '1px solid #CBD5E1' }}>
                <b>{q.q}</b>
                {(q.opts || []).map((op, oi) => (
                  <div key={oi} onClick={() => !done && setAns({ ...ans, [qi]: oi })} style={{ padding: 7, marginTop: 5, borderRadius: 7, border: '1px solid #CBD5E1', background: done && oi === q.ans ? '#DCFCE7' : ans[qi] === oi ? '#E0E7FF' : '#fff', fontWeight: ans[qi] === oi ? 'bold' : 'normal' }}>
                    {['A', 'B', 'C', 'D'][oi]}. {op}
                  </div>
                ))}
              </div>
            ))}
            {!done ? (
              <button onClick={() => setDone(true)} style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>✅ Submit Paper Now</button>
            ) : (
              <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                <b style={{ fontSize: 16, color: '#14532D' }}>🏆 Score: {score} / {(active.questions || []).length}</b><br />
                <button onClick={() => setActive(null)} style={{ marginTop: 8, padding: '8px 14px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>← Back to All Exams</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 10 }}>
              {[['INDIA', '🇮🇳 India'], ['STATE', '🦁 State'], ['mains', '✍️ Mains'], ['gk', '🏛️ GK/Poll'], ['set', '👨‍🏫 Add']].map(([k, lbl]) => (
                <span key={k} onClick={() => setTab(k)} style={{ padding: '8px 2px', borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#312E81' : '#fff', color: tab === k ? '#FACC15' : '#111', border: '1px solid #4338CA' }}>{lbl}</span>
              ))}
            </div>
            {tab === 'INDIA' || tab === 'STATE' ? papers.filter((p) => p.level === tab).map((p) => (
              <div key={p.id} onClick={() => startPaper(p)} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 11, marginBottom: 8, fontSize: 12 }}>
                <b style={{ fontSize: 13, color: '#1E1B4B' }}>{p.exam_name}</b><br />
                <small style={{ color: '#475569' }}>🌐 {p.lang} • ⏱️ {p.mins} Mins • 👨‍🏫 {p.teacher_name}</small>
                <span style={{ display: 'block', marginTop: 6, padding: 7, background: p.is_free ? '#16A34A' : '#111', color: p.is_free ? '#fff' : '#FACC15', borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>{p.is_free ? '▶️ Start FREE Mock Test' : '💳 Pay ₹5 & Start Live Timer Test →'}</span>
              </div>
            )) : <ExamExtraTabs tab={tab} onReloadPapers={loadDb} />}
          </>
        )}
      </section>
    </main>
  );
}
