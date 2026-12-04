'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

const COURSES = {
  'School & Tuition': ['Class 1–5 Kids Online Class (₹199/mo)', 'Class 6–8 NCERT/GSEB Tuition (₹249/mo)', 'Class 9–10 Board Topper Batch (₹299/mo)', 'Class 11–12 Science / Commerce (₹399/mo)'],
  'NEET / JEE': ['NEET-UG Medical Full Batch (₹499)', 'JEE Mains & Advanced Batch (₹499)', 'GUJCET Crash Course (₹199)'],
  'Diploma / Engg / MBBS': ['Diploma Engineering (All Branches • ₹299)', 'B.E. / B.Tech (Computer, Civil, Mech, Elec • ₹399)', 'MBBS / BDS / Nursing Full Notes & Videos (₹599)'],
  'Central Govt Exam': ['UPSC Civil Services (IAS/IPS • ₹199)', 'SSC CGL / CHSL / GD (₹99)', 'Banking (SBI / IBPS PO & Clerk • ₹99)', 'Railway (RRB NTPC / Group D • ₹49)'],
  'State Govt Exam': ['Gujarat: GPSC Class 1-2 & DySO (₹149)', 'Gujarat: PSI / Police Constable (₹99)', 'Gujarat: Class 3 Talati / Clerk (₹49)', 'Maharashtra: MPSC / Police Bharti (₹99)', 'Rajasthan / UP / Bihar State Exams (₹99)']
};

export default function Slide5EduFull() {
  const [cat, setCat] = useState('School & Tuition');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const list = COURSES[cat].filter((x) => !q || x.toLowerCase().includes(q.toLowerCase()));

  return (
    <section style={{ padding: 11, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 13, padding: 10 }}>
        <b style={{ fontSize: 13.5, color: '#0369A1', display: 'block', marginBottom: 6 }}>🎓 GOVIND EDUCATION (School • NEET/JEE • Diploma • MBBS • Govt)</b>
        <input placeholder="🔍 Search Class 1, Tuition, NEET, JEE, MBBS, GPSC, Railway..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />

        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 8 }}>
          {Object.keys(COURSES).map((k) => (
            <span key={k} onClick={() => { setCat(k); setSel(''); setUnlocked(false); }} style={{ padding: '6px 8px', borderRadius: 8, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 10, background: cat === k ? '#0284C7' : '#F1F5F9', color: cat === k ? '#fff' : '#111' }}>{k}</span>
          ))}
        </div>

        {list.map((c) => (
          <div key={c} onClick={() => { setSel(c); setUnlocked(false); }} style={{ padding: 8, marginBottom: 5, borderRadius: 8, border: sel === c ? '1.5px solid #16A34A' : '1px solid #E2E8F0', background: sel === c ? '#F0FDF4' : '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 11 }}>{c}</b>
            <span style={{ background: '#111', color: '#FACC15', padding: '3px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>Watch →</span>
          </div>
        ))}

        {sel && !unlocked ? <InstantQrPay amount={Number((sel.match(/₹(\d+)/) || [0, 99])[1])} title={sel} onPaid={() => setUnlocked(true)} /> : null}
        {unlocked ? (
          <div style={{ background: '#DCFCE7', border: '1.5px solid #16A34A', padding: 10, borderRadius: 9, textAlign: 'center', marginTop: 6 }}>
            <b style={{ color: '#14532D' }}>▶️ LIVE VIDEO CLASSROOM UNLOCKED!</b><br />
            <small>{sel} — Chapter 1 Live Lecture &amp; Topper PDF Ready!</small>
          </div>
        ) : null}
      </div>
    </section>
  );
}
