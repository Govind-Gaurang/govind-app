'use client';
import HomeHub from './HomeHub';
import Slide2Gujari from './Slide2Gujari';
import Slide3Reels from './Slide3Reels';
import Slide4Poll from './Slide4Poll';
import Slide5Edu from './Slide5Edu';

export default function SlideRouter(p) {
  const { slide, setSlide, cat, setCat, bank, setBank, fCats, fShops, shops, city, onAllCats, onGps, wallet, ph, onCer } = p;

  return (
    <>
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} /> : null}
      {slide === 1 ? <Slide2Gujari cat={cat} setCat={setCat} bank={bank} setBank={setBank} fShops={fShops} shops={shops} city={city} /> : null}
      {slide === 2 ? <Slide3Reels wallet={wallet} ph={ph} /> : null}
      {slide === 3 ? <Slide4Poll ph={ph} /> : null}
      {slide === 4 ? <Slide5Edu ph={ph} /> : null}
      {slide === 5 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>🏏 TATA IPL &amp; Live Cricket Hub</h3><p>Launching Next!</p></section> : null}
      {slide === 6 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>📦 GOVIND B2B BRAND WHOLESALE STORE</h3><a href="/vendor" style={{ display: 'inline-block', padding: '10px 16px', background: '#111', color: '#FACC15', borderRadius: 9, textDecoration: 'none', fontWeight: 'bold' }}>🏪 Register Shop for B2B Access →</a></section> : null}
      {slide === 7 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>✈️ GOVIND TRAVELS DESK</h3><p>Bus • Car • Flight • Hotel • Pink Ladies Seats</p><a href="https://wa.me" target="_blank" style={{ display: 'inline-block', padding: '10px 16px', background: '#16A34A', color: '#fff', borderRadius: 9, textDecoration: 'none', fontWeight: 'bold' }}>📲 Book Ticket Now →</a></section> : null}
      {slide === 8 ? <section style={{ padding: 20, textAlign: 'center' }}><h3>👑 12 Months – 12 Movies &amp; ₹10 Cr Producer Deal</h3><p>Launching Next!</p></section> : null}

      {slide <= 1 ? (
        <div style={{ position: 'fixed', bottom: 106, right: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 45 }}>
          <div onClick={() => setSlide(8)} style={{ width: 48, height: 48, borderRadius: '50%', background: '#111', border: '2.5px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(0,0,0,0.35)' }}>
            <span style={{ fontSize: 15 }}>👑</span><b style={{ fontSize: 8 }}>GOLD</b>
          </div>
          <a href="/farmer" style={{ width: 48, height: 48, borderRadius: '50%', background: '#15803D', border: '2.5px solid #FACC15', color: '#FEF08A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 3px 8px rgba(0,0,0,0.35)' }}>
            <span style={{ fontSize: 15 }}>🌾</span><b style={{ fontSize: 7.5 }}>FARMER</b>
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
