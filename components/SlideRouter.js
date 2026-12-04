'use client';
import HomeHub from './HomeHub';
import Slide2Shop from './Slide2Shop';
import Slide3Family from './Slide3Family';
import Slide4Politics from './Slide4Politics';
import Slide5EduFull from './Slide5EduFull';
import Slide6Travel from './Slide6Travel';
import Slide9BrandsLive from './Slide9BrandsLive';

export default function SlideRouter(p) {
  const { slide, setSlide, cat, setCat, fCats, fShops, shops, onAllCats, onGps, wallet, onCer } = p;

  return (
    <>
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} /> : null}
      {slide === 1 ? <Slide2Shop shops={shops} /> : null}
      {slide === 2 ? <Slide3Family wallet={wallet} /> : null}
      {slide === 3 ? <Slide4Politics /> : null}
      {slide === 4 ? <Slide5EduFull /> : null}
      {slide === 5 ? <Slide6Travel /> : null}
      {slide === 6 ? <section style={{ padding: 16, textAlign: 'center' }}><h3>🏏 TATA IPL &amp; Live Cricket Hub</h3><p>Live Match Score &amp; Fan Zone Coming Next!</p></section> : null}
      {slide === 7 ? <section style={{ padding: 16, textAlign: 'center' }}><h3>🎬 12 Months – 12 Movies &amp; ₹10 Cr Deal</h3><p>Producer Deal Coming Next!</p></section> : null}
      {slide === 8 ? <Slide9BrandsLive /> : null}

      {slide <= 1 ? (
        <div style={{ position: 'fixed', bottom: 106, right: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 45 }}>
          <div onClick={() => setSlide(8)} style={{ width: 46, height: 46, borderRadius: '50%', background: '#111', border: '2px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 14 }}>👑</span><b style={{ fontSize: 7.5 }}>GOLD</b></div>
          <a href="/farmer" style={{ width: 46, height: 46, borderRadius: '50%', background: '#15803D', border: '2px solid #FACC15', color: '#FEF08A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}><span style={{ fontSize: 14 }}>🌾</span><b style={{ fontSize: 7 }}>FARMER</b></a>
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
