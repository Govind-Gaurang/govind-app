'use client';
import { useState } from 'react';

export function Slide3ReelsBox({ wallet = 0 }) {
  const [adTitle, setAdTitle] = useState('');
  const [users, setUsers] = useState(100000);
  const [earned, setEarned] = useState(Number(wallet || 0));
  const adPrice = Math.round(users * 0.2 * 4);

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 14, marginBottom: 10, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 14 }}>🎬 GOVIND REELS — WATCH &amp; EARN ₹0.20/REEL</b>
        <p style={{ margin: '4px 0 8px', color: '#86EFAC', fontSize: 11.5, fontWeight: 'bold' }}>💰 Your Reels Wallet: ₹{earned.toFixed(2)}</p>
        <button type="button" onClick={() => setEarned((e) => e + 0.2)} style={{ width: '100%', padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 10 }}>▶️ Watch Brand Reel (+₹0.20 Instant) →</button>

        <div style={{ background: '#1E293B', padding: 10, borderRadius: 10, border: '1px solid #38BDF8' }}>
          <b style={{ color: '#38BDF8', fontSize: 12 }}>📢 Live Brand Promotion Calculator (Users × ₹0.20 × 4):</b>
          <select value={users} onChange={(e) => setUsers(Number(e.target.value))} style={{ width: '100%', padding: 7, borderRadius: 7, marginTop: 6, fontWeight: 'bold' }}>
            <option value={10000}>10,000 Active Users → Ad Rate: ₹8,000</option>
            <option value={50000}>50,000 Active Users → Ad Rate: ₹40,000</option>
            <option value={100000}>1,00,000 Active Users → Ad Rate: ₹80,000</option>
            <option value={500000}>5,00,000 Active Users → Ad Rate: ₹4,00,000</option>
          </select>
          <input placeholder="Your Brand / Company Name *" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: 'none', marginTop: 6, boxSizing: 'border-box' }} />
          <a href={'https://wa.me' + encodeURIComponent(`📢 GOVIND BRAND PROMOTION:\nBrand: ${adTitle}\nTarget Active Users: ${users.toLocaleString()}\nCalculated Ad Fee (Users × ₹0.20 × 4): ₹${adPrice.toLocaleString()}`)} target="_blank" style={{ display: 'block', marginTop: 7, padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Book Brand Ad (₹{adPrice.toLocaleString()}) →</a>
        </div>
      </div>
    </section>
  );
}

export function Slide4PollBox() {
  const [votes, setVotes] = useState({ BJP: 42, INC: 31, AAP: 18, OTH: 9 });
  const [voted, setVoted] = useState('');
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Ramesh (Bhavnagar): Development & Roads matter most!', 'Priya (Surat): Better jobs & education for youth!']);
  const total = Object.values(votes).reduce((a, b) => a + b, 0);

  function vote(k) {
    if (voted) return alert('✅ You already voted in this live poll!');
    setVotes((v) => ({ ...v, [k]: v[k] + 1 }));
    setVoted(k);
  }

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 14, padding: 12, marginBottom: 10 }}>
        <b style={{ fontSize: 14, color: '#1E3A8A' }}>🗳️ LIVE CM &amp; PM PUBLIC OPINION POLL ({total} Votes)</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, height: 110, alignItems: 'end', background: '#F8FAFC', padding: 10, borderRadius: 10, margin: '8px 0' }}>
          {Object.entries(votes).map(([k, v]) => {
            const pct = Math.round((v / total) * 100);
            return (
              <div key={k} onClick={() => vote(k)} style={{ textAlign: 'center', cursor: 'pointer' }}>
                <small style={{ fontWeight: 'bold', fontSize: 10 }}>{pct}%</small>
                <div style={{ height: Math.max(16, pct * 1.4), background: voted === k ? '#16A34A' : '#1E3A8A', borderRadius: '6px 6px 0 0', margin: '3px auto', width: '70%' }} />
                <b style={{ fontSize: 10.5 }}>{k}</b>
              </div>
            );
          })}
        </div>
        <small style={{ color: '#475569' }}>Tap any bar above to cast your 1-Tap Live Vote!</small>
      </div>

      <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10 }}>
        <b>💬 Live Public Debate Chat</b>
        <div style={{ maxHeight: 90, overflowY: 'auto', margin: '6px 0', fontSize: 11, color: '#334155' }}>
          {chat.map((c, i) => <p key={i} style={{ margin: '3px 0', background: '#F1F5F9', padding: 5, borderRadius: 6 }}>{c}</p>)}
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <input placeholder="Write your opinion..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 7, borderRadius: 7, border: '1px solid #CBD5E1' }} />
          <button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '7px 12px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>Send</button>
        </div>
      </div>
    </section>
  );
}

export function Slide5EduBox() {
  const [ans, setAns] = useState('');
  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 12 }}>
        <b style={{ fontSize: 14, color: '#0369A1' }}>🎓 GOVIND EDUCATION &amp; ₹5 GOVT MOCK TEST</b>
        <p style={{ margin: '6px 0', fontWeight: 'bold' }}>Sample Q1: Which is the longest river in Gujarat?</p>
        {['Sabarmati', 'Narmada', 'Tapi', 'Mahi'].map((o) => (
          <div key={o} onClick={() => setAns(o)} style={{ padding: 8, marginBottom: 5, borderRadius: 8, border: '1px solid #CBD5E1', background: ans === o ? (o === 'Narmada' ? '#DCFCE7' : '#FEE2E2') : '#F8FAFC', fontWeight: 'bold' }}>{o}</div>
        ))}
        <a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=5&cu=INR&tn=Govind%20Mock%20Test%205" style={{ display: 'block', marginTop: 8, padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Unlock Full GPSC / UPSC / Police Mock Test (₹5) →</a>
      </div>
    </section>
  );
}
