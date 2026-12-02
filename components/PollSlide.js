'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { INDIA_LEADERS } from './IndiaLeadersData';

export default function PollSlide() {
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({});
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState('');
  const [fullChat, setFullChat] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { if (fullChat && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' }); }, [chat, fullChat]);

  async function load() {
    const { data } = await supabase.from('public_polls').select('*');
    if (data) {
      const map = {};
      data.forEach((d) => { map[d.region] = d; });
      setVotes(map);
    }
    const { data: c } = await supabase.from('support_chats').select('*').eq('user_phone', 'POLL_CHAT').order('created_at', { ascending: false }).limit(50);
    if (c) setChat(c.reverse());
  }

  async function rateLeader(ld, stars) {
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile to Rate & Vote:');
    if (!ph || ph.length < 10) return;
    const key = 'RATE_' + ld.id;
    const { error } = await supabase.from('poll_votes').insert([{ region: key, user_phone: ph }]);
    if (error) return alert('⚠️ You have already rated ' + ld.leader + '!');
    const cur = votes[ld.region] || {};
    await supabase.from('public_polls').upsert({ region: ld.region, current_leader: ld.leader, education: ld.edu, rating_sum: Number(cur.rating_sum || 0) + stars, rating_count: Number(cur.rating_count || 0) + 1 }, { onConflict: 'region' });
    alert(`⭐ Thank you! You gave ${stars}★ to ${ld.leader}`);
    load();
  }

  async function castVote(ld, optKey) {
    const now = Date.now();
    if (now >= new Date(ld.lf).getTime() && now <= new Date(ld.lt).getTime()) return alert('🔒 ECI Election Silence Period Active!');
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile (1 Mobile = 1 Vote):');
    if (!ph || ph.length < 10) return;
    const { error } = await supabase.from('poll_votes').insert([{ region: ld.region, user_phone: ph }]);
    if (error) return alert('⚠️ Already voted in ' + ld.region + '!');
    const cur = votes[ld.region] || {};
    const col = 'votes_' + optKey;
    await supabase.from('public_polls').upsert({ region: ld.region, current_leader: ld.leader, opt_a: ld.a, opt_b: ld.b, opt_c: ld.c, [col]: Number(cur[col] || 0) + 1 }, { onConflict: 'region' });
    alert('✅ Vote Recorded!');
    load();
  }

  async function sendChat(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    const ph = localStorage.getItem('govind_phone') || 'Citizen';
    await supabase.from('support_chats').insert([{ user_phone: 'POLL_CHAT', sender: ph.slice(-4), message: msg.trim() }]);
    setMsg('');
    load();
  }

  const list = INDIA_LEADERS.filter((l) => !q || (l.region + ' ' + l.leader + ' ' + l.edu).toLowerCase().includes(q.toLowerCase()));

  if (fullChat) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: '#0F172A', color: '#fff', zIndex: 140, display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto' }}>
        <div style={{ background: '#1E3A8A', padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #FACC15' }}>
          <b style={{ color: '#FACC15', fontSize: 14 }}>💬 ALL-INDIA LIVE PUBLIC CHAT ({chat.length})</b>
          <span onClick={() => setFullChat(false)} style={{ background: '#DC2626', color: '#fff', padding: '4px 10px', borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>✕ Close</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 7 }}>
          {chat.map((c) => (
            <div key={c.id} style={{ background: '#1E293B', borderLeft: '3px solid #FACC15', padding: '7px 10px', borderRadius: 8, fontSize: 12 }}>
              <b style={{ color: '#FACC15', fontSize: 10 }}>Citizen-{c.sender}</b><br />
              <span>{c.message}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={sendChat} style={{ display: 'flex', gap: 6, padding: 10, background: '#111', borderTop: '1px solid #334155' }}>
          <input placeholder="Type message (goes live bottom-to-top)..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 10, borderRadius: 10, border: 'none', fontSize: 13 }} />
          <button type="submit" style={{ padding: '10px 16px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 10, fontWeight: 'bold' }}>Send ↑</button>
        </form>
      </div>
    );
  }

  return (
    <section style={{ padding: 12, paddingBottom: 75 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 8, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>🇮🇳 ALL-INDIA 28 STATES &amp; PM REPORT CARD</b>
        <span style={{ fontSize: 10, color: '#CBD5E1' }}>Education Qualification • 5★ Work Rating • Live Vote Poll</span>
      </div>

      <input placeholder="🔍 Search State or CM/PM (Gujarat, UP, Modi, Yogi, Bihar...)" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 8, fontSize: 12, boxSizing: 'border-box' }} />

      <div onClick={() => setFullChat(true)} style={{ background: '#111', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 12, padding: 10, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
        <b>💬 Tap to Open Full-Screen Live India Chat ({chat.length})</b>
        <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 8, fontSize: 10 }}>LIVE ↑</span>
      </div>

      {list.map((ld) => {
        const d = votes[ld.region] || {};
        const tot = Number(d.votes_a || 0) + Number(d.votes_b || 0) + Number(d.votes_c || 0);
        const pct = (v) => (tot ? Math.round((Number(v || 0) * 100) / tot) : 0);
        const avgStar = d.rating_count ? (Number(d.rating_sum) / Number(d.rating_count)).toFixed(1) : 'New';

        return (
          <div key={ld.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 14, padding: 11, marginBottom: 10, fontSize: 12 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#FACC15)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 16, border: '2px solid #111', flexShrink: 0 }}>
                {ld.leader.split(' ').map((w) => w[0]).join('').slice(0, 2)}
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 10, fontWeight: 'bold', color: '#1E3A8A' }}>{ld.region}</span>
                <b style={{ fontSize: 14, display: 'block', color: '#111' }}>{ld.leader}</b>
                <small style={{ color: '#475569', fontSize: 10.5 }}>🎓 {ld.edu}</small>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: '2px 6px', borderRadius: 6, fontSize: 11, fontWeight: 'bold' }}>⭐ {avgStar}</span>
                <small style={{ display: 'block', fontSize: 9, color: '#64748B' }}>({d.rating_count || 0})</small>
              </div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '5px 8px', borderRadius: 8, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <small style={{ fontWeight: 'bold', color: '#334155' }}>Rate Work:</small>
              <span>{[1, 2, 3, 4, 5].map((st) => <span key={st} onClick={() => rateLeader(ld, st)} style={{ fontSize: 15, marginLeft: 4, cursor: 'pointer' }}>⭐</span>)}</span>
            </div>

            {[['a', ld.a, d.votes_a], ['b', ld.b, d.votes_b], ['c', ld.c, d.votes_c]].map(([k, lbl, v]) => (
              <div key={k} onClick={() => castVote(ld, k)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 8, padding: '6px 9px', marginTop: 4, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: 11.5 }}>
                <span>🔘 {lbl}</span>
                <span style={{ color: '#1E3A8A' }}>{pct(v)}% ({v || 0})</span>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
