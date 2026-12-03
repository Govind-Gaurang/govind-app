'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { INDIA_LEADERS } from './IndiaLeadersData';

export default function PollSlide() {
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({});
  const [moved, setMoved] = useState(false);

  useEffect(() => { load(); }, []);
  async function load() {
    const { data } = await supabase.from('public_polls').select('*');
    if (data) {
      const map = {};
      data.forEach((d) => { map[d.region] = d; });
      setVotes(map);
    }
  }

  async function rateLeader(ld, stars) {
    if (moved) return;
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile to Rate:');
    if (!ph || ph.length < 10) return;
    const { error } = await supabase.from('poll_votes').insert([{ region: 'RATE_' + ld.id, user_phone: ph }]);
    if (error && error.code === '23505') return alert('⚠️ Already rated ' + ld.leader + '!');
    const cur = votes[ld.region] || {};
    await supabase.from('public_polls').upsert({ region: ld.region, current_leader: ld.leader, education: ld.edu, rating_sum: Number(cur.rating_sum || 0) + stars, rating_count: Number(cur.rating_count || 0) + 1 }, { onConflict: 'region' });
    alert(`⭐ Rated ${stars}★ to ${ld.leader}!`);
    load();
  }

  async function castVote(ld, optKey) {
    if (moved) return;
    const now = Date.now();
    if (now >= new Date(ld.lf).getTime() && now <= new Date(ld.lt).getTime()) return alert('🔒 ECI Silence Period Active!');
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile (1 Mobile = 1 Vote):');
    if (!ph || ph.length < 10) return;
    const { error } = await supabase.from('poll_votes').insert([{ region: ld.region, user_phone: ph }]);
    if (error && error.code === '23505') return alert('⚠️ Already voted in ' + ld.region + '!');
    const cur = votes[ld.region] || {};
    const col = 'votes_' + optKey;
    await supabase.from('public_polls').upsert({ region: ld.region, current_leader: ld.leader, opt_a: ld.a, opt_b: ld.b, opt_c: ld.c, [col]: Number(cur[col] || 0) + 1 }, { onConflict: 'region' });
    alert('✅ Vote Recorded!');
    load();
  }

  const list = INDIA_LEADERS.filter((l) => !q || (l.region + ' ' + l.leader + ' ' + l.edu).toLowerCase().includes(q.toLowerCase()));

  return (
    <section onTouchStart={() => setMoved(false)} onTouchMove={() => setMoved(true)} style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 8, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>🇮🇳 ALL-INDIA 28 STATES &amp; PM REPORT CARD</b>
        <span style={{ fontSize: 10, color: '#CBD5E1' }}>Education • 5★ Work Rating • Live Graph Poll</span>
      </div>
      <input placeholder="🔍 Search State or CM/PM (Gujarat, UP, Modi, Yogi...)" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 10, fontSize: 12, boxSizing: 'border-box' }} />
      {list.map((ld) => {
        const d = votes[ld.region] || {};
        const va = Number(d.votes_a || 0), vb = Number(d.votes_b || 0), vc = Number(d.votes_c || 0);
        const tot = va + vb + vc;
        const maxV = Math.max(va, vb, vc);
        const pct = (v) => (tot ? Math.round((v * 100) / tot) : 0);
        const avg = d.rating_count ? (Number(d.rating_sum) / Number(d.rating_count)).toFixed(1) : 'New';
        return (
          <div key={ld.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 14, padding: 11, marginBottom: 10, fontSize: 12 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#FACC15)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 15, border: '2px solid #111', flexShrink: 0 }}>{ld.leader.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 10, fontWeight: 'bold', color: '#1E3A8A' }}>{ld.region}</span>
                <b style={{ fontSize: 14, display: 'block', color: '#111' }}>{ld.leader}</b>
                <small style={{ color: '#475569', fontSize: 10.5 }}>🎓 {ld.edu}</small>
              </div>
              <span style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: '3px 7px', borderRadius: 7, fontSize: 11, fontWeight: 'bold' }}>⭐ {avg}</span>
            </div>
            <div style={{ background: '#F8FAFC', padding: '4px 8px', borderRadius: 8, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <small style={{ fontWeight: 'bold' }}>Rate Work:</small>
              <span>{[1, 2, 3, 4, 5].map((st) => <span key={st} onClick={() => rateLeader(ld, st)} style={{ fontSize: 15, marginLeft: 4 }}>⭐</span>)}</span>
            </div>
            {[['a', ld.a, va], ['b', ld.b, vb], ['c', ld.c, vc]].map(([k, lbl, v]) => {
              const p = pct(v);
              const win = v > 0 && v === maxV;
              return (
                <div key={k} onClick={() => castVote(ld, k)} style={{ position: 'relative', overflow: 'hidden', background: '#F1F5F9', border: win ? '1.5px solid #16A34A' : '1px solid #CBD5E1', borderRadius: 8, padding: '7px 9px', marginTop: 5 }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p}%`, background: win ? 'rgba(22,163,74,0.22)' : 'rgba(30,58,138,0.14)', transition: 'width 0.4s' }} />
                  <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: 11.5 }}>
                    <span>{win ? '📊' : '🔘'} {lbl}</span>
                    <span style={{ color: win ? '#15803D' : '#1E3A8A' }}>{p}% ({v})</span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </section>
  );
}
