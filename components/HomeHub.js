'use client';
import GovindLogo from './GovindLogo';

export default function HomeHub({ cat, setCat, fCats, fShops, onAllCats, onGps }) {
  function detect() {
    navigator.geolocation?.getCurrentPosition(async (p) => {
      const d = await (await fetch(`https://openstreetmap.org{p.coords.latitude}&lon=${p.coords.longitude}`)).json();
      if (d.address?.postcode) onGps(d.address.postcode);
    });
  }

  const cleanCats = fCats.filter((c) => !/doc|health|med|clinic|hosp/i.test(c.name_en || ''));

  return (
    <section style={{ padding: 12 }}>
      <style>{`@keyframes ltr { 0% { transform: translateX(-15%); } 100% { transform: translateX(35%); } }`}</style>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 11, borderRadius: 14, border: '2px solid #FACC15', marginBottom: 8, overflow: 'hidden' }}>
        <b style={{ fontSize: 12.5, display: 'block', textAlign: 'center', marginBottom: 7 }}>🏦 GOVIND BANK — 0% SAVING ACCOUNT</b>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, textAlign: 'center', marginBottom: 7 }}>
          <a href="/bank" style={{ background: '#16A34A', color: '#fff', padding: 9, borderRadius: 10, textDecoration: 'none', border: '1.5px solid #86EFAC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 20 }}>🏦</span><b style={{ fontSize: 11.5, marginTop: 2 }}>My Bank A/C</b></a>
          <a href="/pay" style={{ background: '#0284C7', color: '#fff', padding: 9, borderRadius: 10, textDecoration: 'none', border: '1.5px solid #7DD3FC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><GovindLogo size={24} /><b style={{ fontSize: 11.5, marginTop: 2 }}>Govind Pay</b></a>
        </div>
        <div style={{ background: '#1E293B', padding: '5px 6px', borderRadius: 6, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', fontSize: 10.5, color: '#FEF08A', fontWeight: 'bold', animation: 'ltr 9s ease-in-out infinite alternate' }}>🏠 अब घर बैठे GOVIND BANK में Cash Deposit या Cash Withdrawal करें — 0% Balance के साथ! 💵</span>
        </div>
      </div>

      <a href="/ride" style={{ display: 'block', background: '#FACC15', color: '#111', padding: 9, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginBottom: 7, border: '2px solid #111' }}>
        <b style={{ fontSize: 13, display: 'block' }}>⚡ GOVIND GO — Bike ₹19 • Auto ₹39 • Cab ₹79</b>
        <small style={{ fontSize: 10, fontWeight: 'bold' }}>1-Second Fast Ride • Permanent 4-Digit PIN • Only 7% Captain Fee →</small>
      </a>

      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 6px' }}>
        <a href="/agent" style={{ background: '#DCFCE7', border: '1px solid #16A34A', padding: 8, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#14532D' }}>🎓 Affiliate ₹39 &amp; Agent →</a>
        <a href="/stocks" style={{ background: '#0F172A', border: '1.5px solid #FACC15', padding: 8, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#FACC15' }}>📈 Share Market →</a>
      </p>

      <a href="/astro" style={{ display: 'block', background: 'linear-gradient(135deg,#2E1065,#6D28D9)', color: '#fff', padding: 9, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginBottom: 8, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 12, display: 'block', color: '#FACC15' }}>🔮 GOVIND AI JYOTISH, LOVE GURU &amp; SMART MARRIAGE</b>
        <small style={{ fontSize: 10 }}>Free AI Kundli/Vastu • Heartbreak Guide • Court Marriage &amp; Reception →</small>
      </a>

      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services <small style={{ color: '#16A34A' }}>(🛡️ MRP &amp; ≤15% Cap)</small></b><span onClick={onAllCats} style={{ color: '#0284C7', fontSize: 12 }}>All →</span></p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {cleanCats.slice(0, 6).map((c) => (
          <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', background: cat === c.name_en ? '#FEF08A' : '#fff', textAlign: 'center' }}>
            <span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span>
            <b style={{ fontSize: 10 }}>{c.name_en}</b>
          </div>
        ))}
      </div>

      <h4 style={{ margin: '10px 0 6px', fontSize: 13 }}>🏪 Stores &amp; Agents ({fShops.length})</h4>
      {fShops.length === 0 ? (
        <div onClick={detect} style={{ background: '#EFF6FF', border: '1.5px solid #3B82F6', padding: 11, borderRadius: 12, textAlign: 'center', marginBottom: 8 }}>
          <b style={{ color: '#1D4ED8', fontSize: 12.5 }}>📍 Use My Current Location</b><br />
          <small style={{ color: '#475569', fontSize: 10 }}>Tap to auto-detect Pincode &amp; find nearby Milk, Petrol &amp; Shops</small>
        </div>
      ) : fShops.map((s) => (
        <div key={s.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 11, padding: 9, marginBottom: 6, fontSize: 12 }}>
          <b>{s.shop_name_en}</b> • <small>{s.category_name}</small><br />
          <small style={{ color: '#475569' }}>📍 {s.area_text} ({s.pincode})</small>
        </div>
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
        <a href="/ambulance" style={{ background: 'linear-gradient(135deg,#7F1D1D,#DC2626)', color: '#fff', padding: 9, borderRadius: 12, textAlign: 'center', textDecoration: 'none', border: '1.5px solid #FCA5A5' }}>
          <b style={{ fontSize: 11.5, display: 'block', color: '#FEF08A' }}>🏥 GOVIND 108 &amp; DR</b>
          <small style={{ fontSize: 9.5 }}>Ambulance &amp; Home Visit →</small>
        </a>
        <a href="/fuel" style={{ background: 'linear-gradient(135deg,#9A3412,#EA580C)', color: '#fff', padding: 9, borderRadius: 12, textAlign: 'center', textDecoration: 'none', border: '1.5px solid #FDBA74' }}>
          <b style={{ fontSize: 11.5, display: 'block', color: '#FEF08A' }}>⛽ PETROL &amp; LPG GAS</b>
          <small style={{ fontSize: 9.5 }}>15-Min Fuel &amp; Cylinder →</small>
        </a>
      </div>
    </section>
  );
}
