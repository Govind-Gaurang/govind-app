'use client';
import { useState } from 'react';

const LISTS = {
  PM: [
    { id: 'modi', name: 'Narendra Modi', sub: 'Prime Minister (BJP)', edu: 'MA (Political Science)' },
    { id: 'rahul', name: 'Rahul Gandhi', sub: 'LoP Lok Sabha (INC)', edu: 'M.Phil (Cambridge)' },
    { id: 'kejri', name: 'Arvind Kejriwal', sub: 'National Convener (AAP)', edu: 'B.Tech (IIT Kharagpur)' },
    { id: 'nitish', name: 'Nitish Kumar', sub: 'NDA Alliance Leader', edu: 'B.Sc Engg (NIT Patna)' }
  ],
  CM: [
    { id: 'bhup', name: 'Bhupendra Patel', sub: 'Gujarat CM', edu: 'Diploma Civil Engg' },
    { id: 'dev', name: 'Devendra Fadnavis', sub: 'Maharashtra CM', edu: 'LL.B, PG Business Mgmt' },
    { id: 'yogi', name: 'Yogi Adityanath', sub: 'Uttar Pradesh CM', edu: 'B.Sc (Mathematics)' },
    { id: 'bhaj', name: 'Bhajan Lal Sharma', sub: 'Rajasthan CM', edu: 'MA (Political Science)' },
    { id: 'mohan', name: 'Mohan Yadav', sub: 'Madhya Pradesh CM', edu: 'PhD, LL.B, MBA' },
    { id: 'mamata', name: 'Mamata Banerjee', sub: 'West Bengal CM', edu: 'MA, LL.B' },
    { id: 'nitishcm', name: 'Nitish Kumar', sub: 'Bihar CM', edu: 'B.Sc Engg (NIT Patna)' },
    { id: 'mann', name: 'Bhagwant Mann', sub: 'Punjab CM', edu: 'B.Com (1st Year)' },
    { id: 'rekha', name: 'Rekha Gupta', sub: 'Delhi CM', edu: 'B.Com, LL.B (DU)' },
    { id: 'siddha', name: 'Siddaramaiah', sub: 'Karnataka CM', edu: 'B.Sc, LL.B' }
  ],
  MLA: [
    { id: 'raghav', name: 'Raghavji Patel', sub: 'Gujarat • Jamnagar Rural (Krushi Mantri)', edu: 'B.Com, LL.B' },
    { id: 'harsh', name: 'Harsh Sanghavi', sub: 'Gujarat • Majura (Home Minister)', edu: '9th Pass • Youth Leader' },
    { id: 'kanu', name: 'Kanubhai Desai', sub: 'Gujarat • Pardi (Finance Minister)', edu: 'B.Com, ACA (CA)' },
    { id: 'jitu', name: 'Jitu Vaghani', sub: 'Gujarat • Bhavnagar West MLA', edu: 'B.Com, LL.B' },
    { id: 'eknath', name: 'Eknath Shinde', sub: 'Maharashtra • Kopri-Pachpakhadi (Dy CM)', edu: 'BA (YCMOU)' },
    { id: 'ajit', name: 'Ajit Pawar', sub: 'Maharashtra • Baramati (Dy CM)', edu: '12th / Commerce' },
    { id: 'aditya', name: 'Aaditya Thackeray', sub: 'Maharashtra • Worli MLA', edu: 'BA, LL.B' },
    { id: 'keshav', name: 'Keshav Prasad Maurya', sub: 'Uttar Pradesh • Sirathu (Dy CM)', edu: 'BA (Hindi Sahitya)' }
  ]
};

