'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

const MEDIUMS = ['English Medium', 'Hindi Medium', 'Gujarati Medium', 'Marathi Medium', 'Bengali (Bangla) Medium', 'Tamil Medium', 'Telugu Medium', 'Kannada Medium', 'Malayalam Medium', 'Punjabi Medium', 'Odia Medium', 'Assamese Medium', 'Urdu Medium'];

const BOARDS = [
  { id: 'sch', title: '🏫 Govind Online School', items: [['KG (Jr.KG / Sr.KG)', 999], ['Class 1 to 5 (NCERT)', 1999], ['Class 6 to 9 (NCERT)', 3999], ['Class 10th Board', 9999], ['Class 12th Commerce/Arts', 9999], ['Class 12th Science (PCM/PCB)', 19999]] },
  { id: 'eng', title: '⚙️ Online Engineering College', items: [['Civil Engineering', 14999], ['Mechanical Engineering', 14999], ['Computer / IT Engineering', 15999], ['Electrical & EC Engineering', 14999]] },
  { id: 'dip', title: '🛠️ Online Diploma & Agri College', items: [['Diploma Civil / Mech / Comp', 7999], ['B.Sc. Agriculture & Farming', 11999]] },
  { id: 'med', title: '🩺 Medical, NEET & JEE Academy', items: [['NEET-UG / JEE Full Batch', 9999], ['MBBS / Nursing Digital Notes', 7999]] }
];

