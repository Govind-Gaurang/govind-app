'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';
import GovindLogo from './GovindLogo';

const SHOWS = [
  "1st: 🎓 India's Education Drama",
  "2nd: ❤️ India's Love Drama",
  "3rd: 💔 India's Breakup Drama",
  "4th: 😂 India's Comedy Show",
  "5th: 🐾 India's Animal & NGO Show",
  "6th: 💃 India's Kitty Party Show",
  "7th: 📈 India's Share Market Show",
  "8th: 🌾 India's Farmer & Vepari Show",
  "9th: 🏦 India's Bank & Job Show",
  "10th: 🎒 India's Childhood & College Show"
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
          <button onClick={() => setLandscape(false)} style={{ padding: '5px 10px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Exit</button>
        </div>
        <div style={{ border: '2px solid #FACC15', borderRadius: 12, padding: 24, textAlign: 'center' }}>
          <span style={{ fontSize: 36 }}>🎥</span><br />
          <b style={{ fontSize: 16, color: '#FEF08A' }}>MONTHLY BLOCKBUSTER MOVIE PLAYING (HD • 0 ADS)</b><br />
          <small style={{ color: '#94A3B8' }}>Protected Stream • Watermark ID: {ph}</small>
        </div>
        <small style={{ textAlign: 'center', color: '#64748B', fontSize: 10 }}>🛡️ Anti-Piracy Active: Screen Recording &amp; Telegram Sharing Tracked</small>
      </div>
    );
  }

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: '#090D16', color: '#fff', borderRadius: 14, padding: 10, border: '1.5px solid #FACC15', marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <b style={{ color: '#FACC15', fontSize: 12.5 }}>🎬 1 MONTH – 1 BIG MOVIE (1st to 31st)</b>
          <span style={{ background: '#16A34A', padding: '2px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>0 ADS</span>
        </div>
        <div style={{ background: '#1E293B', borderRadius: 9, padding: 10, textAlign: 'center', marginBottom: 6 }}>
          <b style={{ color: '#FEF08A', fontSize: 12.5 }}>{moviePaid ? '✅ FULL MOVIE UNLOCKED (AD-FREE)' : '🎞️ FREE TRAILER & SUSPENSE PREVIEW'}</b><br />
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

      <div style={{ background: '#fff', border: '2px solid #7C3AED', borderRadius: 14, padding: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
          <GovindLogo size={26} />
          <b style={{ fontSize: 17.5, color: '#5B21B6', letterSpacing: 0.5 }}>GOVIND KI BHAVAI</b>
        </div>
        <small style={{ display: 'block', textAlign: 'center', color: '#475569', fontSize: 10, marginBottom: 6 }}>India&apos;s Got Talent Format • 1–10 Date Auto-Repeat Cycle</small>

        {isNovDec ? <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', padding: '5px 8px', borderRadius: 7, marginBottom: 7, fontSize: 10.5, fontWeight: 'bold', color: '#92400E', textAlign: 'center' }}>🏠 Nov–Dec Special: India&apos;s PG &amp; Hostel Life Show!</div> : null}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 8 }}>
          {SHOWS.map((s, i) => <div key={s} onClick={() => setShowIdx(i)} style={{ padding: '7px 6px', borderRadius: 8, fontWeight: 'bold', fontSize: 9.5, background: showIdx === i ? '#5B21B6' : '#F8FAFC', color: showIdx === i ? '#FACC15' : '#111', border: showIdx === i ? '1.5px solid #FACC15' : '1px solid #E2E8F0', cursor: 'pointer' }}>{s}</div>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 6 }}>
          <button onClick={() => { setPayType('pass'); setFormOpen(false); }} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>👑 Monthly Pass (₹149)</button>
          <button onClick={() => { setPayType('ticket'); setFormOpen(false); }} style={{ padding: 9, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>🎟️ 1-Day Ticket (₹10)</button>
        </div>
        <button onClick={() => { setFormOpen(!formOpen); setPayType(''); }} style={{ width: '100%', padding: 9, background: '#7C3AED', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11, marginBottom: 6 }}>🎤 1–2 Min Stage Audition Form →</button>

        {payType === 'pass' ? <InstantQrPay amount={149} title="Govind Ki Bhavai Monthly Pass (₹149)" onPaid={() => alert('👑 ₹149 Monthly All-Shows Pass Activated!')} /> : null}
        {payType === 'ticket' ? <InstantQrPay amount={10} title={`1-Day Ticket: ${SHOWS[showIdx]}`} onPaid={() => alert('🎟️ ₹10 Live Audience Ticket Booked!')} /> : null}

        {formOpen ? (
          <div style={{ background: '#F5F3FF', border: '1px solid #8B5CF6', padding: 9, borderRadius: 9 }}>
            <b style={{ color: '#5B21B6', fontSize: 11 }}>🎤 Apply for 1–2 Min Performance ({SHOWS[showIdx]}):</b>
            <input placeholder="Your Full Name & Age *" value={pName} onChange={(e) => setPName(e.target.value)} style={{ ...inp, marginTop: 5 }} />
            <input placeholder="City & Full Address (Selected artists get venue address) *" value={pAddr} onChange={(e) => setPAddr(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`🎭 GOVIND KI BHAVAI AUDITION (1-2 Min):\nShow: ${SHOWS[showIdx]}\nName: ${pName}\nAddress: ${pAddr}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Submit 1–2 Min Audition Form →</a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
