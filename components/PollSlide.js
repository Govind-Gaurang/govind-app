'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const DEFAULT_POLLS = [
  { id: '1', region: '🇮🇳 India PM', current_leader: 'Narendra Modi (PM)', opt_a: 'NDA Alliance', opt_b: 'INDIA Bloc', opt_c: 'Other', votes_a: 0, votes_b: 0, votes_c: 0, lock_from: '2029-04-01T00:00:00Z', lock_till: '2029-06-05T23:59:59Z' },
  { id: '2', region: '🦁 Gujarat CM', current_leader: 'Bhupendra Patel (CM)', opt_a: 'BJP', opt_b: 'INC', opt_c: 'AAP / Other', votes_a: 0, votes_b: 0, votes_c: 0, lock_from: '2027-11-15T00:00:00Z', lock_till: '2027-12-15T23:59:59Z' },
  { id: '3', region: '🕌 Uttar Pradesh CM', current_leader: 'Yogi Adityanath (CM)', opt_a: 'BJP Alliance', opt_b: 'SP / INDIA', opt_c: 'BSP / Other', votes_a: 0, votes_b: 0, votes_c: 0, lock_from: '2027-02-01T00:00:00Z', lock_till: '2027-03-15T23:59:59Z' },
  { id: '4', region: '🌾 Punjab CM', current_leader: 'Bhagwant Mann (CM)', opt_a: 'AAP', opt_b: 'INC', opt_c: 'SAD / BJP', votes_a: 0, votes_b: 0, votes_c: 0, lock_from: '2027-02-01T00:00:00Z', lock_till: '2027-03-15T23:59:59Z' }
];

export default function PollSlide() {
  const [polls, setPolls] = useState(DEFAULT_POLLS);
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  async function load() {
    const { data } = await supabase.from('public_polls').select('*').order('region');
    if (data && data.length) setPolls(data);
    const { data: c } = await supabase.from('support_chats').select('*').eq('user_phone', 'POLL_CHAT').order('created_at', { ascending: false }).limit(30);
    if (c) setChat(c.reverse());
  }

  async function castVote(p, optKey) {
    const now = Date.now();
    if (p.force_lock || (p.lock_from && p.lock_till && now >= new Date(p.lock_from).getTime() && now <= new Date(p.lock_till).getTime())) {
      return alert('🔒 Election Silence Period Active (ECI Rules)');
    }
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile (1 Mobile = 1 Vote):');
    if (!ph || ph.length < 10) return;
    const { error } = await supabase.from('poll_votes').insert([{ region: p.region, user_phone: ph }]);
    if (error) return alert('⚠️ You already voted in ' + p.region + '!');
    const col = 'votes_' + optKey;
    await supabase.from('public_polls').update({ [col]: Number(p[col] || 0) + 1 }).eq('id', p.id);
    alert('✅ Vote Recorded!');
    load();
  }

  async function sendChat(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    const ph = localStorage.getItem('govind_phone') || 'Citizen';
    await supabase.from('support_chats').insert([{ user_phone: 'POLL_CHAT', sender: ph.slice(-4), message: msg.trim() }]);
    setMsg('');
    setChatOpen(true);
    load();
  }

  return (
    <section style={{ padding: 12, paddingBottom: 70 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 16, marginBottom: 10, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>🗳️ INDIA STATE &amp; PM LIVE VOTE POLL</b>
        <span style={{ fontSize: 10, color: '#CBD5E1' }}>Tap to Vote • Auto ECI 48-Hr Silence Lock Active</span>
      </div>

      {polls.map((p) => {
        const tot = Number(p.votes_a || 0) + Number(p.votes_b || 0) + Number(p.votes_c || 0);
        const pct = (v) => (tot ? Math.round((Number(v || 0) * 100) / tot) : 0);
        return (
          <div key={p.id} style={{ background: '#fff', border: '1.5px solid #CBD5E1', borderRadius: 14, padding: 11, marginBottom: 10, fontSize: 12 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 4px' }}>
              <b style={{ fontSize: 14, color: '#1E3A8A' }}>{p.region}</b>
              <span style={{ fontSize: 10, color: '#16A34A', fontWeight: 'bold' }}>Now: {p.current_leader}</span>
            </p>
            {[['a', p.opt_a, p.votes_a], ['b', p.opt_b, p.votes_b], ['c', p.opt_c, p.votes_c]].map(([k, lbl, v]) => (
              <div key={k} onClick={() => castVote(p, k)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 8, padding: '7px 9px', marginTop: 5, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                <span>🔘 {lbl}</span>
                <span style={{ color: '#1E3A8A' }}>{pct(v)}% ({v})</span>
              </div>
            ))}
          </div>
        );
      })}

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 14, padding: 10, border: '1.5px solid #FACC15', fontSize: 12 }}>
        <p onClick={() => setChatOpen(!chatOpen)} style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontWeight: 'bold', color: '#FACC15' }}>
          <span>💬 Live Public Chat ({chat.length} messages)</span>
          <span>{chatOpen ? '▼ Hide' : '▲ Open Live Chat'}</span>
        </p>
        {chatOpen ? (
          <div style={{ maxHeight: 160, overflowY: 'auto', margin: '8px 0', background: '#1E293B', padding: 8, borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {chat.length === 0 ? <small style={{ color: '#94A3B8' }}>No messages yet. Start the live chat below!</small> : null}
            {chat.map((c) => <div key={c.id} style={{ background: '#334155', padding: '4px 8px', borderRadius: 6, fontSize: 11 }}><b style={{ color: '#FACC15' }}>User-{c.sender}:</b> {c.message}</div>)}
          </div>
        ) : null}
        <form onSubmit={sendChat} style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <input onFocus={() => setChatOpen(true)} placeholder="Tap to chat live with India..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none', fontSize: 12 }} />
          <button type="submit" style={{ padding: '8px 14px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send</button>
        </form>
      </div>
    </section>
  );
}
