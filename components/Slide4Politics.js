'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { LISTS, pinToState } from './PoliticsData';

const LOCKS = [['Gujarat', '2027-12-01'], ['Uttar Pradesh', '2027-02-15'], ['Punjab', '2027-02-15'], ['Madhya Pradesh', '2028-11-15'], ['Rajasthan', '2028-11-20'], ['Maharashtra', '2029-10-15']];
const isLocked = (st) => LOCKS.some(([s, dt]) => st?.includes(s) && (new Date(dt) - Date.now()) / 86400000 <= 7 && (new Date(dt) - Date.now()) / 86400000 >= -2);

export default function Slide4Politics() {
  const [tab, setTab] = useState('PM');
  const [userState, setUserState] = useState('Gujarat');
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({});
  const [stars, setStars] = useState({});
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Citizen: Auto-detected MLAs by Pincode!', 'Mumbai Voter: Switch State to see local MLAs!']);

  useEffect(() => {
    const ph = localStorage.getItem('govind_phone');
    if (ph) supabase.from('user_profiles').select('pincode').eq('phone', ph).maybeSingle().then(({ data }) => data?.pincode && setUserState(pinToState(data.pincode)));
  }, []);

  const base = tab === 'MLA' ? LISTS.MLA.filter((c) => q.trim() || c.st === userState) : LISTS[tab];
  const list = base.filter((c) => !q.trim() || (c.name + ' ' + c.sub + ' ' + c.st).toLowerCase().includes(q.toLowerCase()));
  const getV = (c) => votes[c.id] ?? c.v;
  const top4 = list.slice(0, 4);
  const total = top4.reduce((s, x) => s + getV(x), 0) || 1;
  const vote = (c) => (isLocked(c.st) ? alert(`🔒 ECI 7-Day Lock in ${c.st}!`) : setVotes((v) => ({ ...v, [c.id]: getV(c) + 1 })));

  if (full) {
    return (
      <section style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#090D16', color: '#fff', zIndex: 120, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#7F1D1D', padding: 11, borderBottom: '2px solid #FACC15' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b style={{ color: '#FACC15' }}>📺 GOVIND ELECTION DRAMA</b><button onClick={() => setFull(false)} style={{ padding: '3px 9px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Close</button></p>
          <div style={{ background: '#000', border: '1.5px solid #EF4444', borderRadius: 10, height: 150, marginTop: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 10 }}>● LIVE SHOW</span><b style={{ color: '#FACC15', marginTop: 5 }}>GOVIND ELECTION DRAMA</b></div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', fontSize: 11.5 }}>{chat.map((m, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '6px 9px', borderRadius: 8, marginTop: 5 }}>{m}</div>)}</div>
        <div style={{ padding: 9, background: '#111827', display: 'flex', gap: 5 }}><input placeholder="Live comment..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none' }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '8px 13px', background: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send</button></div>
      </section>
    );
  }

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 10, marginBottom: 8 }}>
        <div style={{ background: '#FEF9C3', padding: '4px 6px', borderRadius: 6, marginBottom: 6, fontSize: 9.5, color: '#713F12', textAlign: 'center', fontWeight: 'bold' }}>🛡️ Auto ECI 7-Day Lock • Pincode State: {userState}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 6 }}>
          {[['PM', '🇮🇳 India PM'], ['CM', '🏛️ All 31 CMs'], ['MLA', `🌾 ${userState} MLA`]].map(([k, lb]) => <span key={k} onClick={() => { setTab(k); setQ(''); }} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#F1F5F9', color: tab === k ? '#FACC15' : '#111' }}>{lb}</span>)}
        </div>
        <input placeholder={tab === 'MLA' ? `Showing ${userState} MLAs (Search Maharashtra, UP, Rajasthan...)` : '🔍 Search Any State or CM Name...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, top4.length)}, 1fr)`, gap: 5, height: 100, alignItems: 'end', background: '#F8FAFC', padding: 7, borderRadius: 9, marginBottom: 7 }}>
          {top4.map((c) => { const pct = Math.round((getV(c) / total) * 100); return <div key={c.id} onClick={() => vote(c)} style={{ textAlign: 'center' }}><small style={{ fontWeight: 'bold', fontSize: 9.5 }}>{pct}%</small><div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '58%' }} /><b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b></div>; })}
        </div>
        <div style={{ maxHeight: 270, overflowY: 'auto' }}>
          {list.map((c) => (
            <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><b>{c.name}</b> <small style={{ color: '#16A34A', fontWeight: 'bold' }}>({c.sub})</small><br /><small style={{ color: '#475569', fontSize: 10 }}>🎓 {c.edu}</small></div>
              <div style={{ textAlign: 'right' }}>
                <div>{[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars((s) => ({ ...s, [c.id]: n }))} style={{ fontSize: 13 }}>{n <= (stars[c.id] || 4) ? '⭐' : '☆'}</span>)}</div>
                <button onClick={() => vote(c)} style={{ padding: '3px 8px', background: isLocked(c.st) ? '#94A3B8' : '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>{isLocked(c.st) ? '🔒 7d Lock' : `Vote (${getV(c)})`}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <button onClick={() => setFull(true)} style={{ width: '100%', padding: 11, background: '#0F172A', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 12, fontWeight: 'bold', fontSize: 12 }}>📺 Open &quot;Govind Election Drama&quot; &amp; Live Chat ↑</button>
    </section>
  );
}
