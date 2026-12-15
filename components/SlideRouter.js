'use client';
import HomeHub from './HomeHub';

function ComingSoonSlide({ onBack }) {
  return (
    <section style={{ padding: 20, textAlign: 'center' }}>
      <div style={{ background: '#fff', border: '2px solid #FACC15', borderRadius: 18, padding: 24, boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>
        <div style={{ fontSize: 48 }}>🚧</div>
        <h2 style={{ fontSize: 20, margin: '8px 0 6px', color: '#0F172A' }}>Coming Soon!</h2>
        <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, margin: '0 0 16px' }}>
          This module is currently under development and will launch soon. Meanwhile, use our live <b>Rider Govind</b>, <b>Govind Travels</b>, and <b>Captain Govind</b> services!
        </p>
        <button type="button" onClick={onBack} style={{ width: '100%', padding: 12, borderRadius: 12, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
          ← Back to Live Services
        </button>
      </div>
    </section>
  );
}

export default function SlideRouter(p) {
  const { slide, setSlide, onGps, onOtherLoc, gpsBusy, areaLabel } = p;
  return (
    <>
      {slide === 0 ? <HomeHub onGps={onGps} onOtherLoc={onOtherLoc} gpsBusy={gpsBusy} areaLabel={areaLabel} /> : <ComingSoonSlide onBack={() => setSlide(0)} />}

      <div style={{ position: 'fixed', bottom: 54, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #E2E8F0', padding: '6px 8px', zIndex: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          <a href="/rider" style={{ background: '#FACC15', color: '#0F172A', padding: '8px 4px', borderRadius: 9, fontWeight: 900, textAlign: 'center', textDecoration: 'none', fontSize: 11 }}>🛵 Rider Govind</a>
          <a href="/tickets" style={{ background: '#0F172A', color: '#FACC15', padding: '8px 4px', borderRadius: 9, fontWeight: 900, textAlign: 'center', textDecoration: 'none', fontSize: 11 }}>✈️ Travels</a>
          <a href="/captain" style={{ background: '#16A34A', color: '#fff', padding: '8px 4px', borderRadius: 9, fontWeight: 900, textAlign: 'center', textDecoration: 'none', fontSize: 11 }}>🚘 Captain</a>
        </div>
      </div>
    </>
  );
}
