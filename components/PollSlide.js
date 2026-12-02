'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function PollSlide() {
  const [polls, setPolls] = useState([]);
  const [sel, setSel] = useState('Gujarat CM');
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, []);
  async function load() {
    const { data } = await supabase.from('public_polls').select('*').order('region');
    if (data) setPolls(data);
    const { data: c } = await supabase.from('support_chats').select('*').eq('user_phone', 'POLL_CHAT').order('created_at', { ascending: false }).limit(20);
    if (c) setChat(c.reverse());
  }

  const cur = polls.find((p) => p.region === sel) || polls[0];
  const now = Date.now();
  const isLocked = cur && (cur.force_lock || (cur.lock_from && cur.lock_till && now >= new Date(cur.lock_from).getTime() && now <= new Date(cur.lock_till).getTime()));

  async function castVote(optKey) {
    if (!cur || isLocked) return;
    const ph = localStorage.getItem('govind_phone') || prompt('Enter 10-Digit Mobile (1 Mobile = 1 Vote):');
    if (!ph || ph.length < 10) return;
    const { error } = await supabase.from('poll_votes').insert([{ region: cur.region, user_phone: ph }]);
    if (error) return alert('⚠️ Already voted in ' + cur.region + '!');
    const col = 'votes_' + optKey;
    await supabase.from('public_polls').update({ [col]: Number(cur[col] || 0) + 1 }).eq('id', cur.id);
    alert('✅ Opinion Vote Recorded!');
    load();
  }

  async function sendChat(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    const ph = localStorage.getItem('govind_phone') || 'User';
    await supabase.from('support_chats').insert([{ user_phone: 'POLL_CHAT', sender: ph.slice(-4), message: `[${sel}] ${msg.trim()}` }]);
    setMsg('');
    load();
  }

  const tot = cur ? Number(cur.votes_a || 0) + Number(cur.votes_b || 0) + Number(cur.votes_c || 0) : 0;
  const pct = (v) => (tot ? Math.round((Number(v || 0) * 100) / tot) : 0);

  return (
    <section style={{ padding: 12 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 13, borderRadius: 16, marginBottom: 10, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>🗳️ INDIA CM &amp; PM PUBLIC OPINION POLL</b>
        <span style={{ fontSize: 10.5, color: '#CBD5E1' }}>Auto ECI 48-Hr Silence Lock Active • 1 Mobile = 1 Vote</span>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
        {polls.map((p) => (
          <span key={p.id} onClick={() => setSel(p.region)} style={{ padding: '6px 10px', borderRadius: 18, fontSize: 11, fontWeight: 'bold', whiteSpace: 'nowrap', background: sel === p.region ? '#1E3A8A' : '#fff', color: sel === p.region ? '#FACC15' : '#111', border: '1px solid #CBD5E1' }}>{p.region}</span>
        ))}
      </div>

      {cur ? (
        <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 14, padding: 11, marginBottom: 10, fontSize: 12 }}>
          <p style={{ margin: '0 0 4px' }}><b>Current Leader:</b> <span style={{ color: '#16A34A', fontWeight: 'bold' }}>{cur.current_leader}</span></p>
          <small style={{ color: '#64748B', display: 'block', marginBottom: 6 }}>🛡️ Auto ECI Lock: {new Date(cur.lock_from).toLocaleDateString()} – {new Date(cur.lock_till).toLocaleDateString()}</small>
          {isLocked ? (
            <div style={{ background: '#FEE2E2', border: '1px solid #DC2626', color: '#991B1B', padding: 10, borderRadius: 9, textAlign: 'center', fontWeight: 'bold' }}>
              🔒 ELECTION SILENCE PERIOD ACTIVE (ECI Rules)
            </div>
          ) : (
            <div>
              <b>Next {cur.region} Sentiment ({tot} Votes):</b>
              {[['a', cur.opt_a, cur.votes_a], ['b', cur.opt_b, cur.votes_b], ['c', cur.opt_c, cur.votes_c]].map(([k, lbl, v]) => (
                <div key={k} onClick={() => castVote(k)} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 8, padding: 8, marginTop: 5, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                  <span>🔘 {lbl}</span>
                  <span style={{ color: '#1E3A8A' }}>{pct(v)}% ({v})</span>
                </div>
              ))}
            </div>
          )}
          <small style={{ fontSize: 9.5, color: '#64748B', display: 'block', marginTop: 6 }}>*Public opinion survey only, not an official election forecast.</small>
        </div>
      ) : null}

      <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 14, padding: 10, fontSize: 12 }}>
        <b>💬 Live Public Chat ({sel}):</b>
        <div style={{ maxHeight: 130, overflowY: 'auto', margin: '6px 0', background: '#F8FAFC', padding: 7, borderRadius: 8 }}>
          {chat.map((c) => <p key={c.id} style={{ margin: '0 0 4px', fontSize: 11 }}><b>User-{c.sender}:</b> {c.message}</p>)}
        </div>
        <form onSubmit={sendChat} style={{ display: 'flex', gap: 5 }}>
          <input placeholder="Write your opinion..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 7, borderRadius: 8, border: '1px solid #CBD5E1' }} />
          <button type="submit" style={{ padding: '7px 12px', background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send</button>
        </form>
      </div>
    </section>
  );
}
