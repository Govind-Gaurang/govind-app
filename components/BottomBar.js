'use client';

export default function BottomBar({ tab, setTab, cartCount = 0 }) {
  const tabs = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'cats', icon: '🗂️', label: 'Categories' },
    { id: 'account', icon: '👤', label: 'Account' },
    { id: 'cart', icon: '🛒', label: cartCount > 0 ? `Cart (${cartCount})` : 'Cart' }
  ];

  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #CBD5E1', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '6px 0', textAlign: 'center', fontSize: 11, zIndex: 60 }}>
      {tabs.map((t) => (
        <div key={t.id} onClick={() => setTab(t.id)} style={{ color: tab === t.id ? '#1D4ED8' : '#475569', fontWeight: tab === t.id ? 'bold' : 'normal', cursor: 'pointer' }}>
          <span style={{ fontSize: 18, display: 'block' }}>{t.icon}</span>
          {t.label}
        </div>
      ))}
    </nav>
  );
}
