'use client';

export function ExtraSlides({ slide }) {
  const cfg = {
    5: { bg: 'linear-gradient(135deg,#065F46,#047857)', title: '🏏 LIVE CRICKET & SPORTS HUB', sub: 'Live Match Scores, Local Turf Booking & Tournaments!', btn: '🏏 Book Local Turf / Tournament', msg: 'Cricket%20Turf%20Booking' },
    6: { bg: 'linear-gradient(135deg,#0369A1,#1D4ED8)', title: '✈️ TRAVEL, BUS & FLIGHT BOOKING', sub: 'All-India Bus, Train, Flight, Cab & Hotel Deals!', btn: '🚌 Book Bus / Flight / Cab Now', msg: 'Travel%20Ticket%20Booking' },
    7: { bg: 'linear-gradient(135deg,#991B1B,#B91C1C)', title: '🎟️ CINEMA & SHOW TICKET BOOKING', sub: 'Book Movie Tickets in Your City & Govind Originals!', btn: '🍿 Book Cinema Tickets Now', msg: 'Cinema%20Ticket%20Booking' }
  }[slide];
  if (!cfg) return null;

  return (
    <section style={{ padding: 14 }}>
      <div style={{ background: cfg.bg, color: '#fff', padding: 20, borderRadius: 20, textAlign: 'center', marginBottom: 12, boxShadow: '0 8px 20px rgba(0,0,0,0.16)' }}>
        <span style={{ background: '#FACC15', color: '#111', padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 'bold' }}>⚡ INSTANT BOOKING</span>
        <h3 style={{ margin: '10px 0 4px', fontSize: 18 }}>{cfg.title}</h3>
        <p style={{ margin: 0, fontSize: 11, opacity: 0.95 }}>{cfg.sub}</p>
      </div>
      <div style={{ background: '#fff', border: '2px solid #111', borderRadius: 16, padding: 14 }}>
        <a href={'https://wa.me' + cfg.msg} target="_blank" style={{ display: 'block', background: '#111', color: '#FACC15', padding: 11, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 13, marginBottom: 8 }}>{cfg.btn} →</a>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: 0 }}>
          <a href="tel:8401426326" style={{ background: '#F1F5F9', color: '#111', padding: 9, borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>📞 Call Desk: 8401426326</a>
          <a href="/vendor" style={{ background: '#DCFCE7', color: '#166534', padding: 9, borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🏪 Partner / Agency Join</a>
        </p>
      </div>
    </section>
  );
}
