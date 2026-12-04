'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';
import InstantQrPay from '../../components/InstantQrPay';

export default function GovindAstroLovePage() {
  const [tab, setTab] = useState('astro');
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [city, setCity] = useState('');
  const [q, setQ] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [paid, setPaid] = useState(false);

  function askAi(e) {
    e.preventDefault();
    if (tab === 'astro') {
      setAiReply(`🔮 Govind AI Kundli (${name}): Birth Date ${dob} (${city}) shows strong Jupiter & Mercury alignment. Career & business growth is highly favorable in the coming 90 days. Vastu Tip: Keep North-East clean & bright for cash flow.`);
    } else if (tab === 'love') {
      setAiReply(`💖 Govind AI Love Guru: Take a deep breath, ${name || 'Friend'}. True relationships need calm communication, not panic. Give 48 hours of peaceful space, avoid angry texts, and speak honestly from the heart. Unlock Live Counselor below for personal guidance.`);
    }
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #DDD6FE', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAF5FF', paddingBottom: 35, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#2E1065,#6D28D9)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 8 }}>
          <div style={{ border: '2px dashed #FACC15', borderRadius: '50%', padding: 3 }}><GovindLogo size={30} /></div>
          <div><b style={{ fontSize: 15, color: '#FACC15' }}>🔮 GOVIND AI JYOTISH &amp; LOVE GURU</b><br /><small style={{ color: '#EDE9FE', fontSize: 9.5 }}>Cosmic AI Kundli • Broken Heart Guide • Court Marriage &amp; Smart Reception</small></div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 10 }}>
          {[['astro', '🔮 AI Kundli/Vastu'], ['love', '💖 AI Love Guru'], ['mrg', '⚖️ Court & Smart Mrg']].map(([k, l]) => (
            <span key={k} onClick={() => { setTab(k); setPaid(false); setAiReply(''); }} style={{ padding: '8px 2px', borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#6D28D9' : '#fff', color: tab === k ? '#FACC15' : '#111', border: '1.5px solid #6D28D9' }}>{l}</span>
          ))}
        </div>

        {tab === 'mrg' ? (
          <div style={{ background: '#fff', border: '1.5px solid #6D28D9', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ color: '#4C1D95', fontSize: 13.5 }}>⚖️ Legal Court Marriage (Vakil) &amp; No-Debt Smart Reception</b>
            <p style={{ margin: '4px 0 8px', fontSize: 11, color: '#475569' }}>Mission: Avoid ₹15L wedding debt! Complete legal Court Marriage (18+/21+), share photos on Govind &amp; host a budget-friendly Grand Reception.</p>
            <input placeholder="Couple Names (Groom 21+ & Bride 18+) *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
            <input placeholder="City & Requirement (Court Marriage Vakil / Smart Reception Hall) *" value={city} onChange={(e) => setCity(e.target.value)} style={inp} />
            {!paid ? <InstantQrPay amount={199} title="Advocate & Smart Marriage Consultation" onPaid={() => setPaid(true)} /> : (
              <a href={'https://wa.me' + encodeURIComponent(`⚖️ GOVIND SMART MARRIAGE & VAKIL (PAID ₹199):\nCouple: ${name}\nCity/Need: ${city}`)} target="_blank" style={{ display: 'block', padding: 11, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>💬 Chat with Marriage Advocate Now →</a>
            )}
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #6D28D9', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ color: '#4C1D95', fontSize: 13 }}>{tab === 'astro' ? '🤖 Free Instant AI Kundli, Matchmaking & Vastu' : '💔 Anonymous AI Love Guru & Heartbreak Healer'}</b>
            <form onSubmit={askAi} style={{ marginTop: 7 }}>
              <input placeholder={tab === 'astro' ? 'Your Full Name *' : 'Your Nickname (100% Private) *'} value={name} onChange={(e) => setName(e.target.value)} required style={inp} />
              {tab === 'astro' ? <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required style={inp} /><input placeholder="Birth City / Direction *" value={city} onChange={(e) => setCity(e.target.value)} required style={inp} /></p> : null}
              <textarea rows={2} placeholder={tab === 'astro' ? 'Ask about Career, Business, Marriage or Shop Vastu...' : 'Share your relationship or heartbreak problem freely...'} value={q} onChange={(e) => setQ(e.target.value)} required style={inp} />
              <button type="submit" style={{ width: '100%', padding: 10, background: '#6D28D9', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✨ Get Free Instant AI Guidance →</button>
            </form>
            {aiReply ? <p style={{ background: '#F3E8FF', border: '1px solid #C084FC', padding: 9, borderRadius: 8, marginTop: 8, color: '#3B0764' }}>{aiReply}</p> : null}
            <hr style={{ margin: '10px 0', border: '0.5px solid #E9D5FF' }} />
            {!paid ? <InstantQrPay amount={99} title={tab === 'astro' ? 'Live Panditji / Astrologer Call' : 'Live Relationship Counselor Chat'} onPaid={() => setPaid(true)} /> : (
              <a href={'https://wa.me' + encodeURIComponent(`🔮 GOVIND LIVE CONSULTATION (PAID ₹99):\nMode: ${tab}\nName: ${name}\nQuery: ${q}`)} target="_blank" style={{ display: 'block', padding: 11, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>💬 Live Expert Chat Unlocked — Start Now →</a>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