export default function Slide4Politics() {
  const [tab, setTab] = useState('PM');
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({ modi: 46, rahul: 30, kejri: 14, nitish: 10, bhup: 35, dev: 28, yogi: 38, bhaj: 15, mohan: 14, mamata: 22, nitishcm: 18, mann: 12, rekha: 16, siddha: 19, raghav: 41, harsh: 35, kanu: 15, jitu: 9, eknath: 34, ajit: 29, aditya: 21, keshav: 25 });
  const [stars, setStars] = useState({});
  const [fullChat, setFullChat] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Citizen: Live Govind Election Drama is awesome!', 'Mumbai Voter: Checking Maharashtra MLA & CM live report!']);

  const list = LISTS[tab].filter((c) => !q || (c.name + ' ' + c.sub).toLowerCase().includes(q.toLowerCase()));
  const top4 = list.slice(0, 4);
  const total = top4.reduce((s, x) => s + (votes[x.id] || 10), 0) || 1;

  if (fullChat) {
    return (
      <section style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#090D16', color: '#fff', zIndex: 120, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
        <div style={{ background: 'linear-gradient(135deg,#7F1D1D,#1E1B4B)', padding: 12, borderBottom: '2px solid #FACC15' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
            <b style={{ color: '#FACC15', fontSize: 13.5 }}>📺 GOVIND ELECTION DRAMA — LIVE</b>
            <button onClick={() => setFullChat(false)} style={{ padding: '4px 10px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✕ Close</button>
          </p>
          <div style={{ background: '#000', border: '1.5px solid #EF4444', borderRadius: 12, height: 185, marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 10 }}>
            <span style={{ background: '#DC2626', padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>● LIVE DEBATE SHOW</span>
            <b style={{ fontSize: 15, color: '#FACC15', marginTop: 6 }}>GOVIND ELECTION DRAMA</b>
            <small style={{ color: '#CBD5E1', fontSize: 11 }}>PM • All State CMs • Gujarat &amp; Maharashtra MLA Live Analysis</small>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', fontSize: 11.5 }}>
          {chat.map((m, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '6px 9px', borderRadius: 9, marginTop: 5, borderLeft: '3px solid #FACC15' }}>{m}</div>)}
        </div>

        <div style={{ padding: 10, background: '#111827', display: 'flex', gap: 6, borderTop: '1px solid #334155' }}>
          <input placeholder="Write live comment on Govind Election Drama..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 9, borderRadius: 9, border: 'none', fontSize: 12 }} />
          <button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '9px 14px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>Send</button>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 10, marginBottom: 8 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 7 }}>
          {[['PM', '🇮🇳 India PM'], ['CM', '🏛️ All State CM'], ['MLA', '🌾 State MLA']].map(([k, lb]) => (
            <span key={k} onClick={() => { setTab(k); setQ(''); }} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#F1F5F9', color: tab === k ? '#FACC15' : '#111' }}>{lb}</span>
          ))}
        </div>

        <input placeholder={tab === 'MLA' ? '🔍 Search State (Gujarat, Maharashtra, UP...)' : '🔍 Search Candidate or State...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, top4.length)}, 1fr)`, gap: 5, height: 105, alignItems: 'end', background: '#F8FAFC', padding: 8, borderRadius: 9, marginBottom: 8 }}>
          {top4.map((c) => {
            const pct = Math.round(((votes[c.id] || 10) / total) * 100);
            return (
              <div key={c.id} onClick={() => setVotes((v) => ({ ...v, [c.id]: (v[c.id] || 10) + 1 }))} style={{ textAlign: 'center', cursor: 'pointer' }}>
                <small style={{ fontWeight: 'bold', fontSize: 9.5 }}>{pct}%</small>
                <div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '58%' }} />
                <b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b>
              </div>
            );
          })}
        </div>

        {list.map((c) => (
          <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b>{c.name}</b> <small style={{ color: '#16A34A', fontWeight: 'bold' }}>({c.sub})</small><br /><small style={{ color: '#475569', fontSize: 10 }}>🎓 {c.edu}</small></div>
            <div style={{ textAlign: 'right' }}>
              <div>{[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars((s) => ({ ...s, [c.id]: n }))} style={{ fontSize: 13, cursor: 'pointer' }}>{n <= (stars[c.id] || 4) ? '⭐' : '☆'}</span>)}</div>
              <button onClick={() => setVotes((v) => ({ ...v, [c.id]: (v[c.id] || 10) + 1 }))} style={{ padding: '3px 8px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>Vote ({votes[c.id] || 10})</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setFullChat(true)} style={{ width: '100%', padding: 11, background: 'linear-gradient(135deg,#0F172A,#1E1B4B)', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 12, fontWeight: 'bold', fontSize: 12, cursor: 'pointer' }}>📺 Open Full-Screen &quot;Govind Election Drama&quot; &amp; Live Chat ↑</button>
    </section>
  );
}
