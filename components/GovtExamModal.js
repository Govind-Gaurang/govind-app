'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

const EXAMS = {
  '🇮🇳 Central Level': ['UPSC Civil Services (IAS / IPS)', 'SSC CGL / CHSL / GD Constable', 'Banking (SBI / IBPS PO & Clerk)', 'Railway (RRB NTPC / Group D)'],
  '🏛️ State Level (Gujarat)': ['GPSC Class 1-2 & DySO / Mamlatdar', 'Gujarat Police PSI / Constable', 'Class 3 (Talati / Junior Clerk / Binsachivalay)', 'TET / TAT Shikshan Sahayak'],
  '🏛️ Other States (MH/RJ/UP/MP)': ['Maharashtra: MPSC & Police Bharti', 'Rajasthan: RAS / REET / Patwari', 'UP / MP / Bihar: UPPSC / MPPSC / BPSC']
};

export default function GovtExamModal({ onClose }) {
  const [cat, setCat] = useState('🇮🇳 Central Level');
  const [sel, setSel] = useState('');
  const [paid, setPaid] = useState(false);
  const [ans, setAns] = useState('');

  return (
    <div style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#F8FAFC', zIndex: 145, overflowY: 'auto', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ background: '#0F172A', color: '#FACC15', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #FACC15' }}>
        <span onClick={onClose} style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, fontWeight: 'bold' }}>← Back</span>
        <b style={{ fontSize: 13.5 }}>🏛️ GOVT EXAMS &amp; ₹5 MOCK TEST</b>
        <span style={{ background: '#16A34A', color: '#fff', padding: '3px 7px', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>₹5 Only</span>
      </header>

      <div style={{ padding: 12, fontSize: 12 }}>
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 8 }}>
          {Object.keys(EXAMS).map((k) => <span key={k} onClick={() => { setCat(k); setSel(''); setPaid(false); }} style={{ padding: '6px 9px', borderRadius: 8, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 10, background: cat === k ? '#1E3A8A' : '#fff', color: cat === k ? '#FACC15' : '#111', border: '1px solid #CBD5E1' }}>{k}</span>)}
        </div>

        {EXAMS[cat].map((ex) => (
          <div key={ex} onClick={() => { setSel(ex); setPaid(false); setAns(''); }} style={{ background: sel === ex ? '#EFF6FF' : '#fff', border: sel === ex ? '1.5px solid #1E3A8A' : '1px solid #CBD5E1', borderRadius: 10, padding: 9, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 11 }}>{ex}</b>
            <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>₹5 Test →</span>
          </div>
        ))}

        {sel && !paid ? <InstantQrPay amount={5} title={`₹5 Mock Test: ${sel}`} onPaid={() => setPaid(true)} /> : null}
        {paid ? (
          <div style={{ background: '#DCFCE7', border: '1.5px solid #16A34A', padding: 11, borderRadius: 10, marginTop: 6 }}>
            <b style={{ color: '#14532D' }}>📝 LIVE MOCK TEST UNLOCKED ({sel})</b>
            <p style={{ margin: '6px 0', fontWeight: 'bold' }}>Q1. Which article of the Indian Constitution deals with Election Commission?</p>
            {['Article 324', 'Article 356', 'Article 370'].map((o) => <div key={o} onClick={() => setAns(o)} style={{ padding: 6, marginBottom: 4, borderRadius: 6, background: ans === o ? '#16A34A' : '#fff', color: ans === o ? '#fff' : '#111', border: '1px solid #86EFAC' }}>{o}</div>)}
            {ans ? <small style={{ fontWeight: 'bold', color: ans === 'Article 324' ? '#15803D' : '#DC2626' }}>{ans === 'Article 324' ? '✅ Correct! Article 324 (+2 Marks)' : '❌ Incorrect! Correct Answer: Article 324'}</small> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
