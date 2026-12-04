'use client';
import { useState } from 'react';
import HomeHub from './HomeHub';
import { Slide3ReelsBox, Slide4PollBox, Slide5EduBox } from './SlidesCore';

export default function SlideRouter(p) {
  const { slide, setSlide, cat, setCat, fCats, fShops, onAllCats, onGps, wallet, onCer } = p;
  const [trMode, setTrMode] = useState('Bus (Pink Ladies)');
  const [fromTo, setFromTo] = useState('');

  return (
    <>
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} /> : null}
      {slide === 1 ? (
        <section style={{ padding: 12, textAlign: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
            <a href="/gujari" style={{ background: '#0F172A', color: '#FACC15', padding: 16, borderRadius: 14, border: '2px solid #38BDF8', textDecoration: 'none' }}><b>🛒 GUJARI BAZAAR</b><br /><small style={{ color: '#BAE6FD' }}>No-GST ₹199 →</small></a>
            <a href="/vendor" style={{ background: '#fff', color: '#111', padding: 16, borderRadius: 14, border: '2px solid #EAB308', textDecoration: 'none' }}><b>🏪 ADD YOUR SHOP</b><br /><small style={{ color: '#16A34A' }}>Store Plan ₹499 →</small></a>
          </div>
          <a href="/agent" style={{ display: 'block', padding: 11, background: '#DCFCE7', color: '#14532D', borderRadius: 11, textDecoration: 'none', fontWeight: 'bold', border: '1px solid #16A34A' }}>🎓 Earn ₹39/Shop Affiliate &amp; ₹199 Setup Agent →</a>
        </section>
      ) : null}
      {slide === 2 ? <Slide3ReelsBox wallet={wallet} /> : null}
      {slide === 3 ? <Slide4PollBox /> : null}
      {slide === 4 ? <Slide5EduBox /> : null}
      {slide === 5 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>🏏 TATA IPL &amp; Live Cricket Hub</h3><p>Launching Next!</p></section> : null}
      {slide === 6 ? (
        <section style={{ padding: 12 }}>
          <div style={{ background: '#0F172A', color: '#FACC15', padding: 14, borderRadius: 14, border: '1.5px solid #FACC15' }}>
            <b style={{ fontSize: 14 }}>📦 GOVIND B2B BRAND WHOLESALE STORE</b>
            <p style={{ color: '#CBD5E1', fontSize: 11.5 }}>Direct Factory Rates for Registered Govind Shopkeepers &amp; Gujari Carts!</p>
            <a href="/vendor" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🏪 Register Shop &amp; Unlock B2B Rates →</a>
          </div>
        </section>
      ) : null}
      {slide === 7 ? (
        <section style={{ padding: 12 }}>
          <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 14, padding: 12, fontSize: 12 }}>
            <b style={{ fontSize: 14, color: '#0369A1' }}>✈️ GOVIND TRAVELS DESK (Bus • Car • Flight • Hotel)</b>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5, margin: '8px 0' }}>
              {['🚌 Bus (Pink Ladies)', '🚗 Outstation Car', '✈️ Flight Ticket', '🏨 Hotel Room'].map((m) => (
                <span key={m} onClick={() => setTrMode(m)} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: trMode === m ? '#0284C7' : '#F1F5F9', color: trMode === m ? '#fff' : '#111' }}>{m}</span>
              ))}
            </div>
            <input placeholder="From City → To City & Travel Date *" value={fromTo} onChange={(e) => setFromTo(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #CBD5E1', marginBottom: 7, boxSizing: 'border-box' }} />
            <a href={'https://wa.me' + encodeURIComponent(`✈️ GOVIND TRAVELS:\nMode: ${trMode}\nRoute/Date: ${fromTo}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Book {trMode} Now →</a>
          </div>
        </section>
      ) : null}
      {slide === 8 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>👑 12 Months – 12 Movies &amp; ₹10 Cr Deal</h3><p>Launching Next!</p></section> : null}

      {slide <= 1 ? (
        <div style={{ position: 'fixed', bottom: 106, right: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 45 }}>
          <div onClick={() => setSlide(8)} style={{ width: 46, height: 46, borderRadius: '50%', background: '#111', border: '2px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(0,0,0,0.35)' }}>
            <span style={{ fontSize: 14 }}>👑</span><b style={{ fontSize: 7.5 }}>GOLD</b>
          </div>
          <a href="/farmer" style={{ width: 46, height: 46, borderRadius: '50%', background: '#15803D', border: '2px solid #FACC15', color: '#FEF08A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 3px 8px rgba(0,0,0,0.35)' }}>
            <span style={{ fontSize: 14 }}>🌾</span><b style={{ fontSize: 7 }}>FARMER</b>
          </a>
        </div>
      ) : null}

      <div style={{ position: 'fixed', bottom: 54, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #E2E8F0', padding: '5px 8px 3px', zIndex: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginBottom: 5 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 16 : 6, height: 6, borderRadius: 4, background: slide === i ? '#111' : '#CBD5E1' }} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, textAlign: 'center', fontSize: 11 }}>
          <span onClick={onCer} style={{ background: '#1E293B', color: '#FACC15', padding: '6px 4px', borderRadius: 9, fontWeight: 'bold' }}>🧱 Ceramic</span>
          <span onClick={() => setSlide(2)} style={{ background: '#16A34A', color: '#fff', padding: '6px 4px', borderRadius: 9, fontWeight: 'bold' }}>🎬 Earn/Ads</span>
        </div>
      </div>
    </>
  );
}
