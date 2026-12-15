export default function ComingSoonPage() {
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ background: '#fff', border: '2px solid #0F172A', borderRadius: 20, padding: 24, textAlign: 'center', width: '100%' }}>
        <div style={{ fontSize: 54 }}>🚧</div>
        <span style={{ background: '#FEF3C7', color: '#92400E', padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>COMING SOON</span>
        <h1 style={{ fontSize: 22, margin: '10px 0 6px', color: '#0F172A' }}>Launching Very Soon!</h1>
        <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, margin: '0 0 18px' }}>
          We are upgrading this service for your city. Explore our live <b>Rider Govind</b>, <b>Govind Travels</b>, and <b>Captain Govind</b> apps right now:
        </p>
        <div style={{ display: 'grid', gap: 8 }}>
          <a href="/rider" style={{ padding: 13, borderRadius: 12, background: '#FACC15', color: '#0F172A', fontWeight: 900, textDecoration: 'none' }}>🛵 Open Rider Govind (Ride • Parcel • Truck) →</a>
          <a href="/tickets" style={{ padding: 13, borderRadius: 12, background: '#0F172A', color: '#FACC15', fontWeight: 900, textDecoration: 'none' }}>✈️ Open Govind Travels (Flight • Bus • Hotel) →</a>
          <a href="/captain" style={{ padding: 13, borderRadius: 12, background: '#16A34A', color: '#fff', fontWeight: 900, textDecoration: 'none' }}>🚘 Open Captain Govind (0% Commission) →</a>
        </div>
      </div>
    </main>
  );
}
