'use client';
import { useState } from 'react';

const DATA = {
  PM: [
    { id: 'modi', name: 'Narendra Modi', post: 'Prime Minister', edu: 'MA (Political Science)', v: 46 },
    { id: 'rahul', name: 'Rahul Gandhi', post: 'LoP Lok Sabha', edu: 'M.Phil (Cambridge)', v: 30 },
    { id: 'kejri', name: 'A. Kejriwal', post: 'AAP National', edu: 'B.Tech (IIT Kharagpur)', v: 14 },
    { id: 'oth', name: 'Other Front', post: 'Regional Alliance', edu: 'Graduate / Post-Grad', v: 10 }
  ],
  CM: [
    { id: 'bhup', name: 'Bhupendra Patel', post: 'Gujarat CM', edu: 'Diploma Civil Engg', v: 48 },
    { id: 'yogi', name: 'Yogi Adityanath', post: 'UP CM', edu: 'B.Sc (Mathematics)', v: 32 },
    { id: 'mann', name: 'Bhagwant Mann', post: 'Punjab CM', edu: 'B.Com (1st Year)', v: 12 },
    { id: 'rekha', name: 'Rekha Gupta', post: 'Delhi CM', edu: 'B.Com, LL.B (DU)', v: 8 }
  ],
  MLA: [
    { id: 'raghav', name: 'Raghavji Patel', post: 'Jamnagar Rural • Krushi Mantri', edu: 'B.Com, LL.B', v: 41 },
    { id: 'harsh', name: 'Harsh Sanghavi', post: 'Majura • Home Minister', edu: '9th Pass • Youth Leader', v: 35 },
    { id: 'kanu', name: 'Kanubhai Desai', post: 'Pardi • Finance Minister', edu: 'B.Com, ACA (CA)', v: 15 },
    { id: 'jitu', name: 'Jitu Vaghani', post: 'Bhavnagar West • MLA', edu: 'B.Com, LL.B', v: 9 }
  ]
};

export default function Slide4Politics() {
  const [tab, setTab] = useState('PM');
  const [votes, setVotes] = useState({ modi: 46, rahul: 30, kejri: 14, oth: 10, bhup: 48, yogi: 32, mann: 12, rekha: 8, raghav: 41, harsh: 35, kanu: 15, jitu: 9 });
  const [stars, setStars] = useState({});
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Citizen: Transparent MLA & Minister work report!', 'Jamnagar Farmer: Krushi Mantri crop support is helpful.']);

  const list = DATA[tab];
  const total = list.reduce((s, x) => s + (votes[x.id] || 0), 0);

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 10, marginBottom: 8 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 8 }}>
          {[['PM', '🇮🇳 India PM'], ['CM', '🏛️ State CM'], ['MLA', '🌾 Gujarat MLA/Mantri']].map(([k, lb]) => (
            <span key={k} onClick={() => setTab(k)} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#F1F5F9', color: tab === k ? '#FACC15' : '#111' }}>{lb}</span>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, height: 110, alignItems: 'end', background: '#F8FAFC', padding: 8, borderRadius: 9, marginBottom: 8 }}>
          {list.map((c) => {
            const pct = Math.round(((votes[c.id] || 0) / total) * 100);
            return (
              <div key={c.id} onClick={() => setVotes((v) => ({ ...v, [c.id]: v[c.id] + 1 }))} style={{ textAlign: 'center', cursor: 'pointer' }}>
                <small style={{ fontWeight: 'bold', fontSize: 9.5 }}>{pct}%</small>
                <div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '60%' }} />
                <b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b>
              </div>
            );
          })}
        </div>

        {list.map((c) => (
          <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b>{c.name}</b> <small style={{ color: '#16A34A', fontWeight: 'bold' }}>({c.post})</small><br /><small style={{ color: '#475569', fontSize: 10 }}>🎓 {c.edu}</small></div>
            <div style={{ textAlign: 'right' }}>
              <div>{[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars((s) => ({ ...s, [c.id]: n }))} style={{ fontSize: 13, cursor: 'pointer' }}>{n <= (stars[c.id] || 4) ? '⭐' : '☆'}</span>)}</div>
              <button onClick={() => setVotes((v) => ({ ...v, [c.id]: v[c.id] + 1 }))} style={{ padding: '3px 8px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>Vote ({votes[c.id]})</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 9 }}>
        <b style={{ color: '#FACC15', fontSize: 11 }}>💬 Live Public Debate Chat (JioCinema Stream):</b>
        <div style={{ height: 75, overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', margin: '5px 0', fontSize: 10.5 }}>
          {chat.map((m, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 7px', borderRadius: 6, marginTop: 3 }}>{m}</div>)}
        </div>
        <div style={{ display: 'flex', gap: 5 }}><input placeholder="Type live message..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 6, borderRadius: 6, border: 'none', fontSize: 11 }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '6px 11px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 6, fontWeight: 'bold' }}>Send</button></div>
      </div>
    </section>
  );
}