export default function Slide5EduFull() {
  const [dot, setDot] = useState(0);
  const [q, setQ] = useState('');
  const [med, setMed] = useState('English Medium');
  const [mode, setMode] = useState('school');
  const [sel, setSel] = useState(null);
  const [stName, setStName] = useState('');
  const [doc, setDoc] = useState('Aadhaar + Previous School LC');
  const [paid, setPaid] = useState(false);
  const [tName, setTName] = useState('');
  const [tSub, setTSub] = useState('');

  const fee = sel ? (mode === 'tuition' ? Math.round(sel.fee * 0.25) : sel.fee) : 0;
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 10, fontSize: 11.5, paddingBottom: 36 }}>
      <style>{`@keyframes eduRtl { 0% { transform: translateX(25%); } 100% { transform: translateX(-100%); } }`}</style>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <b style={{ fontSize: 13, color: '#0369A1' }}>🎓 GOVIND ONLINE SCHOOL &amp; COLLEGE</b>
          <div style={{ display: 'flex', gap: 4, background: '#111', padding: '4px 7px', borderRadius: 10 }}>
            {[0, 1].map((i) => <span key={i} onClick={() => setDot(i)} style={{ width: 7, height: 7, borderRadius: '50%', background: dot === i ? '#FACC15' : '#64748B', cursor: 'pointer' }} />)}
          </div>
        </div>

        {dot === 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 5, marginBottom: 7 }}>
              <input placeholder="🔍 Search School, Civil, Agri, MBBS..." value={q} onChange={(e) => { setQ(e.target.value); setSel(null); }} style={{ ...inp, marginBottom: 0 }} />
              <select value={med} onChange={(e) => setMed(e.target.value)} style={{ ...inp, marginBottom: 0, fontWeight: 'bold', background: '#EFF6FF' }}>{MEDIUMS.map((m) => <option key={m}>{m}</option>)}</select>
            </div>
            {sel ? (
              <div style={{ background: '#F8FAFC', border: '1.5px solid #0284C7', borderRadius: 10, padding: 9 }}>
                <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>{sel.nm} ({med})</b><button onClick={() => { setSel(null); setPaid(false); }} style={{ padding: '2px 8px', borderRadius: 6, border: '1px solid #CBD5E1' }}>← Back</button></p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 6 }}>
                  <span onClick={() => setMode('school')} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === 'school' ? '#0284C7' : '#fff', color: mode === 'school' ? '#fff' : '#111', border: '1px solid #0284C7' }}>🏫 Full Admission (₹{sel.fee})</span>
                  <span onClick={() => setMode('tuition')} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: mode === 'tuition' ? '#16A34A' : '#fff', color: mode === 'tuition' ? '#fff' : '#111', border: '1px solid #16A34A' }}>📚 25% Tuition (₹{Math.round(sel.fee * 0.25)})</span>
                </div>
                <input placeholder="Student Name (As per Aadhaar) *" value={stName} onChange={(e) => setStName(e.target.value)} style={inp} />
                <select value={doc} onChange={(e) => setDoc(e.target.value)} style={inp}><option>Aadhaar + Previous School LC</option><option>Aadhaar + Birth Certificate (KG/1st)</option><option>College Marksheet &amp; ID</option></select>
                <small style={{ display: 'block', marginBottom: 5 }}>📞 LC &amp; Admission Helpline: <b>8401426326</b></small>
                {!paid ? <InstantQrPay amount={fee} title={`${sel.nm} (${mode})`} onPaid={() => setPaid(true)} /> : <a href={'https://wa.me' + encodeURIComponent(`🎓 GOVIND ADMISSION (₹${fee}): ${stName} | ${sel.nm} (${med}) | ${doc}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🎥 Live Class Unlocked • Send Docs for LC →</a>}
              </div>
            ) : (
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {BOARDS.map((b) => {
                  const sub = b.items.filter(([nm]) => !q || (b.title + ' ' + nm).toLowerCase().includes(q.toLowerCase()));
                  if (!sub.length) return null;
                  return (
                    <div key={b.id} style={{ marginBottom: 7, border: '1px solid #E2E8F0', borderRadius: 9, padding: 7, background: '#F8FAFC' }}>
                      <b style={{ fontSize: 11.5, display: 'block', marginBottom: 4 }}>{b.title}</b>
                      {sub.map(([nm, f]) => <div key={nm} onClick={() => { setSel({ nm, fee: f }); setPaid(false); }} style={{ display: 'flex', justifyContent: 'space-between', background: '#fff', padding: '6px 7px', borderRadius: 7, marginBottom: 4, border: '1px solid #CBD5E1' }}><b>{nm}</b><small style={{ color: '#16A34A', fontWeight: 'bold' }}>₹{f} | Tuition ₹{Math.round(f * 0.25)} →</small></div>)}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div>
            <p style={{ background: '#EFF6FF', padding: 8, borderRadius: 8, fontSize: 10.5 }}><b>📜 NEP 2020 &amp; LC Rules:</b> KG–12th Online Exam Promotion • Aadhaar + Birth Cert/LC Mandatory • Helpline: <b>8401426326</b></p>
            <b>👩‍🏫 Sir / Madam Live Online Teaching Form:</b>
            <input placeholder="Teacher Name & Qualification (B.Ed / M.Sc / B.E.) *" value={tName} onChange={(e) => setTName(e.target.value)} style={{ ...inp, marginTop: 6 }} />
            <input placeholder="Which Standard / College & Subject Can You Teach? *" value={tSub} onChange={(e) => setTSub(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`👩‍🏫 TEACHER APPLY: ${tName} | Subjects: ${tSub}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Apply for Live Online Lecture →</a>
          </div>
        )}
      </div>
      <div onClick={() => setDot(1)} style={{ position: 'fixed', bottom: 92, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#111827', borderTop: '1.5px solid #FACC15', padding: '5px 0', overflow: 'hidden', whiteSpace: 'nowrap', zIndex: 42 }}><span style={{ display: 'inline-block', color: '#FACC15', fontWeight: 'bold', fontSize: 10.5, animation: 'eduRtl 14s linear infinite' }}>👩‍🏫 Teachers / Professors! Teach Online Live Classes from Home on Your Schedule — Tap Here to Apply &amp; Select Your Standard/Subject →</span></div>
    </section>
  );
}
