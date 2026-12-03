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
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 8px' }}>
        <a href="/vendor" style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 9, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#111' }}>🏪 Add Shop / Pump →</a>
        <a href="/partner" style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 9, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11, textDecoration: 'none', color: '#111' }}>🤝 Govind Partner →</a>
      </p>

      <a href="/bank" style={{ display: 'block', background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 12, borderRadius: 14, textAlign: 'center', textDecoration: 'none', border: '2px solid #FACC15', marginBottom: 10 }}>
        <b style={{ fontSize: 14, display: 'block' }}>🏦 GOVIND BANK, PAY &amp; LOAN (ALL INDIA)</b>
        <small style={{ fontSize: 10, color: '#BAE6FD' }}>Zero-Balance A/C • Doorstep Cash • Instant Loan • UPI Bills →</small>
      </a>

      <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services</b><span onClick={onAllCats} style={{ color: '#0284C7', fontSize: 12 }}>All →</span></p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {fCats.slice(0, 6).map((c) => (
          <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', background: cat === c.name_en ? '#FEF08A' : '#fff', textAlign: 'center' }}>
            <span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span>
            <b style={{ fontSize: 10 }}>{c.name_en}</b>
          </div>
        ))}
      </div>

      <h4 style={{ margin: '12px 0 6px', fontSize: 13 }}>🏪 Stores &amp; Agents ({fShops.length})</h4>
      {fShops.length === 0 ? (
        <div onClick={detect} style={{ background: '#EFF6FF', border: '1.5px solid #3B82F6', padding: 12, borderRadius: 12, textAlign: 'center', marginBottom: 8 }}>
          <b style={{ color: '#1D4ED8', fontSize: 12.5 }}>📍 Use My Current Location</b><br />
          <small style={{ color: '#475569', fontSize: 10.5 }}>Tap to auto-detect Pincode &amp; find nearby Milk, Petrol &amp; Shops</small>
        </div>
      ) : fShops.map((s) => (
        <div key={s.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 11, padding: 9, marginBottom: 6, fontSize: 12 }}>
          <b>{s.shop_name_en}</b> • <small>{s.category_name}</small><br />
          <small style={{ color: '#475569' }}>📍 {s.area_text} ({s.pincode})</small>
        </div>
      ))}

      <a href="/bank?t=fuel" style={{ display: 'block', background: 'linear-gradient(135deg,#9A3412,#EA580C)', color: '#fff', padding: 11, borderRadius: 12, textAlign: 'center', textDecoration: 'none', marginTop: 6 }}>
        <b style={{ fontSize: 13, display: 'block' }}>⛽ GOVIND PETROLEUM &amp; DIESEL SOS</b>
        <small style={{ fontSize: 10, color: '#FEF08A' }}>24×7 Emergency Road Rescue &amp; Home Fuel Delivery →</small>
      </a>
    </section>
  );
}
