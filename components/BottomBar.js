'use client';
export default function BottomBar({ tab, setTab, cartCount }) {
  const nav = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'cats', icon: '🗂️', label: 'Categories' },
    { id: 'account', icon: '👤', label: 'Account' },
    { id: 'cart', icon: '🛒', label: `Cart${cartCount ? ` (${cartCount})` : ''}` }
  ];
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #E5E7EB', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '6px 0', zIndex: 50, boxShadow: '0 -2px 8px rgba(0,0,0,0.06)' }}>
      {nav.map((n) => (
        <button key={n.id} onClick={() => setTab(n.id)} style={{ background: 'none', border: 'none', color: tab === n.id ? '#2563EB' : '#4B5563', fontWeight: tab === n.id ? 'bold' : 'normal', fontSize: 11, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          <span>{n.label}</span>
        </button>
      ))}
    </div>
  );
}
