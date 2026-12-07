'use client';
import { useState, useEffect } from 'react';
import GovindLogo from './GovindLogo';

export default function HomeHub({ cat, setCat, fCats, fShops, onAllCats, onGps, onOtherLoc, gpsBusy, areaLabel, mapUrl }) {
  const [pinned, setPinned] = useState([]);
  const [svcQ, setSvcQ] = useState('');

  useEffect(() => {
    try { setPinned(JSON.parse(localStorage.getItem('govind_pinned_apps') || '[]')); } catch {}
  }, []);

  function restorePinned() {
    localStorage.removeItem('govind_pinned_apps');
    setPinned([]);
  }

  const matchedServices = svcQ.trim()
    ? fCats.filter((c) => `${c.name_en || ''} ${c.name_gu || ''} ${c.name_hi || ''}`.toLowerCase().includes(svcQ.toLowerCase()))
    : [];
  return (
    <section style={{ padding: '7px 10px 65px', fontSize: 12 }}>
      <style>{`@keyframes bankRtl { 0% { transform: translateX(30%); } 100% { transform: translateX(-100%); } }`}</style>

      <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
        <a href="/mart?mode=scan" style={{ flex: 1, padding: '7px 6px', background: '#0F172A', color: '#FACC15', border: '1.5px solid #FACC15', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 10.5 }}>📷 Scan Agent / Delivery QR</a>
        <a href="/mart?mode=bazar" style={{ padding: '7px 9px', background: '#16A34A', color: '#fff', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 10.5 }}>🛍️ चलो बाज़ार चलते हैं!</a>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <b style={{ fontSize: 11.5 }}>Services (🛡️ MRP &amp; ≤15% Cap)</b>
        <span onClick={onAllCats} style={{ color: '#1E3A8A', fontWeight: 'bold', cursor: 'pointer', fontSize: 11 }}>All ({fCats.length}) →</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, marginBottom: 5 }}>
        {fCats.slice(0, 8).map((c) => (
          <div key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: '5px 3px', borderRadius: 9, border: cat === c.name_en ? '2px solid #16A34A' : '1px solid #E2E8F0', background: cat === c.name_en ? '#DCFCE7' : '#fff', textAlign: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: 17, display: 'block', lineHeight: 1.1 }}>{c.icon || '🛍️'}</span>
            <b style={{ fontSize: 9 }}>{c.name_en}</b>
          </div>
        ))}
      </div>

      <input placeholder="🔍 Search Your Service (Men Clothes, Salon, Mechanic, 105+...)" value={svcQ} onChange={(e) => setSvcQ(e.target.value)} style={{ width: '100%', padding: '5px 9px', marginBottom: 6, borderRadius: 8, border: '1px solid #94A3B8', fontSize: 10.5, background: '#fff', boxSizing: 'border-box' }} />

      {svcQ.trim() && (
        <div style={{ background: '#EFF6FF', border: '1px solid #93C5FD', borderRadius: 9, padding: 6, marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <b style={{ fontSize: 10.5, color: '#1E3A8A' }}>⚡ Matching Services ({matchedServices.length})</b>
            <span onClick={() => setSvcQ('')} style={{ fontSize: 9.5, cursor: 'pointer', color: '#DC2626', fontWeight: 'bold' }}>✕ Close</span>
          </div>
          {matchedServices.length === 0 ? (
            <a href={'/mart?cat=' + encodeURIComponent(svcQ.trim())} style={{ display: 'block', padding: 6, background: '#2563EB', color: '#fff', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 10.5 }}>🔍 View Only &quot;{svcQ.trim()}&quot; in {areaLabel || 'Your City'} →</a>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
              {matchedServices.slice(0, 9).map((s) => (
                <a key={s.id} href={'/mart?cat=' + encodeURIComponent(s.name_en)} style={{ background: '#fff', border: '1px solid #BFDBFE', borderRadius: 7, padding: 5, textAlign: 'center', textDecoration: 'none', color: '#0F172A' }}>
                  <span style={{ fontSize: 15 }}>{s.icon || '🛠️'}</span><br />
                  <b style={{ fontSize: 9 }}>{s.name_en}</b>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {cat ? (
        <div style={{ background: '#F0FDF4', border: '1.5px solid #16A34A', borderRadius: 10, padding: 7, marginBottom: 6 }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 5px' }}>
            <b style={{ color: '#14532D', fontSize: 11 }}>⚡ Only {cat} in {areaLabel || 'Your City'} (Nearest First)</b>
            <span onClick={() => setCat('')} style={{ fontSize: 9.5, background: '#fff', padding: '1px 6px', borderRadius: 5, border: '1px solid #86EFAC', cursor: 'pointer' }}>✕ Clear</span>
          </p>
          <a href={'/mart?cat=' + encodeURIComponent(cat)} style={{ display: 'block', padding: 7, background: '#16A34A', color: '#fff', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🚀 Open Only {cat} (15-Min Local) →</a>
        </div>
      ) : null}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: '1px dashed #94A3B8', borderRadius: 9, padding: '5px 8px', marginBottom: 6 }}>
        <b style={{ fontSize: 10.5 }}>📍 Active City: <span style={{ color: '#1D4ED8' }}>{areaLabel || 'Bhavnagar'}</span> • 15-Min Delivery</b>
        <a href="/mart" style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 6, textDecoration: 'none', fontSize: 9.5, fontWeight: 'bold' }}>Explore All →</a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 5, marginBottom: 6 }}>
        <button type="button" onClick={onGps} style={{ padding: 6, background: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: 9, color: '#1D4ED8', fontWeight: 'bold', fontSize: 10 }}>📍 {gpsBusy ? 'Detecting GPS...' : 'Use My Current Location'}</button>
        <button type="button" onClick={onOtherLoc} style={{ padding: 6, background: '#fff', border: '1.5px solid #64748B', borderRadius: 9, color: '#0F172A', fontWeight: 'bold', fontSize: 10 }}>✏️ Use Other Location</button>
      </div>

      {!pinned.includes('ride_apna_govind') && (
        <a href="/ride" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FACC15', color: '#111', padding: '6px 9px', borderRadius: 10, textDecoration: 'none', marginBottom: 6, border: '1.5px solid #111' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <GovindLogo size={24} />
            <div><b style={{ fontSize: 11 }}>🛵 RIDE APNA GOVIND — Bike • Fuel/LPG • Auto</b><br /><small style={{ fontSize: 9 }}>0% Commission • Laundry &amp; Home Tiffin →</small></div>
          </div>
          <span style={{ fontSize: 19 }}>🛵</span>
        </a>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: pinned.includes('book_apna_govind') ? '1fr' : '1fr 1fr', gap: 5, marginBottom: 6 }}>
        <a href="/astro" style={{ padding: '7px 6px', background: 'linear-gradient(135deg,#4C1D95,#6D28D9)', color: '#fff', borderRadius: 10, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, border: '1px solid #FACC15' }}>
          <GovindLogo size={20} />
          <div><b style={{ color: '#FACC15', fontSize: 9.5 }}>🕉️ ASTRO APNA GOVIND</b><br /><small style={{ fontSize: 8 }}>AI Jyotish, Kundli &amp; Love →</small></div>
        </a>
        {!pinned.includes('book_apna_govind') && (
          <a href="/tickets" style={{ padding: '7px 6px', background: '#111827', color: '#FACC15', borderRadius: 10, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, border: '1px solid #38BDF8' }}>
            <GovindLogo size={20} />
            <div><b style={{ fontSize: 9.5 }}>✈️ BOOK APNA GOVIND</b><br /><small style={{ fontSize: 8, color: '#CBD5E1' }}>Book your flight, bus, hotel →</small></div>
          </a>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 6 }}>
        <a href="/stocks" style={{ padding: '6px 4px', background: '#0F172A', border: '1px solid #38BDF8', borderRadius: 9, textDecoration: 'none', color: '#FACC15', fontWeight: 'bold', fontSize: 9.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><GovindLogo size={16} /> 📈 Share Market Apna Govind</a>
        <a href="/ambulance" style={{ padding: '6px 4px', background: '#DC2626', color: '#fff', borderRadius: 9, textDecoration: 'none', fontWeight: 'bold', fontSize: 9.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><GovindLogo size={16} /> 🏥 GOVIND 108 &amp; DR →</a>
      </div>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 11, padding: '6px 8px', border: '1.5px solid #FACC15' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, marginBottom: 4 }}>
          <GovindLogo size={16} /><b style={{ color: '#FACC15', fontSize: 10 }}>🏛️ GOVIND BANQ — 0% SAVING ACCOUNT</b>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 4 }}>
          <a href="/bank" style={{ padding: '6px 4px', background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><GovindLogo size={16} /> My Bank A/C</a>
          <a href="/pay" style={{ padding: '6px 4px', background: '#0284C7', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><GovindLogo size={16} /> Govind Pay</a>
        </div>
        <div style={{ background: '#1E293B', borderRadius: 5, padding: '2px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', color: '#FEF08A', fontSize: 9, fontWeight: 'bold', animation: 'bankRtl 14s linear infinite' }}>🏠 अब घर बैठे GOVIND BANQ में Cash Deposit या Cash Withdrawal करें — 0% Balance A/C • Instant UPI</span>
        </div>
      </div>

      {pinned.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: 5 }}>
          <button type="button" onClick={restorePinned} style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: 9.5, textDecoration: 'underline', cursor: 'pointer' }}>↺ Show Pinned Shortcuts ({pinned.length})</button>
        </div>
      )}
    </section>
  );
}
