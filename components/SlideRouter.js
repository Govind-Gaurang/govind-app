'use client';
import HomeHub from './HomeHub';
import Slide2Shop from './Slide2Shop';
import Slide3Family from './Slide3Family';
import Slide4Politics from './Slide4Politics';
import Slide5EduFull from './Slide5EduFull';
import Slide6Travel from './Slide6Travel';
import Slide7Cricket from './slide7cricket';
import Slide8Movies from './Slide8Movies';
import Slide9BrandsLive from './Slide9BrandsLive';

export default function SlideRouter(p) {
  const { slide, setSlide, cat, setCat, fCats, fShops, shops, city, onAllCats, onGps, onOtherLoc, gpsBusy, areaLabel, mapUrl, wallet } = p;

  return (
    <>
      {slide === 0 ? <HomeHub cat={cat} setCat={setCat} fCats={fCats} fShops={fShops} onAllCats={onAllCats} onGps={onGps} onOtherLoc={onOtherLoc} gpsBusy={gpsBusy} areaLabel={areaLabel} mapUrl={mapUrl} /> : null}
      {slide === 1 ? <Slide2Shop shops={shops} city={city} /> : null}
      {slide === 2 ? <Slide3Family wallet={wallet} /> : null}
      {slide === 3 ? <Slide4Politics /> : null}
      {slide === 4 ? <Slide5EduFull /> : null}
      {slide === 5 ? <Slide6Travel /> : null}
      {slide === 6 ? <Slide7Cricket /> : null}
      {slide === 7 ? <Slide8Movies /> : null}
      {slide === 8 ? <Slide9BrandsLive /> : null}

      {slide <= 1 ? (
        <div style={{ position: 'fixed', bottom: 102, right: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 45 }}>
          <div onClick={() => setSlide(8)} style={{ width: 46, height: 46, borderRadius: '50%', background: '#111', border: '2px solid #FACC15', color: '#FACC15', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 14 }}>👑</span><b style={{ fontSize: 7.5 }}>GOLD</b></div>
          <a href="/farmer" style={{ width: 46, height: 46, borderRadius: '50%', background: '#15803D', border: '2px solid #FACC15', color: '#FEF08A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}><span style={{ fontSize: 14 }}>🌾</span><b style={{ fontSize: 7 }}>FARMER</b></a>
        </div>
      ) : null}

      <div style={{ position: 'fixed', bottom: 54, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #E2E8F0', padding: '5px 8px 4px', zIndex: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginBottom: 4 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <span key={i} onClick={() => setSlide(i)} style={{ width: slide === i ? 16 : 6, height: 6, borderRadius: 4, background: slide === i ? '#111' : '#CBD5E1' }} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
          <button onClick={() => setSlide(2)} style={{ background: '#16A34A', color: '#fff', padding: '6px 2px', borderRadius: 8, fontWeight: 'bold', border: 'none', fontSize: 10 }}>🎬 Earn Family</button>
          <button onClick={() => setSlide(7)} style={{ background: '#5B21B6', color: '#FACC15', padding: '6px 2px', borderRadius: 8, fontWeight: 'bold', border: 'none', fontSize: 10 }}>🎭 Ki Bhavai</button>
          <button onClick={() => setSlide(6)} style={{ background: '#1E3A8A', color: '#fff', padding: '6px 2px', borderRadius: 8, fontWeight: 'bold', border: 'none', fontSize: 10 }}>🏏 Cricket</button>
        </div>
      </div>
    </>
  );
}
