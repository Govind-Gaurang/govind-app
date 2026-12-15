'use client';
import GovindLogo from './GovindLogo';

export default function HomeHub({ onGps, onOtherLoc, gpsBusy, areaLabel }) {
  const comingSoonItems = [
    { icon: '🛒', title: 'Gujari & Local Mart', sub: '15-Min Delivery' },
    { icon: '🏛️', title: 'Govind Banq & Pay', sub: '0% Saving A/C' },
    { icon: '🏥', title: '108 & Doctor', sub: 'Emergency Care' },
    { icon: '🕉️', title: 'Astro Apna Govind', sub: 'AI Jyotish' },
    { icon: '📈', title: 'Share Market', sub: 'Live Updates' },
    { icon: '🌾', title: 'Farmer Mandi', sub: 'Direct Crop' }
  ];

  return (
    <section style={{ padding: '10px 12px 75px', fontSize: 12.5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: '1px dashed #94A3B8', borderRadius: 10, padding: '7px 10px', marginBottom: 8 }}>
        <b style={{ fontSize: 11.5 }}>📍 Active City: <span style={{ color: '#1D4ED8' }}>{areaLabel || 'Bhavnagar, Gujarat'}</span></b>
        <span style={{ background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 800 }}>● LIVE</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 6, marginBottom: 10 }}>
        <button type="button" onClick={onGps} style={{ padding: 8, background: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: 10, color: '#1D4ED8', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>
          📍 {gpsBusy ? 'Detecting GPS...' : 'Use Current GPS'}
        </button>
        <button type="button" onClick={onOtherLoc} style={{ padding: 8, background: '#fff', border: '1.5px solid #64748B', borderRadius: 10, color: '#0F172A', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>
          ✏️ Change City
        </button>
      </div>

      <a href="/rider" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FACC15', color: '#0F172A', padding: '13px 14px', borderRadius: 14, textDecoration: 'none', marginBottom: 10, border: '2px solid #0F172A', boxShadow: '0 3px 10px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <GovindLogo size={32} />
          <div>
            <b style={{ fontSize: 15, display: 'block' }}>🛵 RIDER GOVIND — Ride • Parcel • Truck</b>
            <small style={{ fontSize: 11, color: '#1E293B', fontWeight: 700 }}>Bike • Auto • Cab • Chhota Hathi • Heavy Truck (26–42T) →</small>
          </div>
        </div>
        <span style={{ fontSize: 24 }}>🚚</span>
      </a>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <a href="/tickets" style={{ padding: '12px 10px', background: '#0F172A', color: '#FACC15', borderRadius: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, border: '1.5px solid #38BDF8' }}>
          <span style={{ fontSize: 24 }}>✈️</span>
          <div>
            <b style={{ fontSize: 12.5, display: 'block' }}>GOVIND TRAVELS</b>
            <small style={{ fontSize: 10, color: '#CBD5E1' }}>Flight • Bus • Hotel →</small>
          </div>
        </a>

        <a href="/captain" style={{ padding: '12px 10px', background: '#14532D', color: '#fff', borderRadius: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, border: '1.5px solid #22C55E' }}>
          <span style={{ fontSize: 24 }}>🚘</span>
          <div>
            <b style={{ fontSize: 12.5, color: '#FACC15', display: 'block' }}>CAPTAIN GOVIND</b>
            <small style={{ fontSize: 10, color: '#DCFCE7' }}>0% Commission Partner →</small>
          </div>
        </a>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 14, padding: 11 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <b style={{ fontSize: 12, color: '#334155' }}>🚧 Upcoming Super App Modules</b>
          <span style={{ fontSize: 10, background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: 99, fontWeight: 800 }}>COMING SOON</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
          {comingSoonItems.map((item) => (
            <a key={item.title} href="/coming-soon" style={{ padding: '9px 8px', borderRadius: 10, border: '1px solid #E2E8F0', background: '#F8FAFC', textDecoration: 'none', color: '#0F172A', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <div>
                <b style={{ fontSize: 11, display: 'block' }}>{item.title}</b>
                <small style={{ fontSize: 9.5, color: '#B45309', fontWeight: 700 }}>🔒 Coming Soon</small>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
