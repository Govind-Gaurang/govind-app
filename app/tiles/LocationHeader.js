'use client';

import { useEffect, useState } from 'react';
import { C } from '../../lib/tiles/theme';

const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 13.5, boxSizing: 'border-box', marginTop: 4 };

export default function LocationHeader({ location, onLocationChange, profile, onProfileSaved }) {
  const [locModal, setLocModal] = useState(false);
  const [profModal, setProfModal] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [manualText, setManualText] = useState('');

  const [name, setName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(String(profile?.phone || '').slice(-10));
  const [buyerType, setBuyerType] = useState(profile?.buyer_type || 'HOMEOWNER');
  const [gstin, setGstin] = useState(profile?.gstin || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!location && typeof navigator !== 'undefined' && navigator.geolocation) {
      detectGps();
    }
  });

  async function detectGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocModal(true);
      return;
    }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch(`/api/geo/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          const d = await r.json();
          const next = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            city: d?.city || d?.town || d?.village || 'Detected Location',
            state: d?.state || 'Gujarat',
            pincode: d?.pincode || '',
            address: d?.displayName || `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`
          };
          onLocationChange(next);
          localStorage.setItem('govind_tiles_loc', JSON.stringify(next));
          setLocModal(false);
        } catch {
          setLocModal(true);
        } finally {
          setGpsBusy(false);
        }
      },
      () => {
        setGpsBusy(false);
        setLocModal(true);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  }

  function applyManual(e) {
    e.preventDefault();
    if (!manualText.trim()) return;
    const match = manualText.match(/\b\d{6}\b/);
    const pin = match ? match.at(0) : '';
    const next = {
      city: manualText.trim(),
      state: 'India',
      pincode: pin,
      address: manualText.trim()
    };
    onLocationChange(next);
    localStorage.setItem('govind_tiles_loc', JSON.stringify(next));
    setLocModal(false);
  }

  async function saveProfile(e) {
    e.preventDefault();
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !name.trim()) return;
    setSaving(true);
    try {
      const r = await fetch('/api/tiles/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean,
          full_name: name.trim(),
          buyer_type: buyerType,
          gstin: gstin.trim(),
          default_city: location?.city || '',
          default_pincode: location?.pincode || '',
          default_address: location?.address || ''
        })
      });
      const d = await r.json();
      if (r.ok && d.profile) {
        onProfileSaved(d.profile);
        localStorage.setItem('govind_tiles_profile', JSON.stringify(d.profile));
        setProfModal(false);
      }
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px 4px', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
          <a href="/" aria-label="Home" style={{ width: 32, height: 32, borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 16, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>←</a>
          <button type="button" onClick={() => setLocModal(true)} style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {gpsBusy ? 'Detecting GPS…' : (location?.city || 'Set Delivery City')} ▾
            </div>
            <div style={{ fontSize: 10.5, color: C.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160 }}>
              {location?.address || 'Morbi Direct Truck Delivery'}
            </div>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <a href="/tiles/3d-showroom" style={{ padding: '6px 9px', borderRadius: 99, background: C.red, color: '#fff', fontSize: 11, fontWeight: 800, textDecoration: 'none' }}>3D Showroom</a>
          <button type="button" onClick={() => setProfModal(true)}
            style={{ width: 32, height: 32, borderRadius: 99, border: `1.5px solid ${C.line}`, background: profile ? C.ink : '#F8FAFC', color: profile ? '#FACC15' : C.ink, fontSize: 12, fontWeight: 900, cursor: 'pointer' }}>
            {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : 'ID'}
          </button>
        </div>
      </div>

      {locModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ width: '100%', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 16 }}>Delivery City / Site Location</b>
              <button type="button" onClick={() => setLocModal(false)} style={{ border: 0, background: '#F1F5F9', borderRadius: 99, width: 30, height: 30, fontWeight: 800 }}>✕</button>
            </div>
            <button type="button" onClick={detectGps} disabled={gpsBusy}
              style={{ width: '100%', padding: 12, borderRadius: 12, border: `1.5px solid ${C.red}`, background: C.soft, color: C.red, fontWeight: 800, fontSize: 13.5, marginBottom: 12 }}>
              {gpsBusy ? 'Detecting Live GPS…' : 'Use My Live GPS Location'}
            </button>
            <form onSubmit={applyManual} style={{ display: 'grid', gap: 8 }}>
              <input placeholder="Enter City, Taluka or 6-digit Pincode (e.g. Ahmedabad 380015)" value={manualText} onChange={(e) => setManualText(e.target.value)} style={inp} />
              <button type="submit" style={{ padding: 12, borderRadius: 12, border: 0, background: C.ink, color: '#FACC15', fontWeight: 900, fontSize: 14 }}>Confirm Location</button>
            </form>
          </div>
        </div>
      )}

      {profModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end' }}>
          <form onSubmit={saveProfile} style={{ width: '100%', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 18, display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 16 }}>Buyer / Dealer Profile</b>
              <button type="button" onClick={() => setProfModal(false)} style={{ border: 0, background: '#F1F5F9', borderRadius: 99, width: 30, height: 30, fontWeight: 800 }}>✕</button>
            </div>
            <input required placeholder="Full Name / Firm Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
            <input required type="tel" inputMode="numeric" placeholder="10-digit Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
            <select value={buyerType} onChange={(e) => setBuyerType(e.target.value)} style={inp}>
              <option value="HOMEOWNER">Homeowner (Direct Buyer)</option>
              <option value="DEALER">Tile Dealer / Showroom</option>
              <option value="BUILDER">Builder / Architect</option>
            </select>
            <input placeholder="GSTIN (Optional for Tax Invoice)" value={gstin} onChange={(e) => setGstin(e.target.value)} style={inp} />
            <button type="submit" disabled={saving} style={{ padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14 }}>
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
