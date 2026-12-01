'use client';

export function BrandLogosSlide({ shops, city }) {
  const list = shops.filter((s) => !city || ((s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase().includes(city.toLowerCase()));
  const cols = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185', '#C084FC', '#FB923C'];
  return (
    <section style={{ padding: 14 }}>
      <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 'bold', color: '#1E293B' }}>📱 Nearby Shops &amp; Pan-Mava {city ? `(${city})` : '(All)'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {list.map((s, i) => (
          <a key={s.id} href={'/shop/' + (s.slug || s.id)} style={{ textAlign: 'center', textDecoration: 'none', color: '#111' }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: `linear-gradient(145deg, ${cols[i % cols.length]}, #fff)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 5px', fontSize: 20, fontWeight: '900', color: '#111', boxShadow: '0 6px 14px rgba(0,0,0,0.14)', border: '1.5px solid rgba(0,0,0,0.08)' }}>
              {(s.shop_name_en || 'G').slice(0, 2).toUpperCase()}
            </div>
            <b style={{ fontSize: 10, display: 'block', lineHeight: 1.2 }}>{s.shop_name_en}</b>
            <small style={{ fontSize: 8.5, color: '#16A34A', display: 'block', fontWeight: 'bold' }}>{s.area_text} • {s.pincode}</small>
          </a>
        ))}
      </div>
      {list.length === 0 && <p style={{ background: '#fff', padding: 14, borderRadius: 14, fontSize: 12, textAlign: 'center' }}>No stores in this area yet. <a href="/vendor">Add Store →</a></p>}
    </section>
  );
}

export function ComingSoonSlide({ type }) {
  const isGame = type === 'game';
  return (
    <section style={{ padding: 14 }}>
      <div style={{ background: isGame ? 'linear-gradient(135deg,#0F172A,#1E3A8A)' : 'linear-gradient(135deg,#4C1D95,#9D174D)', color: '#fff', padding: 20, borderRadius: 20, textAlign: 'center', marginBottom: 12 }}>
        <span style={{ background: '#FACC15', color: '#111', padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 'bold' }}>🚀 COMING SOON</span>
        <h3 style={{ margin: '10px 0 4px', fontSize: 18 }}>{isGame ? '🎮 GOVIND GAMING ZONE' : '🎬 GOVIND MOVIE & PRODUCTION'}</h3>
        <p style={{ margin: 0, fontSize: 11 }}>{isGame ? 'Tournaments & Creator Games Launching Soon!' : 'Cinema Tickets & Original Film Production House!'}</p>
      </div>
      <div style={{ background: '#fff', border: '2px solid #111', borderRadius: 16, padding: 14 }}>
        <b style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>{isGame ? '🕹️ Want to Publish Your Game?' : '🎥 Ready for Film / Web-Series Production?'}</b>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: 0 }}>
          <a href="tel:8401426326" style={{ background: '#111', color: '#FACC15', padding: 10, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>📞 Call 8401426326</a>
          <a href="https://wa.me" target="_blank" style={{ background: '#16A34A', color: '#fff', padding: 10, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>💬 WhatsApp Now</a>
        </p>
      </div>
    </section>
  );
}

export function ReelsGroupsSlide({ wallet, onWatch, onAff }) {
  return (
    <section style={{ padding: 14 }}>
      <div style={{ background: 'linear-gradient(135deg,#BE185D,#F97316)', color: '#fff', padding: 18, borderRadius: 18, marginBottom: 12 }}>
        <b style={{ fontSize: 16, display: 'block' }}>📸 GOVIND REELS, GROUPS &amp; EARN ₹</b>
        <span style={{ fontSize: 12 }}>Shopping Wallet: <b>₹{Number(wallet || 0).toFixed(2)}</b> • Watch Reels &amp; Share Deals!</span>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
          <button onClick={onWatch} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}>🎁 Watch Reel +₹0.01</button>
          <button onClick={onAff} style={{ padding: 9, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}>🔗 Copy Affiliate Link</button>
        </p>
      </div>
      <div style={{ background: '#fff', padding: 12, borderRadius: 14, border: '1px solid #E5E7EB', display: 'grid', gap: 8 }}>
        <a href="https://wa.me" target="_blank" style={{ padding: 10, background: '#DCFCE7', color: '#166534', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>💬 Join Official WhatsApp Deals Group →</a>
        <a href="https://instagram.com" target="_blank" style={{ padding: 10, background: '#FCE7F3', color: '#9D174D', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>📸 Follow Instagram Reels (@govind.shop) →</a>
        <a href="https://facebook.com" target="_blank" style={{ padding: 10, background: '#DBEAFE', color: '#1E40AF', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>📘 Join Facebook Community Group →</a>
      </div>
    </section>
  );
}
