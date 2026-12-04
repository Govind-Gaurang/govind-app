'use client';
import HomeHub from './HomeHub';
import Slide2Gujari from './Slide2Gujari';
import Slide3Reels from './Slide3Reels';
import Slide4Poll from './Slide4Poll';
import Slide5Edu from './Slide5Edu';
import Slide6Cricket from './Slide6Cricket';
import Slide7Store from './Slide7Store';
import Slide8Travel from './Slide8Travel';
import Slide9Movies from './Slide9Movies';

export default function SlideRouter(p) {
  const { slide, setSlide, cat, setCat, bank, setBank, fCats, fShops, shops, city, onAllCats, onGps, wallet, ph, onCer } = p;

  return (
    <>
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} /> : null}
      {slide === 1 ? <Slide2Gujari cat={cat} setCat={setCat} bank={bank} setBank={setBank} fShops={fShops} shops={shops} city={city} /> : null}
      {slide === 2 ? <Slide3Reels wallet={wallet} ph={ph} /> : null}
      {slide === 3 ? <Slide4Poll ph={ph} /> : null}
      {slide === 4 ? <Slide5Edu ph={ph} /> : null}
      {slide === 5 ? <Slide6Cricket ph={ph} /> : null}
      {slide === 6 ? <Slide7Store ph={ph} /> : null}
      {slide === 7 ? <Slide8Travel ph={ph} /> : null}
      {slide === 8 ? <Slide9Movies ph={ph} /> : null}

      <div onClick={() => setSlide(8)} style={{ position: 'fixed', bottom: 108, right: 10, width: 52, height: 52, borderRadius: '50%', background: '#111', border: '2.5px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 45, boxShadow: '0 3px 10px rgba(0,0,0,0.35)', cursor: 'pointer' }}>
        <span style={{ fontSize: 16 }}>👑</span>
        <b style={{ fontSize: 8.5 }}>GOLD</b>
      </div>

      <div style={{ position: 'fixed', bottom: 54, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #E2E8F0', padding: '5px 8px 3px', zIndex: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginBottom: 5 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 16 : 6, height: 6, borderRadius: 4, background: slide === i ? '#111' : '#CBD5E1', transition: '0.2s' }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center', fontSize: 11 }}>
          <span onClick={onCer} style={{ background: '#1E293B', color: '#FACC15', padding: '6px 4px', borderRadius: 9, fontWeight: 'bold' }}>🧱 Ceramic</span>
          <span onClick={() => setSlide(2)} style={{ background: '#16A34A', color: '#fff', padding: '6px 4px', borderRadius: 9, fontWeight: 'bold' }}>🎬 Earn/Ads</span>
          <a href="/farmer" style={{ background: '#15803D', color: '#FEF08A', padding: '6px 4px', borderRadius: 9, fontWeight: 'bold', textDecoration: 'none', border: '1px solid #86EFAC' }}>🌾 Farmer</a>
        </div>
      </div>
    </>
  );
}
