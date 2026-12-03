'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

export default function PollChatModal({ open, onClose }) {
  const [chat, setChat] = useState([]);
  const [ads, setAds] = useState([]);
  const [msg, setMsg] = useState('');
  const [adOpen, setAdOpen] = useState(false);
  const [ad, setAd] = useState({ title: '', url: '', utr: '' });
  const endRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [open]);

  useEffect(() => { if (open && endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' }); }, [chat, open]);

  async function load() {
    const { data: c } = await supabase.from('support_chats').select('*').eq('user_phone', 'POLL_CHAT').order('created_at', { ascending: false }).limit(50);
    if (c && c.length) setChat(c.reverse());
    const { data: r } = await supabase.from('ad_reels').select('*').eq('status', 'approved').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(3);
    if (r) setAds(r);
  }

  async function send(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    const ph = localStorage.getItem('govind_phone') || 'Citizen';
    const txt = msg.trim();
    setMsg('');
    setChat((prev) => [...prev, { id: Date.now(), sender: ph.slice(-4), message: txt }]);
    await supabase.from('support_chats').insert([{ user_phone: 'POLL_CHAT', sender: ph.slice(-4), message: txt }]);
    load();
  }

  async function bookAd(e) {
    e.preventDefault();
    const exp = new Date(Date.now() + 7 * 86400000).toISOString();
    await supabase.from('ad_reels').insert([{ title: '🗳️ ' + ad.title, reel_url: ad.url, utr_no: ad.utr, expires_at: exp, status: 'pending' }]);
    setAd({ title: '', url: '', utr: '' });
    setAdOpen(false);
    alert('✅ Political Reel Ad Submitted (₹9,999)! Admin will pin it live.');
  }

  if (!open) return null;
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0F172A', color: '#fff', zIndex: 150, display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto' }}>
      <div style={{ background: '#1E3A8A', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #FACC15' }}>
        <b style={{ color: '#FACC15', fontSize: 13 }}>💬 LIVE INDIA POLITICAL CHAT &amp; REELS</b>
        <span onClick={onClose} style={{ background: '#DC2626', color: '#fff', padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>✕ Close</span>
      </div>
      <div style={{ background: '#1E293B', padding: 8, borderBottom: '1px solid #334155', fontSize: 11 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
          <b style={{ color: '#FACC15' }}>🎬 Featured Political Reels (Pinned):</b>
          <span onClick={() => setAdOpen(!adOpen)} style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 6, fontWeight: 'bold' }}>➕ Post Reel (₹9,999)</span>
        </p>
        {ads.map((a) => <a key={a.id} href={a.reel_url} target="_blank" style={{ display: 'block', background: '#0F172A', color: '#38BDF8', padding: '5px 8px', borderRadius: 6, marginTop: 5, textDecoration: 'none', fontWeight: 'bold' }}>▶️ {a.title} — Watch Reel →</a>)}
        {adOpen ? (
          <form onSubmit={bookAd} style={{ background: '#fff', color: '#111', padding: 9, borderRadius: 8, marginTop: 6 }}>
            <input placeholder="Candidate / Party Campaign Title *" value={ad.title} onChange={(e) => setAd({ ...ad, title: e.target.value })} required style={inp} />
            <input placeholder="Instagram / YouTube Reel Link *" value={ad.url} onChange={(e) => setAd({ ...ad, url: e.target.value })} required style={inp} />
            <a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=9999&cu=INR&tn=Political%20Reel%209999" style={{ display: 'block', padding: 7, background: '#002970', color: '#fff', borderRadius: 6, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>📲 Pay ₹9,999 via Paytm →</a>
            <input placeholder="12-Digit Paytm UTR No *" value={ad.utr} onChange={(e) => setAd({ ...ad, utr: e.target.value })} required style={inp} />
            <button type="submit" style={{ width: '100%', padding: 8, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 'bold' }}>Submit Political Reel</button>
          </form>
        ) : null}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 6 }}>
        {chat.map((c) => <div key={c.id} style={{ background: '#1E293B', borderLeft: '3px solid #FACC15', padding: '6px 9px', borderRadius: 8, fontSize: 12 }}><b style={{ color: '#FACC15', fontSize: 10 }}>Citizen-{c.sender}:</b> {c.message}</div>)}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} style={{ display: 'flex', gap: 6, padding: 9, background: '#111', borderTop: '1px solid #334155' }}>
        <input placeholder="Write live opinion..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 9, borderRadius: 9, border: 'none', fontSize: 12 }} />
        <button type="submit" style={{ padding: '9px 14px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>Send ↑</button>
      </form>
    </div>
  );
}
