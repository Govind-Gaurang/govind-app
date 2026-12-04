'use client';
import { useState } from 'react';

const POLL_DATES = [{ st: 'Gujarat', dt: '2027-12-01' }, { st: 'Uttar Pradesh', dt: '2027-02-15' }, { st: 'Punjab', dt: '2027-02-15' }, { st: 'Madhya Pradesh', dt: '2028-11-15' }, { st: 'Rajasthan', dt: '2028-11-20' }, { st: 'Maharashtra', dt: '2029-10-15' }];

const LISTS = {
  PM: [
    { id: 'modi', name: 'Narendra Modi', sub: 'Prime Minister (BJP)', edu: 'MA Political Science', st: 'India' },
    { id: 'rahul', name: 'Rahul Gandhi', sub: 'LoP Lok Sabha (INC)', edu: 'M.Phil Cambridge', st: 'India' },
    { id: 'kejri', name: 'Arvind Kejriwal', sub: 'Convener (AAP)', edu: 'B.Tech IIT Kharagpur', st: 'India' },
    { id: 'nitish', name: 'Nitish Kumar', sub: 'NDA Leader', edu: 'B.Sc Engg NIT Patna', st: 'India' }
  ],
  CM: [
    { id: 'bhup', name: 'Bhupendra Patel', sub: 'Gujarat CM', edu: 'Diploma Civil Engg', st: 'Gujarat' },
    { id: 'dev', name: 'Devendra Fadnavis', sub: 'Maharashtra CM', edu: 'LL.B, PG Mgmt', st: 'Maharashtra' },
    { id: 'yogi', name: 'Yogi Adityanath', sub: 'Uttar Pradesh CM', edu: 'B.Sc Maths', st: 'Uttar Pradesh' },
    { id: 'bhaj', name: 'Bhajan Lal Sharma', sub: 'Rajasthan CM', edu: 'MA Political Science', st: 'Rajasthan' },
    { id: 'mohan', name: 'Mohan Yadav', sub: 'Madhya Pradesh CM', edu: 'PhD, LL.B, MBA', st: 'Madhya Pradesh' },
    { id: 'mamata', name: 'Mamata Banerjee', sub: 'West Bengal CM', edu: 'MA, LL.B', st: 'West Bengal' },
    { id: 'nitishcm', name: 'Nitish Kumar', sub: 'Bihar CM', edu: 'B.Sc Engg NIT Patna', st: 'Bihar' },
    { id: 'mann', name: 'Bhagwant Mann', sub: 'Punjab CM', edu: 'B.Com 1st Year', st: 'Punjab' }
  ],
  MLA: [
    { id: 'raghav', name: 'Raghavji Patel', sub: 'Gujarat • Jamnagar Rural (Krushi Mantri)', edu: 'B.Com, LL.B', st: 'Gujarat' },
    { id: 'harsh', name: 'Harsh Sanghavi', sub: 'Gujarat • Majura (Home Minister)', edu: '9th Pass • Youth Leader', st: 'Gujarat' },
    { id: 'kanu', name: 'Kanubhai Desai', sub: 'Gujarat • Pardi (Finance Minister)', edu: 'B.Com, CA', st: 'Gujarat' },
    { id: 'jitu', name: 'Jitu Vaghani', sub: 'Gujarat • Bhavnagar West MLA', edu: 'B.Com, LL.B', st: 'Gujarat' },
    { id: 'eknath', name: 'Eknath Shinde', sub: 'Maharashtra • Kopri-Pachpakhadi (Dy CM)', edu: 'BA YCMOU', st: 'Maharashtra' },
    { id: 'ajit', name: 'Ajit Pawar', sub: 'Maharashtra • Baramati (Dy CM)', edu: '12th Commerce', st: 'Maharashtra' },
    { id: 'aditya', name: 'Aaditya Thackeray', sub: 'Maharashtra • Worli MLA', edu: 'BA, LL.B', st: 'Maharashtra' }
  ]
};

const isLocked = (st) => POLL_DATES.some((e) => st?.includes(e.st) && (new Date(e.dt) - Date.now()) / 86400000 <= 7 && (new Date(e.dt) - Date.now()) / 86400000 >= -2);

