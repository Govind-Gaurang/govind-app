'use client';
import { useState } from 'react';
import { CRICKET_POLLS, SCORE_TABS } from './CricketData';

export default function Slide7Cricket() {
  const [cat, setCat] = useState('Indian ODI Captain');
  const [period, setPeriod] = useState('y');
  const [extra, setExtra] = useState({});
  const [scoreOpen, setScoreOpen] = useState(false);
  const [sTab, setSTab] = useState('T20I');

  const raw = CRICKET_POLLS[cat];
  const getCount = (item) => item[period] + (extra[`${period}_${item.id}`] || 0);
  const winner = [...raw].sort((a, b) => getCount(b) - getCount(a))[0];
  const top4 = raw.slice(0, 4);
  const topTotal = top4.reduce((s, x) => s + getCount(x), 0) || 1;

  if (scoreOpen) {
    return (
      <section style={{ padding: 11, fontSize: 12 }}>
        <div style={{ background: '#0F172A', color: '#fff', borderRadius: 14, padding: 11, border: '1.5px solid #FACC15' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}>
            <b style={{ color: '#FACC15', fontSize: 13.5 }}>🏏 GOVIND LIVE CRICKET SCOREBOARD</b>
            <button onClick={() => setScoreOpen(false)} style={{ padding: '4px 9px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>← Back to Show</button>
          </p>
          <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 9 }}>
            {Object.keys(SCORE_TABS).map((t) => <span key={t} onClick={() => setSTab(t)} style={{ padding: '6px 9px', borderRadius: 8, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 10.5, background: sTab === t ? '#16A34A' : '#1E293B', color: '#fff' }}>{t}</span>)}
          </div>
          <div style={{ background: '#1E293B', border: '1px solid #38BDF8', borderRadius: 11, padding: 12 }}>
            <span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 9.5, fontWeight: 'bold' }}>● AUTO-AI LIVE FEED</span>
            <p style={{ fontSize: 13, fontWeight: 'bold', color: '#FEF08A', margin: '8px 0' }}>{SCORE_TABS[sTab]}</p>
            <small style={{ color: '#94A3B8', fontSize: 10 }}>🛡️ BCCI &amp; ICC Compliant Official Score Data • Auto-Updates Every Ball (Zero Manual Work)</small>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: 'linear-gradient(135deg,#064E3B,#1E3A8A)', color: '#fff', borderRadius: 13, padding: 10, marginBottom: 7, border: '1.5px solid #FACC15', textAlign: 'center' }}>
        <span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 9, fontWeight: 'bold' }}>● LIVE SHOW &amp; PODCAST</span>
        <b style={{ fontSize: 14, color: '#FACC15', display: 'block', marginTop: 3 }}>🎙️ GOVIND CRICKET SHOW &amp; PODCAST</b>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 9, marginBottom: 7 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[['m', '📅 This Month'], ['y', '🏆 Year 2026']].map(([k, lb]) => <span key={k} onClick={() => setPeriod(k)} style={{ padding: '4px 8px', borderRadius: 7, fontWeight: 'bold', fontSize: 10, background: period === k ? '#111' : '#F1F5F9', color: period === k ? '#FACC15' : '#111' }}>{lb}</span>)}
          </div>
          <span style={{ background: '#FEF9C3', border: '1px solid #EAB308', color: '#713F12', padding: '3px 7px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>🏆 Winner: {winner.name}</span>
        </div>

        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 7 }}>
          {Object.keys(CRICKET_POLLS).map((k) => <span key={k} onClick={() => setCat(k)} style={{ padding: '5px 8px', borderRadius: 7, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 10, background: cat === k ? '#1E3A8A' : '#F1F5F9', color: cat === k ? '#FACC15' : '#111' }}>{k}</span>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, height: 100, alignItems: 'end', background: '#F8FAFC', padding: 7, borderRadius: 9, marginBottom: 7 }}>
          {top4.map((c) => {
            const pct = Math.round((getCount(c) / topTotal) * 100);
            return (
              <div key={c.id} onClick={() => setExtra((e) => ({ ...e, [`${period}_${c.id}`]: (e[`${period}_${c.id}`] || 0) + 1 }))} style={{ textAlign: 'center' }}>
                <small style={{ fontWeight: 'bold', fontSize: 9.5, color: '#16A34A' }}>{pct}%</small>
                <div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '58%' }} />
                <b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b>
              </div>
            );
          })}
        </div>

        <div style={{ maxHeight: 175, overflowY: 'auto' }}>
          {raw.map((c) => (
            <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '5px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><b>{c.name}</b><br /><small style={{ color: '#475569', fontSize: 9.5 }}>{c.role}</small></div>
              <button onClick={() => setExtra((e) => ({ ...e, [`${period}_${c.id}`]: (e[`${period}_${c.id}`] || 0) + 1 }))} style={{ padding: '4px 8px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>Vote ({getCount(c).toLocaleString()})</button>
            </div>
          ))}
        </div>
      </div>

      <button onClick={() => setScoreOpen(true)} style={{ width: '100%', padding: 10, background: '#0F172A', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 11, fontWeight: 'bold', fontSize: 11.5 }}>🏏 Live International Score (T20I • ODI • Test • IPL • India-A • Women) →</button>
    </section>
  );
}
