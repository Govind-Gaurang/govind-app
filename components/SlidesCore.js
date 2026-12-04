'use client';
import { useState } from 'react';

export function Slide3ReelsBox({ wallet = 0 }) {
  const [adTitle, setAdTitle] = useState('');
  const [users, setUsers] = useState(100000);
  const [earned, setEarned] = useState(Number(wallet) || 0);
  const adPrice = Math.round(users * 0.2 * 4);

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 14, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 14 }}>🎬 GOVIND REELS — WATCH &amp; EARN ₹0.20/REEL</b>
        <p style={{ margin: '4px 0 8px', color: '#86EFAC', fontWeight: 'bold' }}>💰 Reels Wallet: ₹{earned.toFixed(2)}</p>
        <button type="button" onClick={() => setEarned((e) => e + 0.2)} style={{ width: '100%', padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 9 }}>▶️ Watch Brand Reel (+₹0.20 Instant) →</button>
        <div style={{ background: '#1E293B', padding: 10, borderRadius: 10, border: '1px solid #38BDF8' }}>
          <b style={{ color: '#38BDF8', fontSize: 11.5 }}>📢 Brand Promotion Calculator (Active Users × ₹0.20 × 4):</b>
          <select value={users} onChange={(e) => setUsers(Number(e.target.value))} style={{ width: '100%', padding: 7, borderRadius: 7, marginTop: 6, fontWeight: 'bold' }}>
            <option value={10000}>10,000 Active Users → ₹8,000</option>
            <option value={50000}>50,000 Active Users → ₹40,000</option>
            <option value={100000}>1,00,000 Active Users → ₹80,000</option>
            <option value={500000}>5,00,000 Active Users → ₹4,00,000</option>
          </select>
          <input placeholder="Your Brand / Company Name *" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: 'none', marginTop: 6, boxSizing: 'border-box' }} />
          <a href={'https://wa.me' + encodeURIComponent(`📢 GOVIND BRAND AD:\nBrand: ${adTitle}\nUsers: ${users}\nFee (Users×0.20×4): ₹${adPrice}`)} target="_blank" style={{ display: 'block', marginTop: 7, padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Book Brand Ad (₹{adPrice.toLocaleString()}) →</a>
        </div>
      </div>
    </section>
  );
}

export function Slide4PollBox() {
  const [role, setRole] = useState('PM');
  const [votes, setVotes] = useState({ N_Modi: 44, R_Gandhi: 29, A_Kejriwal: 17, Other: 10 });
  const [voted, setVoted] = useState('');
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Ramesh: Educated leaders build a stronger India!', 'Priya: Clean governance & jobs matter!']);
  const edu = { N_Modi: 'MA Political Science', R_Gandhi: 'M.Phil (Cambridge)', A_Kejriwal: 'B.Tech (IIT Kharagpur)', Other: 'Graduate / Post-Grad' };
  const total = Object.values(votes).reduce((a, b) => a + b, 0);

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 14, padding: 11, marginBottom: 8 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b style={{ color: '#1E3A8A' }}>🗳️ LIVE {role} POLL ({total} Votes)</b><span>{['PM', 'CM'].map((r) => <span key={r} onClick={() => setRole(r)} style={{ padding: '2px 8px', marginLeft: 4, borderRadius: 6, background: role === r ? '#1E3A8A' : '#E2E8F0', color: role === r ? '#fff' : '#111', fontWeight: 'bold', fontSize: 10 }}>{r}</span>)}</span></p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, height: 115, alignItems: 'end', background: '#F8FAFC', padding: 8, borderRadius: 10, margin: '8px 0' }}>
          {Object.entries(votes).map(([k, v]) => {
            const pct = Math.round((v / total) * 100);
            return (
              <div key={k} onClick={() => { if (!voted) { setVotes((x) => ({ ...x, [k]: x[k] + 1 })); setVoted(k); } }} style={{ textAlign: 'center' }}>
                <small style={{ fontWeight: 'bold', fontSize: 10 }}>{pct}%</small>
                <div style={{ height: Math.max(16, pct * 1.4), background: voted === k ? '#16A34A' : '#1E3A8A', borderRadius: '6px 6px 0 0', margin: '3px auto', width: '65%' }} />
                <b style={{ fontSize: 9.5, display: 'block' }}>{k.replace('_', '. ')}</b>
                <small style={{ fontSize: 8, color: '#475569' }}>{edu[k]}</small>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10 }}>
        <b>💬 Live Public Debate Chat</b>
        <div style={{ maxHeight: 75, overflowY: 'auto', margin: '5px 0', fontSize: 11 }}>{chat.map((c, i) => <p key={i} style={{ margin: '3px 0', background: '#F1F5F9', padding: 5, borderRadius: 6 }}>{c}</p>)}</div>
        <div style={{ display: 'flex', gap: 5 }}><input placeholder="Write opinion..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 7, borderRadius: 7, border: '1px solid #CBD5E1' }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '7px 12px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>Send</button></div>
      </div>
    </section>
  );
}

export function Slide5EduBox() {
  const [stream, setStream] = useState('Class 1 to 12');
  const [dept, setDept] = useState('Computer / IT Engineering');
  const depts = {
    'Class 1 to 12': ['Class 1–5 Foundation', 'Class 6–8 NCERT/GSEB', 'Class 9–10 Board Topper', 'Class 11–12 Science (PCM/PCB)', 'Class 11–12 Commerce & Arts'],
    'Engineering': ['Computer / IT Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Electrical & EC Engineering', 'Chemical & AI/Data Science'],
    'MBBS & Medical': ['MBBS (1st to Final Year)', 'BDS Dental & BAMS/BHMS', 'B.Pharm & Nursing', 'NEET-UG / NEET-PG Prep'],
    'Govt Exams': ['GPSC Class 1-2 & DySO', 'UPSC IAS / IPS', 'Police Constable / PSI', 'Talati / Clerk / Banking']
  };

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 11 }}>
        <b style={{ fontSize: 13.5, color: '#0369A1', display: 'block', marginBottom: 6 }}>🎓 GOVIND EDUCATION (School • Engineering • MBBS)</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 7 }}>
          {Object.keys(depts).map((s) => <span key={s} onClick={() => { setStream(s); setDept(depts[s][0]); }} style={{ padding: '6px 2px', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 9.5, background: stream === s ? '#0284C7' : '#F1F5F9', color: stream === s ? '#fff' : '#111' }}>{s}</span>)}
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #CBD5E1', marginBottom: 7, fontWeight: 'bold' }}>
          {depts[stream].map((d) => <option key={d}>{d}</option>)}
        </select>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=5&cu=INR&tn=GovindMock5" style={{ padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>📝 Mock Test (₹5) →</a>
          <a href={'https://wa.me' + encodeURIComponent(`🎓 GOVIND EDUCATION:\nStream: ${stream}\nDept: ${dept}`)} target="_blank" style={{ padding: 9, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>📚 Topper Notes (₹49) →</a>
        </div>
      </div>
    </section>
  );
}