export default function Slide4Politics() {
  const [tab, setTab] = useState('PM');
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({ modi: 46, rahul: 30, kejri: 14, nitish: 10, bhup: 35, dev: 28, yogi: 38, bhaj: 15, mohan: 14, mamata: 22, nitishcm: 18, mann: 12, raghav: 41, harsh: 35, kanu: 15, jitu: 9, eknath: 34, ajit: 29, aditya: 21 });
  const [stars, setStars] = useState({});
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Citizen: Live Govind Election Drama!', 'Mumbai Voter: Transparent MLA & CM live report!']);

  const list = LISTS[tab].filter((c) => !q || (c.name + ' ' + c.sub).toLowerCase().includes(q.toLowerCase()));
  const top4 = list.slice(0, 4);
  const total = top4.reduce((s, x) => s + (votes[x.id] || 10), 0) || 1;
  const vote = (c) => (isLocked(c.st) ? alert(`🔒 ECI 7-Day Silence Lock Active in ${c.st}!`) : setVotes((v) => ({ ...v, [c.id]: (v[c.id] || 10) + 1 })));

  if (full) {
    return (
      <section style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#090D16', color: '#fff', zIndex: 120, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#7F1D1D', padding: 11, borderBottom: '2px solid #FACC15' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b style={{ color: '#FACC15' }}>📺 GOVIND ELECTION DRAMA — LIVE</b><button onClick={() => setFull(false)} style={{ padding: '3px 9px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Close</button></p>
          <div style={{ background: '#000', border: '1.5px solid #EF4444', borderRadius: 10, height: 165, marginTop: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}><span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 10 }}>● LIVE SHOW</span><b style={{ color: '#FACC15', marginTop: 5 }}>GOVIND ELECTION DRAMA</b><small style={{ color: '#CBD5E1', fontSize: 10.5 }}>Auto 7-Day ECI Lock Active • Live Public Debate</small></div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', fontSize: 11.5 }}>{chat.map((m, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '6px 9px', borderRadius: 8, marginTop: 5 }}>{m}</div>)}</div>
        <div style={{ padding: 9, background: '#111827', display: 'flex', gap: 5 }}><input placeholder="Live comment..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none' }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '8px 13px', background: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send</button></div>
      </section>
    );
  }

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 10, marginBottom: 8 }}>
        <div style={{ background: '#FEF9C3', padding: '4px 6px', borderRadius: 6, marginBottom: 6, fontSize: 9.5, color: '#713F12', textAlign: 'center', fontWeight: 'bold' }}>🛡️ Auto ECI 7-Day Pre-Election Silence Lock Active</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 6 }}>
          {[['PM', '🇮🇳 India PM'], ['CM', '🏛️ All State CM'], ['MLA', '🌾 State MLA']].map(([k, lb]) => <span key={k} onClick={() => { setTab(k); setQ(''); }} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#F1F5F9', color: tab === k ? '#FACC15' : '#111' }}>{lb}</span>)}
        </div>
        <input placeholder={tab === 'MLA' ? '🔍 Search State (Gujarat, Maharashtra...)' : '🔍 Search Candidate or State...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, top4.length)}, 1fr)`, gap: 5, height: 100, alignItems: 'end', background: '#F8FAFC', padding: 7, borderRadius: 9, marginBottom: 7 }}>
          {top4.map((c) => { const pct = Math.round(((votes[c.id] || 10) / total) * 100); return <div key={c.id} onClick={() => vote(c)} style={{ textAlign: 'center' }}><small style={{ fontWeight: 'bold', fontSize: 9.5 }}>{pct}%</small><div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '58%' }} /><b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b></div>; })}
        </div>
        {list.map((c) => (
          <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b>{c.name}</b> <small style={{ color: '#16A34A', fontWeight: 'bold' }}>({c.sub})</small><br /><small style={{ color: '#475569', fontSize: 10 }}>🎓 {c.edu}</small></div>
            <div style={{ textAlign: 'right' }}>
              <div>{[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars((s) => ({ ...s, [c.id]: n }))} style={{ fontSize: 13 }}>{n <= (stars[c.id] || 4) ? '⭐' : '☆'}</span>)}</div>
              <button onClick={() => vote(c)} style={{ padding: '3px 8px', background: isLocked(c.st) ? '#94A3B8' : '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>{isLocked(c.st) ? '🔒 7d Lock' : `Vote (${votes[c.id] || 10})`}</button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => setFull(true)} style={{ width: '100%', padding: 11, background: '#0F172A', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 12, fontWeight: 'bold', fontSize: 12 }}>📺 Open &quot;Govind Election Drama&quot; &amp; Live Chat ↑</button>
    </section>
  );
}
