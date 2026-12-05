'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

const SHOWS = [
  '1st: 🎓 Govind Ka Education Drama',
  '2nd: ❤️ Govind Ka Love Drama',
  '3rd: 💔 Govind Ka Breakup Drama',
  '4th: 😂 Govind Ka Comedy Show',
  '5th: 🐾 Govind Ka Animal & NGO Show',
  '6th: 💃 Govind Ka Kitty Party Show',
  '7th: 📈 Govind Ka Share Market Show',
  '8th: 🌾 Govind Ka Farmer & Vepari Show',
  '9th: 🏦 Govind Bank & Job Show',
  '10th: 🎒 Govind Ka Childhood & College Show'
];

export default function Slide8Movies() {
  const todayIdx = (new Date().getDate() - 1) % 10;
  const [moviePaid, setMoviePaid] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const [payType, setPayType] = useState('');
  const [showIdx, setShowIdx] = useState(todayIdx);
  const [formOpen, setFormOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pAddr, setPAddr] = useState('');

  const ph = typeof window !== 'undefined' ? localStorage.getItem('govind_phone') || 'GOVIND-USER' : 'GOVIND-USER';
  const isNovDec = [10, 11].includes(new Date().getMonth());
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' };

  if (landscape && moviePaid) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: '#000', color: '#fff', zIndex: 150, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 14, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#FACC15', fontWeight: 'bold', fontSize: 12 }}>🎬 GOVIND ORIGINALS (100% AD-FREE FULL SCREEN)</span>
          <button onClick={() => setLandscape(false)} style={{ padding: '5px 10px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Exit Full Screen</button>
        </div>
        <div style={{ border: '2px solid #FACC15', borderRadius: 12, padding: 24, textAlign: 'center', position: 'relative' }}>
          <span style={{ fontSize: 36 }}>🎥</span><br />
          <b style={{ fontSize: 16, color: '#FEF08A' }}>MONTHLY BLOCKBUSTER MOVIE PLAYING (HD • NO ADS)</b><br />
          <small style={{ color: '#94A3B8' }}>Protected Stream • Watermark ID: {ph}</small>
        </div>
        <small style={{ textAlign: 'center', color: '#64748B', fontSize: 10 }}>🛡️ Anti-Piracy Active: Screen Recording &amp; Telegram Sharing Strictly Tracked</small>
      </div>
    );
  }

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: '#090D16', color: '#fff', borderRadius: 14, padding: 11, border: '1.5px solid #FACC15', marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <b style={{ color: '#FACC15', fontSize: 13 }}>🎬 1 MONTH – 1 BIG MOVIE (1st to 31st)</b>
          <span style={{ background: '#16A34A', padding: '2px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>NO ADS</span>
        </div>
        <div style={{ background: '#1E293B', borderRadius: 10, padding: 12, textAlign: 'center', marginBottom: 7 }}>
          <b style={{ color: '#FEF08A', fontSize: 13 }}>{moviePaid ? '✅ FULL MOVIE UNLOCKED (AD-FREE)' : '🎞️ FREE TRAILER & SUSPENSE PREVIEW'}</b><br />
          <small style={{ color: '#CBD5E1', fontSize: 10 }}>{moviePaid ? `Anti-Piracy Watermark: ${ph}` : 'Watch Free Trailer • Unlock Full Ad-Free Movie for ₹49'}</small>
        </div>
        {moviePaid ? (
          <button onClick={() => setLandscape(true)} style={{ width: '100%', padding: 9, background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🔄 Rotate &amp; Watch Full-Screen Landscape →</button>
        ) : payType === 'movie' ? (
          <InstantQrPay amount={49} title="Unlock Monthly Ad-Free Movie" onPaid={() => { setMoviePaid(true); setPayType(''); }} />
        ) : (
          <button onClick={() => setPayType('movie')} style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Unlock Full Movie (₹49 • 0 Ads) →</button>
        )}
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #7C3AED', borderRadius: 14, padding: 10 }}>
        <b style={{ fontSize: 13, color: '#5B21B6', display: 'block' }}>🎭 GOVIND KI BHAVAI — LIVE TALENT &amp; DRAMA SHOW</b>
        <small style={{ color: '#475569', fontSize: 10 }}>India&apos;s Got Talent Format • 1–10 Date Auto-Repeat Cycle • ₹10 Live Ticket</small>

        {isNovDec ? <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', padding: '5px 8px', borderRadius: 7, margin: '6px 0', fontSize: 10.5, fontWeight: 'bold', color: '#92400E' }}>🏠 Nov–Dec Winter Special: Govind Ka PG &amp; Hostel Life Live Show!</div> : null}

        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', margin: '7px 0' }}>
          {SHOWS.map((s, i) => <span key={s} onClick={() => setShowIdx(i)} style={{ padding: '5px 8px', borderRadius: 7, whiteSpace: 'nowrap', fontWeight: 'bold', fontSize: 9.5, background: showIdx === i ? '#5B21B6' : '#F1F5F9', color: showIdx === i ? '#FACC15' : '#111' }}>{s}</span>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
          <button onClick={() => { setPayType('ticket'); setFormOpen(false); }} style={{ padding: 8, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>🎟️ Audience Ticket (₹10)</button>
          <button onClick={() => { setFormOpen(!formOpen); setPayType(''); }} style={{ padding: 8, background: '#7C3AED', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>🎤 1–2 Min Audition Form</button>
        </div>

        {payType === 'ticket' ? <InstantQrPay amount={10} title={`Live Ticket: ${SHOWS[showIdx]}`} onPaid={() => alert('🎟️ ₹10 Live Audience Ticket Booked!')} /> : null}

        {formOpen ? (
          <div style={{ background: '#F5F3FF', border: '1px solid #8B5CF6', padding: 9, borderRadius: 9 }}>
            <b style={{ color: '#5B21B6', fontSize: 11 }}>🎤 Apply for 1–2 Min Stage Performance ({SHOWS[showIdx]}):</b>
            <input placeholder="Your Full Name & Age *" value={pName} onChange={(e) => setPName(e.target.value)} style={{ ...inp, marginTop: 5 }} />
            <input placeholder="City & Full Address (Selected artists get venue address) *" value={pAddr} onChange={(e) => setPAddr(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`🎭 GOVIND KI BHAVAI AUDITION (1-2 Min):\nShow: ${SHOWS[showIdx]}\nName: ${pName}\nAddress: ${pAddr}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Submit 1–2 Min Performance Form →</a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
