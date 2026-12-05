'use client';
import { useState, useEffect } from 'react';
import { CRICKET_POLLS, SCORE_TABS } from './CricketData';

export default function Slide7Cricket() {
  const [cat, setCat] = useState('Indian ODI Captain');
  const [period, setPeriod] = useState('y');
  const [votedMap, setVotedMap] = useState({});
  const [sTab, setSTab] = useState('T20I');
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Fan: Dhoni & Virat era is unbeatable!', 'Surat Fan: Live Govind Cricket Show is pure fire!']);

  useEffect(() => {
    try { setVotedMap(JSON.parse(localStorage.getItem('govind_cricket_votes') || '{}')); } catch {}
  }, []);

  const raw = CRICKET_POLLS[cat] || CRICKET_POLLS['Indian ODI Captain'];
  const pollKey = `${period}_${cat}`;
  const chosenId = votedMap[pollKey] || '';
  const getCount = (item) => Number(item[period] || 0) + (chosenId === item.id ? 1 : 0);

  function castVote(id) {
    if (chosenId) return alert('⚠️ You have already cast your 1 official vote in this category!');
    const next = { ...votedMap, [pollKey]: id };
    setVotedMap(next);
    try { localStorage.setItem('govind_cricket_votes', JSON.stringify(next)); } catch {}
  }

  const winner = [...raw].sort((a, b) => getCount(b) - getCount(a))[0];
  const top4 = raw.slice(0, 4);
  const topTotal = top4.reduce((s, x) => s + getCount(x), 0) || 1;

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: '#090D16', color: '#fff', borderRadius: 13, overflow: 'hidden', border: '1.5px solid #FACC15', marginBottom: 7 }}>
        <div style={{ background: 'linear-gradient(135deg,#7F1D1D,#1E3A8A)', padding: 10, textAlign: 'center' }}>
          <span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 9, fontWeight: 'bold' }}>● YOUTUBE LIVE STREAM</span>
          <b style={{ fontSize: 13.5, color: '#FACC15', display: 'block', marginTop: 3 }}>🎙️ GOVIND CRICKET SHOW &amp; PODCAST</b>
        </div>
        <div style={{ padding: 8, background: '#111827' }}>
          <div style={{ maxHeight: 56, overflowY: 'auto', fontSize: 10.5, marginBottom: 5 }}>{chat.map((c, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.08)', padding: '3px 7px', borderRadius: 5, marginBottom: 2 }}>{c}</div>)}</div>
          <div style={{ display: 'flex', gap: 4 }}><input placeholder="Live YouTube comment..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 6, borderRadius: 6, border: 'none', fontSize: 11 }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Fan: ' + msg]); setMsg(''); } }} style={{ padding: '6px 10px', background: '#FACC15', border: 'none', borderRadius: 6, fontWeight: 'bold', fontSize: 11 }}>Send</button></div>
        </div>
      </div>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 9, marginBottom: 7, border: '1.5px solid #16A34A' }}>
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 6 }}>
          {Object.keys(SCORE_TABS).map((t) => <span key={t} onClick={() => setSTab(t)} style={{ padding: '4px 7px', borderRadius: 6, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 9.5, background: sTab === t ? '#16A34A' : '#1E293B', color: '#fff' }}>{t}</span>)}
        </div>
        <p style={{ margin: 0, fontSize: 11, color: '#FEF08A', fontWeight: 'bold' }}>🏏 {SCORE_TABS[sTab]}</p>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[['m', '📅 Month'], ['y', '🏆 2026']].map(([k, lb]) => <span key={k} onClick={() => setPeriod(k)} style={{ padding: '4px 7px', borderRadius: 6, fontWeight: 'bold', fontSize: 9.5, background: period === k ? '#111' : '#F1F5F9', color: period === k ? '#FACC15' : '#111' }}>{lb}</span>)}
          </div>
          <span style={{ background: '#FEF9C3', border: '1px solid #EAB308', color: '#713F12', padding: '3px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>🏆 Winner: {winner.name}</span>
        </div>

        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 6 }}>
          {Object.keys(CRICKET_POLLS).map((k) => <span key={k} onClick={() => setCat(k)} style={{ padding: '4px 7px', borderRadius: 6, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 9.5, background: cat === k ? '#1E3A8A' : '#F1F5F9', color: cat === k ? '#FACC15' : '#111' }}>{k}</span>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, height: 85, alignItems: 'end', background: '#F8FAFC', padding: 6, borderRadius: 8, marginBottom: 6 }}>
          {top4.map((c) => {
            const pct = Math.round((getCount(c) / topTotal) * 100);
            return (
              <div key={c.id} onClick={() => castVote(c.id)} style={{ textAlign: 'center', cursor: chosenId ? 'default' : 'pointer' }}>
                <small style={{ fontWeight: 'bold', fontSize: 9, color: '#16A34A' }}>{pct}%</small>
                <div style={{ height: Math.max(12, pct * 1.1), background: chosenId === c.id ? '#16A34A' : '#1E3A8A', borderRadius: '4px 4px 0 0', margin: '2px auto', width: '55%' }} />
                <b style={{ fontSize: 8.5 }}>{c.name.split(' ')[0]}</b>
              </div>
            );
          })}
        </div>

        <div style={{ maxHeight: 130, overflowY: 'auto' }}>
          {raw.map((c) => {
            const isMine = chosenId === c.id;
            return (
              <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '5px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><b>{c.name}</b><br /><small style={{ color: '#475569', fontSize: 9 }}>{c.role}</small></div>
                <button type="button" onClick={() => castVote(c.id)} style={{ padding: '4px 8px', background: isMine ? '#1E3A8A' : chosenId ? '#94A3B8' : '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>{isMine ? `✅ Voted (${getCount(c).toLocaleString()})` : chosenId ? `Locked (${getCount(c).toLocaleString()})` : `Vote (${getCount(c).toLocaleString()})`}</button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
