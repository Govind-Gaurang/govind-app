'use client';

export default function HomeHub({ cat, setCat, fCats, fShops, onAllCats, onGps }) {
  function detect() {
    navigator.geolocation?.getCurrentPosition(async (p) => {
      const d = await (await fetch(`https://openstreetmap.org{p.coords.latitude}&lon=${p.coords.longitude}`)).json();
      if (d.address?.postcode) onGps(d.address.postcode);
    });
  }

  return (
    <section style={{ padding: 12 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 11, borderRadius: 14, border: '2px solid #FACC15', marginBottom: 8 }}>
        <a href="/bank?t=bank" style={{ display: 'block', background: '#16A34A', color: '#fff', padding: '7px 8px', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 12, marginBottom: 7 }}>🏦 Open 0% Govind Bank A/C &amp; ATM Card →</a>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, textAlign: 'center' }}>
          <a href="/bank?t=pay" style={{ background: '#1E293B', color: '#fff', padding: '7px 2px', borderRadius: 9, textDecoration: 'none', border: '1px solid #38BDF8' }}><span style={{ fontSize: 16, display: 'block' }}>📷</span><b style={{ fontSize: 9.5 }}>Scan &amp; Pay</b></a>
          <a href="/bank?t=pay" style={{ background: '#1E293B', color: '#fff', padding: '7px 2px', borderRadius: 9, textDecoration: 'none', border: '1px solid #38BDF8' }}><span style={{ fontSize: 16, display: 'block' }}>💸</span><b style={{ fontSize: 9.5 }}>Send / Bills</b></a>
          <a href="/bank?t=bank" style={{ background: '#1E293B', color: '#FACC15', padding: '7px 2px', borderRadius: 9, textDecoration: 'none', border: '1px solid #FACC15' }}><span style={{ fontSize: 16, display: 'block' }}>🏦</span><b style={{ fontSize: 9.5 }}>My Bank A/C</b></a>
          <a href="/bank?t=loan" style={{ background: '#1E293B', color: '#4ADE80', padding: '7px 2px', borderRadius: 9, textDecoration: 'none', border: '1px solid #4ADE80' }}><span style={{ fontSize: 16, display: 'block' }}>💰</span><b style={{ fontSize: 9.5 }}>Agent &amp; Loan</b></a>
        </div>
      </div>

      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 8px' }}>
        <a href="/vendor" style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 8, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#111' }}>🏪 Add Shop (Max MRP) →</a>
        <a href="/partner" style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 8, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#111' }}>🤝 Govind Partner →</a>
      </p>

      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services <small style={{ color: '#16A34A' }}>(🛡️ MRP &amp; ≤15% Cap)</small></b><span onClick={onAllCats} style={{ color: '#0284C7', fontSize: 12 }}>All →</span></p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {fCats.slice(0, 6).map((c) => (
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

      <a href="/bank?t=fuel" style={{ display: 'block', background: 'linear-gradient(135deg,#9A3412,#EA580C)', color: '#fff', padding: 10, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginTop: 6 }}>
        <b style={{ fontSize: 13, display: 'block' }}>⛽ GOVIND PETROLEUM &amp; DIESEL SOS</b>
        <small style={{ fontSize: 10, color: '#FEF08A' }}>24×7 Emergency Road Rescue &amp; Home Fuel Delivery →</small>
      </a>
    </section>
  );
}
