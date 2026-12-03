'use client';
import { useState } from 'react';
import HomeHub from './HomeHub';
import { BrandLogosSlide } from './BrandSlides';
import ReelsAdHub from './ReelsAdHub';
import PollSlide from './PollSlide';
import PollChatModal from './PollChatModal';
import EduSlide from './EduSlide';
import TravelSlide from './TravelSlide';
import { ExtraSlides } from './ExtraSlides';
import GovindBrandSlide from './GovindBrandSlide';
import { FloatingGoldOrb } from './FuelGoldBox';

export default function SlideRouter({ slide, setSlide, cat, setCat, bank, setBank, fCats, fShops, shops, city, onAllCats, onGps, wallet, ph, onCer, onSos }) {
  const [pChat, setPChat] = useState(false);
  const isPoll = slide === 3;
  const isShop = slide === 0 || slide === 1;
  const fb = { borderRadius: 12, padding: '8px 4px', fontWeight: 'bold', fontSize: 11, border: '1px solid #fff' };

  return (
    <>
      <PollChatModal open={pChat} onClose={() => setPChat(false)} />
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} bank={bank} setBank={setBank} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} /> : null}
      {slide === 1 ? <BrandLogosSlide shops={shops} city={city} /> : null}
      {slide === 2 ? <ReelsAdHub wallet={wallet} /> : null}
      {slide === 3 ? <PollSlide /> : null}
      {slide === 4 ? <EduSlide /> : null}
      {slide === 5 ? <ExtraSlides slide={5} /> : null}
      {slide === 6 ? <TravelSlide /> : null}
      {slide === 7 ? <ExtraSlides slide={7} /> : null}
      {slide === 8 ? <GovindBrandSlide /> : null}
      <p style={{ position: 'fixed', bottom: isShop || isPoll ? 88 : 60, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4, zIndex: 46 }}>{['🏠', '📱', '📸', '🗳️', '🎓', '🏏', '✈️', '🎟️', '👑'].map((ic, i) => <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 18 : 7, height: 7, borderRadius: 10, background: slide === i ? '#111' : '#CBD5E1' }} />)}</p>
      {!isPoll ? <FloatingGoldOrb userPhone={ph} /> : <div onClick={() => setPChat(true)} style={{ position: 'fixed', left: 12, bottom: 108, width: 58, height: 58, borderRadius: '50%', background: '#1E3A8A', border: '3px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 95 }}><b style={{ fontSize: 18, lineHeight: 1 }}>➕</b><b style={{ fontSize: 8, marginTop: 2 }}>₹9999 AD</b></div>}
      {isShop ? <p style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, padding: '5px 8px', zIndex: 45, textAlign: 'center' }}><span onClick={onCer} style={{ ...fb, background: '#1E293B', color: '#FACC15' }}>🧱 Ceramic</span><span onClick={() => setSlide(2)} style={{ ...fb, background: '#16A34A', color: '#fff' }}>🎬 Earn/Ads</span><span onClick={onSos} style={{ ...fb, background: '#DC2626', color: '#fff' }}>🚨 SOS</span></p> : null}
      {isPoll ? <p onClick={() => setPChat(true)} style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', padding: '5px 8px', zIndex: 45, textAlign: 'center' }}><span style={{ ...fb, display: 'block', background: '#1E3A8A', color: '#FACC15', fontSize: 12 }}>💬 Open Full-Screen Live Public Chat &amp; Political Reels ↑</span></p> : null}
    </>
  );
}
