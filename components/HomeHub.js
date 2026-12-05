'use client';
import GovindLogo from './GovindLogo';

export default function HomeHub({ cat, setCat, fCats, fShops, onAllCats, onGps, onOtherLoc, gpsBusy, areaLabel, mapUrl }) {
  return (
    <section style={{ padding: 11, fontSize: 12 }}>
      <style>{`@keyframes bankRtl { 0% { transform: translateX(30%); } 100% { transform: translateX(-100%); } }`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <b>Services (🛡️ MRP &amp; ≤15% Cap)</b>
        <span onClick={onAllCats} style={{ color: '#1E3A8A', fontWeight: 'bold', cursor: 'pointer' }}>All →</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 8 }}>
        {fCats.slice(0, 8).map((c) => (
          <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 7, borderRadius: 10, border: cat === c.name_en ? '2px solid #16A34A' : '1px solid #E2E8F0', background: cat === c.name_en ? '#DCFCE7' : '#fff', textAlign: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: 19, display: 'block' }}>{c.icon || '🛍️'}</span>
            <b style={{ fontSize: 9.5 }}>{c.name_en}</b>
          </div>
        ))}
      </div>

      {cat ? (
        <div style={{ background: '#F0FDF4', border: '1.5px solid #16A34A', borderRadius: 11, padding: 9, marginBottom: 8 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 5px' }}>
            <b style={{ color: '#14532D' }}>⚡ {cat} ({areaLabel || 'Your Area'})</b>
            <span onClick={() => setCat('')} style={{ fontSize: 10, background: '#fff', padding: '2px 7px', borderRadius: 6, border: '1px solid #86EFAC' }}>✕ Clear</span>
          </p>
          <a href={'https://wa.me' + encodeURIComponent(`🛒 GOVIND 15-MIN DELIVERY:\nCategory: ${cat}\nLocation: ${areaLabel || 'Not Set'}\nLive GPS Map: ${mapUrl || 'Profile Address'}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🚀 Order {cat} Now (15-Min Delivery) →</a>
        </div>
      ) : null}

      <b style={{ display: 'block', marginBottom: 5 }}>🏪 Stores &amp; Agents ({fShops.length})</b>
      {fShops.length > 0 ? fShops.slice(0, 3).map((s) => (
        <div key={s.id} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, padding: 8, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><b>{s.shop_name_en}</b><br /><small style={{ color: '#475569', fontSize: 10 }}>{s.category_name} • {s.area_text} ({s.pincode})</small></div>
          <a href={'https://wa.me' + encodeURIComponent(`🛒 STORE ORDER:\nShop: ${s.shop_name_en}\nLocation: ${areaLabel}\nMap: ${mapUrl || 'Profile'}`)} target="_blank" style={{ padding: '6px 9px', background: '#16A34A', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 10 }}>Order →</a>
        </div>
      )) : (
        <div style={{ background: '#fff', border: '1px dashed #94A3B8', borderRadius: 10, padding: 8, marginBottom: 7, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <small style={{ color: '#475569', fontSize: 10 }}>No shop listed yet in {areaLabel || 'this pincode'}.</small>
          <a href="/vendor" style={{ background: '#111', color: '#FACC15', padding: '4px 8px', borderRadius: 7, textDecoration: 'none', fontSize: 10, fontWeight: 'bold' }}>+ Add Shop</a>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 6, marginBottom: 9 }}>
        <button type="button" onClick={onGps} style={{ padding: 9, background: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: 10, color: '#1D4ED8', fontWeight: 'bold', fontSize: 10.5 }}>📍 {gpsBusy ? 'Detecting GPS...' : 'Use My Current Location'}</button>
        <button type="button" onClick={onOtherLoc} style={{ padding: 9, background: '#fff', border: '1.5px solid #64748B', borderRadius: 10, color: '#0F172A', fontWeight: 'bold', fontSize: 10.5 }}>✏️ Use Other Location</button>
      </div>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 14, padding: 10, marginBottom: 8, border: '1.5px solid #FACC15' }}>
        <b style={{ color: '#FACC15', fontSize: 11, display: 'block', textAlign: 'center', marginBottom: 6 }}>🏛️ GOVIND BANK — 0% SAVING ACCOUNT</b>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
          <a href="/bank" style={{ padding: 9, background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🏦 My Bank A/C</a>
          <a href="/pay" style={{ padding: 9, background: '#0284C7', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}><GovindLogo size={20} /> Govind Pay</a>
        </div>
        <div style={{ background: '#1E293B', borderRadius: 7, padding: '4px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', color: '#FEF08A', fontSize: 10, fontWeight: 'bold', animation: 'bankRtl 14s linear infinite' }}>🏠 अब घर बैठे GOVIND BANK में Cash Deposit या Cash Withdrawal करें — 0% Balance A/C • Instant UPI</span>
        </div>
      </div>

      <a href="/ride" style={{ display: 'block', background: '#FACC15', color: '#111', padding: 10, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginBottom: 8, border: '1.5px solid #111' }}>
        <b>⚡ GOVIND GO — Bike ₹19 • Auto ₹39 • Cab ₹79</b><br />
        <small style={{ fontSize: 9.5 }}>1-Second Fast Ride • Permanent 4-Digit PIN • Only 7% Captain Fee →</small>
      </a>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
        <a href="/agent" style={{ padding: 9, background: '#ECFDF5', border: '1px solid #10B981', borderRadius: 10, textAlign: 'center', textDecoration: 'none', color: '#065F46', fontWeight: 'bold', fontSize: 11 }}>🎓 Affiliate ₹39 &amp; Agent →</a>
        <a href="/stocks" style={{ padding: 9, background: '#0F172A', border: '1px solid #38BDF8', borderRadius: 10, textAlign: 'center', textDecoration: 'none', color: '#FACC15', fontWeight: 'bold', fontSize: 11 }}>📈 Share Market →</a>
      </div>

      <a href="/astro" style={{ display: 'block', background: 'linear-gradient(135deg,#4C1D95,#6D28D9)', color: '#fff', padding: 10, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginBottom: 8 }}>
        <b style={{ color: '#FACC15' }}>🔮 GOVIND AI JYOTISH, LOVE GURU &amp; SMART MARRIAGE</b><br />
        <small style={{ fontSize: 9.5 }}>Free AI Kundli/Vastu • Heartbreak Guide • Court Marriage &amp; Reception →</small>
      </a>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <a href="/ambulance" style={{ padding: 10, background: '#DC2626', color: '#fff', borderRadius: 11, textAlign: 'center', textDecoration: 'none' }}><b>🏥 GOVIND 108 &amp; DR</b><br /><small style={{ fontSize: 9.5 }}>Emergency &amp; Home Visit →</small></a>
        <a href="/fuel" style={{ padding: 10, background: '#111827', color: '#FACC15', borderRadius: 11, textAlign: 'center', textDecoration: 'none' }}><b>⛽ PETROL &amp; LPG GAS</b><br /><small style={{ fontSize: 9.5, color: '#CBD5E1' }}>15-Min Fuel &amp; Cylinder →</small></a>
      </div>
    </section>
  );
}
