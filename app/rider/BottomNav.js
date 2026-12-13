'use client';

const item = (on) => ({
  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 0',
  border: 0, background: 'none', color: on ? '#0F172A' : '#64748B', fontWeight: on ? 800 : 600, fontSize: 11, textDecoration: 'none', cursor: 'pointer'
});

export default function BottomNav({ tab, onTab }) {
  return (
    <nav aria-label="Main" style={{ background: '#fff', borderTop: '1px solid #E2E8F0', display: 'flex', paddingBottom: 'env(safe-area-inset-bottom)', flex: '0 0 auto' }}>
      <button type="button" style={item(tab === 'ride')} onClick={() => onTab('ride')}><span aria-hidden="true" style={{ fontSize: 19 }}>🏍️</span>Ride</button>
      <button type="button" style={item(tab === 'parcel')} onClick={() => onTab('parcel')}><span aria-hidden="true" style={{ fontSize: 19 }}>📦</span>Parcel</button>
      <button type="button" style={item(tab === 'truck')} onClick={() => onTab('truck')}><span aria-hidden="true" style={{ fontSize: 19 }}>🚚</span>Truck</button>
      <a href="/tickets" style={item(false)}><span aria-hidden="true" style={{ fontSize: 19 }}>✈️</span>Travel</a>
      <button type="button" style={item(tab === 'profile')} onClick={() => onTab('profile')}><span aria-hidden="true" style={{ fontSize: 19 }}>👤</span>Profile</button>
    </nav>
  );
}
