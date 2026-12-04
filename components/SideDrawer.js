'use client';

export default function SideDrawer({ open, onClose, title = 'Govind', items = [] }) {
  if (!open) return null;

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 150, display: 'flex' }}>
      <style>{`@keyframes pulseBox { 0%, 100% { box-shadow: 0 0 6px #2563EB; border-color: #2563EB; } 50% { box-shadow: 0 0 16px #38BDF8; border-color: #0F172A; } }`}</style>
      <aside onClick={(e) => e.stopPropagation()} style={{ width: '78%', maxWidth: 310, background: '#fff', height: '100%', padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
        <div>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 10px', paddingBottom: 8, borderBottom: '1px solid #E2E8F0' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#111', color: '#FACC15', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 15 }}>G</span>
              <b style={{ fontSize: 16 }}>{title}</b>
            </span>
            <span onClick={onClose} style={{ fontSize: 20, padding: '0 6px', cursor: 'pointer' }}>✕</span>
          </p>
          {items.map((it, i) => (
            it.href ? (
              <a key={i} href={it.href} onClick={onClose} style={{ display: 'block', padding: '9px 6px', textDecoration: 'none', color: '#0F172A', fontSize: 13, fontWeight: '600', borderBottom: '1px solid #F1F5F9' }}>{it.icon} {it.label}</a>
            ) : (
              <div key={i} onClick={() => { it.onClick?.(); onClose(); }} style={{ padding: '9px 6px', color: '#0F172A', fontSize: 13, fontWeight: '600', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}>{it.icon} {it.label}</div>
            )
          ))}
        </div>

        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
          <a href="/partner" onClick={onClose} style={{ display: 'block', background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 12, textAlign: 'center', textDecoration: 'none', border: '2.5px solid #2563EB', animation: 'pulseBox 1.5s infinite' }}>
            <b style={{ fontSize: 13, display: 'block' }}>🛵 JOIN AS DELIVERY PARTNER</b>
            <small style={{ color: '#BAE6FD', fontSize: 10 }}>Weekly Payouts • Zero Joining Fee →</small>
          </a>
          <a href="/vendor" onClick={onClose} style={{ display: 'block', background: '#EFF6FF', color: '#0F172A', padding: 12, borderRadius: 12, textAlign: 'center', textDecoration: 'none', border: '2.5px solid #0F172A', animation: 'pulseBox 1.5s infinite' }}>
            <b style={{ fontSize: 13, display: 'block' }}>🏪 JOIN AS A SHOPKEEPER</b>
            <small style={{ color: '#1D4ED8', fontSize: 10, fontWeight: 'bold' }}>Sell All-India • B2B Brand Access →</small>
          </a>
        </div>
      </aside>
    </div>
  );
}
