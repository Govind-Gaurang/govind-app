'use client';
import { useState } from 'react';
import { EDU_DEPTS } from './EduData';

export default function EduSlide() {
  const [role, setRole] = useState('student');
  const [med, setMed] = useState('English Medium');
  const [openDept, setOpenDept] = useState('eng');
  const [tName, setTName] = useState('');
  const [tSub, setTSub] = useState('');
  const [tPh, setTPh] = useState('');

  function joinCourse(dept, subName) {
    const title = `${dept.name}${subName ? ' - ' + subName : ''} (${med})`;
    const ok = confirm(`🎓 ${title}\nMonthly Fee: ₹${dept.fee}/Mo (Skill Included)\nPress OK to Pay ₹${dept.fee} via Paytm & Join!`);
    if (!ok) return;
    window.open(`upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${dept.fee}&cu=INR&tn=${encodeURIComponent(title)}`, '_blank');
  }

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#1E1B4B,#312E81,#0F766E)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 8, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 14, display: 'block' }}>🎓 GOVIND ONLINE SCHOOL &amp; SKILL HUB</b>
        <span style={{ fontSize: 10, color: '#E0E7FF' }}>&ldquo;Education is Important, But Skill is More Important!&rdquo;</span>
        <a href="/mocktest" style={{ display: 'block', marginTop: 7, padding: 7, background: '#FACC15', color: '#111', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🎯 Open Govt Exam &amp; JEE/NEET Mock Test (₹5) →</a>
      </div>

      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 8px' }}>
        <span onClick={() => setRole('student')} style={{ padding: 8, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: role === 'student' ? '#312E81' : '#fff', color: role === 'student' ? '#FACC15' : '#111', border: '1.5px solid #312E81' }}>👨‍🎓 Student Zone</span>
        <span onClick={() => setRole('teacher')} style={{ padding: 8, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: role === 'teacher' ? '#0F766E' : '#fff', color: role === 'teacher' ? '#fff' : '#111', border: '1.5px solid #0F766E' }}>👩‍🏫 Tuition Class / Teacher</span>
      </p>

      {role === 'student' ? (
        <div>
          <select value={med} onChange={(e) => setMed(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 9, border: '1px solid #CBD5E1', marginBottom: 8, fontSize: 12, fontWeight: 'bold' }}>
            <option>English Medium (All India CBSE/NCERT)</option>
            <option>ગુજરાતી માધ્યમ (Gujarat Board)</option>
            <option>मराठी माध्यम (Maharashtra Board)</option>
            <option>हिन्दी माध्यम (UP/MP/Rajasthan/Bihar)</option>
          </select>

          {EDU_DEPTS.map((d) => (
            <div key={d.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: 10, marginBottom: 8, fontSize: 12 }}>
              <div onClick={() => setOpenDept(openDept === d.id ? '' : d.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><b style={{ fontSize: 13 }}>{d.icon} {d.name}</b><br /><small style={{ color: '#0F766E', fontWeight: 'bold' }}>⚡ Skill: {d.skill}</small></span>
                <span style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: '3px 7px', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>₹{d.fee}/Mo {d.subs ? '▼' : ''}</span>
              </div>
              {d.subs && openDept === d.id ? (
                <div style={{ marginTop: 7, paddingTop: 7, borderTop: '1px dashed #CBD5E1' }}>
                  {d.subs.map((sb) => (
                    <div key={sb} onClick={() => joinCourse(d, sb)} style={{ background: '#F8FAFC', padding: '6px 8px', borderRadius: 7, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: 11 }}>
                      <span>📌 {sb}</span>
                      <span style={{ color: '#312E81' }}>Join ₹{d.fee} →</span>
                    </div>
                  ))}
                </div>
              ) : !d.subs ? (
                <span onClick={() => joinCourse(d, '')} style={{ display: 'block', marginTop: 6, padding: 6, background: '#312E81', color: '#FACC15', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 11 }}>▶️ Enroll + Online Exam (₹{d.fee}/Mo) →</span>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: '#fff', border: '1.5px solid #0F766E', borderRadius: 14, padding: 12, fontSize: 12 }}>
          <b style={{ fontSize: 14, color: '#0F766E' }}>👩‍🏫 Start Your Online Tuition Class on Govind</b>
          <p style={{ fontSize: 11, color: '#475569' }}>Teach Class 1–12, Engineering, Medical, CA or Practical Skills to students across India!</p>
          <input placeholder="Teacher / Tuition Class Name *" value={tName} onChange={(e) => setTName(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
          <input placeholder="Subject / Department (e.g. Civil Engg, Maths, CA) *" value={tSub} onChange={(e) => setTSub(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
          <input type="tel" placeholder="10-Digit Mobile *" value={tPh} onChange={(e) => setTPh(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
          <a href={'https://wa.me' + encodeURIComponent(`Govind Online Teacher Reg:\nName: ${tName}\nDept: ${tSub}\nPhone: ${tPh}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#0F766E', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Register Tuition Class Now →</a>
        </div>
      )}
    </section>
  );
}
