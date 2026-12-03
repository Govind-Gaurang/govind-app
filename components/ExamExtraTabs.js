'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const OFFICIALS = [
  { role: '🇮🇳 UPSC Chairman', name: 'Preeti Sudan / Current UPSC Chair', info: 'Constitutional Body (Art. 315)' },
  { role: '🦁 GPSC Chairman', name: 'Hasmukh Patel (Ex-IPS) / GPSC Chair', info: 'Gujarat Public Service Commission' },
  { role: '📚 Gujarat Education Minister', name: 'Kuberbhai Dindor / State Cabinet', info: 'Primary, Secondary & Higher Education' },
  { role: '🛡️ Gujarat Home & Finance', name: 'Harsh Sanghavi / Kanubhai Desai', info: 'Home, Police & State Budget' },
  { role: '🏛️ District Collector & SP / DySP', name: 'District IAS & IPS Administration', info: 'Check your District Collectorate & Police Portal' }
];

export default function ExamExtraTabs({ tab, onReloadPapers }) {
  const [copies, setCopies] = useState([]);
  const [mc, setMc] = useState({ exam: 'UPSC Mains', name: '', q: '', ans: '' });
  const [tp, setTp] = useState({ level: 'INDIA', state: 'All India', exam: '', lang: 'English', mins: '60', teacher: '', q1: '', o1: '', o2: '', o3: '', o4: '', a1: '0' });
  const [pollAns, setPollAns] = useState('');

  useEffect(() => { if (tab === 'mains') loadMains(); }, [tab]);
  async function loadMains() {
    const { data } = await supabase.from('mains_copies').select('*').order('created_at', { ascending: false });
    if (data) setCopies(data);
  }

  async function submitMains(e) {
    e.preventDefault();
    await supabase.from('mains_copies').insert([{ exam_type: mc.exam, student_name: mc.name, question_title: mc.q, answer_text: mc.ans }]);
    setMc({ exam: 'UPSC Mains', name: '', q: '', ans: '' });
    alert('✅ Mains Answer Copy Uploaded!');
    loadMains();
  }

  async function addTeacherPaper(e) {
    e.preventDefault();
    const qs = [{ q: tp.q1, opts: [tp.o1, tp.o2, tp.o3, tp.o4], ans: Number(tp.a1) }];
    await supabase.from('mock_papers').insert([{ level: tp.level, state_name: tp.state, exam_name: '🎯 ' + tp.exam + ' (₹5 Mock)', lang: tp.lang, mins: Number(tp.mins), is_free: false, teacher_name: tp.teacher, questions: qs }]);
    alert('✅ New Teacher Mock Paper Published!');
    if (onReloadPapers) onReloadPapers();
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (tab === 'mains') {
    return (
      <div>
        <form onSubmit={submitMains} style={{ background: '#fff', border: '1.5px solid #4F46E5', padding: 11, borderRadius: 12, marginBottom: 10 }}>
          <b>✍️ Upload Mains Answer Copy (UPSC / GPSC / State PCS)</b>
          <select value={mc.exam} onChange={(e) => setMc({ ...mc, exam: e.target.value })} style={{ ...inp, marginTop: 6 }}><option>UPSC Mains (IAS/IPS)</option><option>GPSC Class 1-2 Mains</option><option>State PCS Mains</option></select>
          <input placeholder="Student / Topper Name *" value={mc.name} onChange={(e) => setMc({ ...mc, name: e.target.value })} required style={inp} />
          <input placeholder="Mains Question Topic *" value={mc.q} onChange={(e) => setMc({ ...mc, q: e.target.value })} required style={inp} />
          <textarea rows={3} placeholder="Write Answer Summary / Key Points *" value={mc.ans} onChange={(e) => setMc({ ...mc, ans: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 9, background: '#4F46E5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>📤 Submit Mains Answer</button>
        </form>
        {copies.map((c) => (
          <div key={c.id} style={{ background: '#fff', border: '1px solid #CBD5E1', padding: 10, borderRadius: 10, marginBottom: 7, fontSize: 12 }}>
            <b>[{c.exam_type}] {c.question_title}</b><br /><small style={{ color: '#16A34A' }}>✍️ By: {c.student_name}</small>
            <p style={{ margin: '5px 0 0', color: '#334155' }}>{c.answer_text}</p>
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'gk') {
    return (
      <div>
        <div style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', padding: 10, borderRadius: 12, marginBottom: 10, fontSize: 12 }}>
          <b>🗳️ Quick Current Affairs Student Poll:</b><br />
          <span>Who appoints the Chairman of UPSC &amp; State PSC?</span>
          <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '6px 0 0' }}>
            <span onClick={() => setPollAns('✅ Correct! President appoints UPSC Chair & Governor appoints GPSC Chair.')} style={{ padding: 7, background: '#111', color: '#FACC15', borderRadius: 7, textAlign: 'center', fontWeight: 'bold' }}>President / Governor</span>
            <span onClick={() => setPollAns('❌ Incorrect! Correct answer is President / Governor.')} style={{ padding: 7, background: '#fff', border: '1px solid #111', borderRadius: 7, textAlign: 'center', fontWeight: 'bold' }}>Prime Minister / CM</span>
          </p>
          {pollAns ? <p style={{ margin: '6px 0 0', fontWeight: 'bold', color: '#15803D' }}>{pollAns}</p> : null}
        </div>
        {OFFICIALS.map((o, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid #CBD5E1', padding: 10, borderRadius: 10, marginBottom: 7, fontSize: 12 }}>
            <b style={{ color: '#1E3A8A' }}>{o.role}</b><br />
            <b style={{ fontSize: 13 }}>{o.name}</b><br /><small style={{ color: '#64748B' }}>{o.info}</small>
          </div>
        ))}
      </div>
    );
  }

  return (
    <form onSubmit={addTeacherPaper} style={{ background: '#fff', border: '1.5px solid #16A34A', padding: 11, borderRadius: 12, fontSize: 12 }}>
      <b>👨‍🏫 Teacher Paper Setter (Bank / JEE / NEET / State CBT)</b>
      <select value={tp.level} onChange={(e) => setTp({ ...tp, level: e.target.value })} style={{ ...inp, marginTop: 6 }}><option value="INDIA">🇮🇳 All-India Exam (Bank/JEE/NEET/SSC)</option><option value="STATE">🦁 State Exam (GPSC/Police/Talati)</option></select>
      <input placeholder="Exam Name (e.g. SBI Clerk Memory Paper) *" value={tp.exam} onChange={(e) => setTp({ ...tp, exam: e.target.value })} required style={inp} />
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
        <input placeholder="Language (English/Gujarati) *" value={tp.lang} onChange={(e) => setTp({ ...tp, lang: e.target.value })} required style={inp} />
        <input type="number" placeholder="Timer Mins (e.g. 60) *" value={tp.mins} onChange={(e) => setTp({ ...tp, mins: e.target.value })} required style={inp} />
      </p>
      <input placeholder="Teacher / Academy Name *" value={tp.teacher} onChange={(e) => setTp({ ...tp, teacher: e.target.value })} required style={inp} />
      <input placeholder="Question 1 *" value={tp.q1} onChange={(e) => setTp({ ...tp, q1: e.target.value })} required style={inp} />
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
        <input placeholder="Option A *" value={tp.o1} onChange={(e) => setTp({ ...tp, o1: e.target.value })} required style={inp} />
        <input placeholder="Option B *" value={tp.o2} onChange={(e) => setTp({ ...tp, o2: e.target.value })} required style={inp} />
        <input placeholder="Option C *" value={tp.o3} onChange={(e) => setTp({ ...tp, o3: e.target.value })} required style={inp} />
        <input placeholder="Option D *" value={tp.o4} onChange={(e) => setTp({ ...tp, o4: e.target.value })} required style={inp} />
      </p>
      <button type="submit" style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>📢 Publish ₹5 Mock Paper</button>
    </form>
  );
}
