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
    <section style={{ padding: '8px 11px' }}>
      <style>{`@keyframes ltr { 0% { transform: translateX(-15%); } 100% { transform: translateX(35%); } }`}</style>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: '8px 9px', borderRadius: 13, border: '2px solid #FACC15', marginBottom: 6, overflow: 'hidden' }}>
        <b style={{ fontSize: 11.5, display: 'block', textAlign: 'center', marginBottom: 5 }}>🏦 GOVIND BANK — 0% SAVING ACCOUNT</b>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, textAlign: 'center', marginBottom: 5 }}>
          <a href="/bank" style={{ background: '#16A34A', color: '#fff', padding: '6px 4px', borderRadius: 9, textDecoration: 'none', border: '1.5px solid #86EFAC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 17 }}>🏦</span><b style={{ fontSize: 11 }}>My Bank A/C</b></a>
          <a href="/pay" style={{ background: '#0284C7', color: '#fff', padding: '6px 4px', borderRadius: 9, textDecoration: 'none', border: '1.5px solid #7DD3FC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><GovindLogo size={20} /><b style={{ fontSize: 11, marginTop: 1 }}>Govind Pay</b></a>
        </div>
        <div style={{ background: '#1E293B', padding: '3px 5px', borderRadius: 5, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', fontSize: 10, color: '#FEF08A', fontWeight: 'bold', animation: 'ltr 9s ease-in-out infinite alternate' }}>🏠 अब घर बैठे GOVIND BANK में Cash Deposit या Cash Withdrawal करें — 0% Balance के साथ! 💵</span>
        </div>
      </div>

      <a href="/ride" style={{ display: 'block', background: '#FACC15', color: '#111', padding: '7px 8px', borderRadius: 11, textAlign: 'center', textDecoration: 'none', marginBottom: 5, border: '2px solid #111' }}>
        <b style={{ fontSize: 12.5, display: 'block' }}>⚡ GOVIND GO — Bike ₹19 • Auto ₹39 • Cab ₹79</b>
        <small style={{ fontSize: 9.5, fontWeight: 'bold' }}>1-Second Fast Ride • Permanent 4-Digit PIN • Only 7% Captain Fee →</small>
      </a>

      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: '0 0 5px' }}>
        <a href="/agent" style={{ background: '#DCFCE7', border: '1px solid #16A34A', padding: '7px 4px', borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, textDecoration: 'none', color: '#14532D' }}>🎓 Affiliate ₹39 &amp; Agent →</a>
        <a href="/stocks" style={{ background: '#0F172A', border: '1.5px solid #FACC15', padding: '7px 4px', borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, textDecoration: 'none', color: '#FACC15' }}>📈 Share Market →</a>
      </p>

      <a href="/astro" style={{ display: 'block', background: 'linear-gradient(135deg,#2E1065,#6D28D9)', color: '#fff', padding: '7px 8px', borderRadius: 11, textAlign: 'center', textDecoration: 'none', marginBottom: 6, border: '1.5px solid #FACC15' }}>
        <b style={{ fontSize: 11.5, display: 'block', color: '#FACC15' }}>🔮 GOVIND AI JYOTISH, LOVE GURU &amp; SMART MARRIAGE</b>
        <small style={{ fontSize: 9.5 }}>Free AI Kundli/Vastu • Heartbreak Guide • Court Marriage &amp; Reception →</small>
      </a>

      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 4px', fontSize: 12 }}><b>Services <small style={{ color: '#16A34A' }}>(🛡️ MRP &amp; ≤15% Cap)</small></b><span onClick={onAllCats} style={{ color: '#0284C7', fontSize: 11.5 }}>All →</span></p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
        {cleanCats.slice(0, 6).map((c) => (
          <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: '6px 4px', borderRadius: 9, border: '1px solid #E2E8F0', background: cat === c.name_en ? '#FEF08A' : '#fff', textAlign: 'center' }}>
            <span style={{ fontSize: 18, display: 'block' }}>{c.icon || '🛍️'}</span>
            <b style={{ fontSize: 9.5 }}>{c.name_en}</b>
          </div>
        ))}
      </div>

      <h4 style={{ margin: '7px 0 4px', fontSize: 12 }}>🏪 Stores &amp; Agents ({fShops.length})</h4>
      {fShops.length === 0 ? (
        <div onClick={detect} style={{ background: '#EFF6FF', border: '1.5px solid #3B82F6', padding: '7px 8px', borderRadius: 10, textAlign: 'center', marginBottom: 6 }}>
          <b style={{ color: '#1D4ED8', fontSize: 11.5 }}>📍 Use My Current Location (Auto-Detect Pincode)</b>
        </div>
      ) : fShops.map((s) => (
        <div key={s.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 7, marginBottom: 5, fontSize: 11.5 }}>
          <b>{s.shop_name_en}</b> • <small>{s.category_name}</small> • <small style={{ color: '#475569' }}>📍 {s.area_text} ({s.pincode})</small>
        </div>
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
        <a href="/ambulance" style={{ background: '#DC2626', color: '#fff', padding: '8px 4px', borderRadius: 11, textAlign: 'center', textDecoration: 'none', border: '1.5px solid #FEF08A' }}>
          <b style={{ fontSize: 11.5, display: 'block', color: '#FEF08A' }}>🏥 GOVIND 108 &amp; DR</b>
          <small style={{ fontSize: 9.5, color: '#fff', fontWeight: 'bold' }}>Emergency &amp; Home Visit →</small>
        </a>
        <a href="/fuel" style={{ background: '#090D16', color: '#FB923C', padding: '8px 4px', borderRadius: 11, textAlign: 'center', textDecoration: 'none', border: '1.5px solid #FB923C' }}>
          <b style={{ fontSize: 11.5, display: 'block', color: '#FB923C' }}>⛽ PETROL &amp; LPG GAS</b>
          <small style={{ fontSize: 9.5, color: '#FDBA74', fontWeight: 'bold' }}>15-Min Fuel &amp; Cylinder →</small>
        </a>
      </div>
    </section>
  );
}
