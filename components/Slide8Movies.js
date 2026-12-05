'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import InstantQrPay from './InstantQrPay';
import GovindLogo from './GovindLogo';
import BhavaiModal from './BhavaiModal';

const SHOWS = ["1, 11, 21, 31: 🎓 India's Education Drama", "2, 12, 22: ❤️ India's Love Drama", "3, 13, 23: 💔 India's Breakup Drama", "4, 14, 24: 😂 India's Comedy Show", "5, 15, 25: 🐾 India's Animal & NGO Show", "6, 16, 26: 💃 India's Kitty Party Show", "7, 17, 27: 📈 India's Share Market Show", "8, 18, 28: 🌾 India's Farmer & Vepari Show", "9, 19, 29: 🏦 India's Bank & Job Show", "10, 20, 30: 🎒 India's Childhood & College Show"];

export default function Slide8Movies() {
  const [mPaid, setMPaid] = useState(false);
  const [land, setLand] = useState(false);
  const [openShow, setOpenShow] = useState(null);
  const [pay, setPay] = useState('');
  const [form, setForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pAddr, setPAddr] = useState('');
  const [cfg, setCfg] = useState({ bhavai_live_url: '', bhavai_time: '08:00 PM IST' });

  useEffect(() => { supabase.from('app_settings').select('bhavai_live_url,bhavai_time').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data }))); }, []);

  const ph = typeof window !== 'undefined' ? localStorage.getItem('govind_phone') || 'GOVIND-USER' : 'GOVIND-USER';
  const isNovDec = [10, 11].includes(new Date().getMonth());
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' };

  if (land && mPaid) return <div style={{ position: 'fixed', inset: 0, background: '#000', color: '#fff', zIndex: 150, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 14, fontFamily: 'sans-serif' }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ color: '#FACC15' }}>🎬 GOVIND ORIGINALS (0 ADS)</b><button onClick={() => setLand(false)} style={{ padding: '4px 10px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Exit</button></div><div style={{ border: '2px solid #FACC15', borderRadius: 12, padding: 24, textAlign: 'center' }}><span style={{ fontSize: 36 }}>🎥</span><br /><b style={{ color: '#FEF08A' }}>MONTHLY MOVIE PLAYING (HD)</b><br /><small style={{ color: '#94A3B8' }}>Anti-Piracy ID: {ph}</small></div><small style={{ textAlign: 'center', color: '#64748B', fontSize: 10 }}>🛡️ Telegram Protection Active</small></div>;
  if (openShow !== null) return <BhavaiModal title={SHOWS[openShow]} cfg={cfg} onClose={() => setOpenShow(null)} />;

  return (
    <section style={{ padding: 10, fontSize: 11.5 }}>
      <div style={{ background: '#090D16', color: '#fff', borderRadius: 14, padding: 10, border: '1.5px solid #FACC15', marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}><b style={{ color: '#FACC15', fontSize: 12.5 }}>🎬 1 MONTH – 1 BIG MOVIE (1st to 31st)</b><span style={{ background: '#16A34A', padding: '2px 7px', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>0 ADS</span></div>
        <div style={{ background: '#1E293B', borderRadius: 9, padding: 9, textAlign: 'center', marginBottom: 6 }}><b style={{ color: '#FEF08A', fontSize: 12 }}>{mPaid ? '✅ FULL MOVIE UNLOCKED' : '🎞️ FREE TRAILER & SUSPENSE'}</b><br /><small style={{ color: '#CBD5E1', fontSize: 10 }}>{mPaid ? `Watermark: ${ph}` : 'Watch Free Trailer • Unlock Full Ad-Free Movie ₹49'}</small></div>
        {mPaid ? <button onClick={() => setLand(true)} style={{ width: '100%', padding: 9, background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🔄 Watch Full-Screen Landscape →</button> : pay === 'movie' ? <InstantQrPay amount={49} title="Monthly Movie" onPaid={() => { setMPaid(true); setPay(''); }} /> : <button onClick={() => setPay('movie')} style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Unlock Full Movie (₹49 • 0 Ads) →</button>}
      </div>

      <div style={{ background: '#fff', border: '2px solid #7C3AED', borderRadius: 14, padding: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 3 }}><GovindLogo size={26} /><b style={{ fontSize: 17.5, color: '#5B21B6' }}>GOVIND KI BHAVAI</b></div>
        <small style={{ display: 'block', textAlign: 'center', color: '#475569', fontSize: 9.5, marginBottom: 6 }}>Tap Any Date to Open Full-Screen Live Show &amp; Advance Booking</small>
        {isNovDec ? <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', padding: '5px 8px', borderRadius: 7, marginBottom: 6, fontSize: 10, fontWeight: 'bold', color: '#92400E', textAlign: 'center' }}>🏠 Nov–Dec Special: India&apos;s PG &amp; Hostel Life Show!</div> : null}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 7 }}>
          {SHOWS.map((s, i) => <div key={s} onClick={() => setOpenShow(i)} style={{ padding: '7px 6px', borderRadius: 8, fontWeight: 'bold', fontSize: 9.5, background: '#F8FAFC', color: '#111', border: '1px solid #CBD5E1' }}>{s}</div>)}
        </div>
        <div style={{ background: '#F5F3FF', border: '1px solid #8B5CF6', padding: 8, borderRadius: 9 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ color: '#5B21B6', fontSize: 11 }}>🎤 1–2 Min Stage Audition Form</b><button onClick={() => setForm(!form)} style={{ padding: '4px 9px', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>{form ? 'Close' : 'Apply Now'}</button></div>
          {form ? <div style={{ marginTop: 7 }}><input placeholder="Full Name & Age *" value={pName} onChange={(e) => setPName(e.target.value)} style={inp} /><input placeholder="City & Full Address *" value={pAddr} onChange={(e) => setPAddr(e.target.value)} style={inp} /><a href={'https://wa.me' + encodeURIComponent(`🎭 BHAVAI AUDITION: ${pName} | ${pAddr}`)} target="_blank" style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Submit Audition →</a></div> : null}
        </div>
      </div>
    </section>
  );
}
