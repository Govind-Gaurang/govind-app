'use client';

import { useEffect, useState } from 'react';
import { C } from '../../lib/tiles/theme';

const inp = { width: '100%', padding: 11, borderRadius: 10, border: `1.5px solid ${C.line}`, fontSize: 14, boxSizing: 'border-box', marginTop: 4 };

export default function LocationHeader({ location, onLocationChange, profile, onProfileSaved }) {
  const [modal, setModal] = useState(null); // 'location' | 'profile' | null
  const [gpsBusy, setGpsBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [addrInput, setAddrInput] = useState(location?.address || '');
  const [cityInput, setCityInput] = useState(location?.city || '');
  const [pinInput, setPinInput] = useState(location?.pincode || '');

  const [phone, setPhone] = useState(profile?.phone?.slice(-10) || '');
  const [name, setName] = useState(profile?.full_name || '');
  const [buyerType, setBuyerType] = useState(profile?.buyer_type || 'HOMEOWNER');
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAddrInput(location?.address || '');
    setCityInput(location?.city || '');
    setPinInput(location?.pincode || '');
  }, [location]);

  useEffect(() => {
    if (profile) {
      setPhone(String(profile.phone || '').slice(-10));
      setName(profile.full_name || '');
      setBuyerType(profile.buyer_type || 'HOMEOWNER');
    }
  }, [profile]);

  function useCurrentGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErr('GPS is not supported on this device.');
      return;
    }
    setGpsBusy(true);
    setErr('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
          const r = await fetch(`/api/geo/reverse?lat=${lat}&lon=${lon}`);
          const d = await r.json();
          const addr = d?.displayName || d?.address || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
          const city = d?.city || d?.town || d?.district || 'Gujarat';
          const pincode = d?.pincode || '';
          const next = { address: addr, city, pincode, lat, lon };
          localStorage.setItem('govind_tiles_loc', JSON.stringify(next));
          onLocationChange(next);
          setModal(null);
        } catch {
          const next = { address: `${lat.toFixed(4)}, ${lon.toFixed(4)}`, city: 'Current GPS', pincode: '', lat, lon };
          localStorage.setItem('govind_tiles_loc', JSON.stringify(next));
          onLocationChange(next);
          setModal(null);
        } finally {
          setGpsBusy(false);
        }
      },
      () => {
        setGpsBusy(false);
        setErr('Please allow Location permission in Chrome or type address manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function saveManualLocation(e) {
    e.preventDefault();
    if (!addrInput.trim()) {
      setErr('Please enter your delivery site or home address.');
      return;
    }
    const next = {
      address: addrInput.trim(),
      city: cityInput.trim() || 'Gujarat',
      pincode: pinInput.trim(),
      lat: null,
      lon: null
    };
    localStorage.setItem('govind_tiles_loc', JSON.stringify(next));
    onLocationChange(next);
    setModal(null);
  }
  async function loadProfileAndOrders(rawPhone) {
    const clean = String(rawPhone || phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) return;
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`/api/tiles/profile?phone=${clean}`);
      const d = await r.json();
      if (d?.profile) {
        localStorage.setItem('govind_tiles_profile', JSON.stringify(d.profile));
        onProfileSaved(d.profile);
        setName(d.profile.full_name || '');
        setBuyerType(d.profile.buyer_type || 'HOMEOWNER');
        if (!location?.address && d.profile.default_address) {
          const loc = { address: d.profile.default_address, city: d.profile.city || '', pincode: d.profile.pincode || '', lat: d.profile.lat, lon: d.profile.lon };
          localStorage.setItem('govind_tiles_loc', JSON.stringify(loc));
          onLocationChange(loc);
        }
      }
      setOrders(d?.orders || []);
    } catch {}
    finally { setBusy(false); }
  }

  async function saveProfile(e) {
    e.preventDefault();
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !name.trim() || !addrInput.trim()) {
      setErr('10-digit Mobile, Name, and Address are required.');
      return;
    }
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const prevAddrs = Array.isArray(profile?.saved_addresses) ? profile.saved_addresses : [];
      const exists = prevAddrs.some((a) => a.address === addrInput.trim());
      const saved_addresses = exists ? prevAddrs : [{ label: 'Site / Home', address: addrInput.trim(), city: cityInput.trim(), pincode: pinInput.trim() }, ...prevAddrs].slice(0, 6);

      const r = await fetch('/api/tiles/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean,
          full_name: name.trim(),
          buyer_type: buyerType,
          default_address: addrInput.trim(),
          city: cityInput.trim(),
          pincode: pinInput.trim(),
          lat: location?.lat ?? null,
          lon: location?.lon ?? null,
          saved_addresses
        })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not save profile.');
      localStorage.setItem('govind_tiles_profile', JSON.stringify(d.profile));
      onProfileSaved(d.profile);
      const loc = { address: addrInput.trim(), city: cityInput.trim(), pincode: pinInput.trim(), lat: location?.lat ?? null, lon: location?.lon ?? null };
      localStorage.setItem('govind_tiles_loc', JSON.stringify(loc));
      onLocationChange(loc);
      setMsg('✅ Profile & Delivery Address Saved!');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px 4px', background: C.white }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0, flex: 1 }}>
          <div style={{ width: 38, height: 38, borderRadius: 99, background: C.red, color: '#fff', fontSize: 21, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>G</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900, letterSpacing: 0.2, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              MORBI TILES &amp; SANITARYWARE <span style={{ fontSize: 10.5, fontWeight: 700, color: C.sub }}>by Govind</span>
            </div>
            <button type="button" onClick={() => { setErr(''); setModal('location'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, border: 0, background: 'none', padding: 0, marginTop: 1, cursor: 'pointer', maxWidth: '100%' }}>
              <span style={{ color: C.red, fontSize: 13 }}>📍</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {location?.address ? location.address : 'Set Delivery Location (GPS / Address)'}
              </span>
              <span style={{ fontSize: 11, color: C.red, fontWeight: 900 }}>▾</span>
            </button>
          </div>
        </div>

        <button type="button" onClick={() => { setErr(''); setMsg(''); setModal('profile'); if (phone.length === 10) loadProfileAndOrders(phone); }}
          style={{ flexShrink: 0, padding: '7px 11px', borderRadius: 99, border: `1px solid ${C.line}`, background: profile ? C.soft : C.bg, color: profile ? C.red : C.ink, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
          👤 {profile?.full_name ? profile.full_name.split(' ')[0] : 'Profile'}
        </button>
      </div>
      {modal === 'location' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end' }} onClick={() => setModal(null)}>
          <div style={{ width: '100%', maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 16 }}>Select Delivery Site / Location</b>
              <button type="button" onClick={() => setModal(null)} style={{ border: 0, background: 'none', fontSize: 20 }}>✕</button>
            </div>

            <button type="button" disabled={gpsBusy} onClick={useCurrentGps}
              style={{ width: '100%', padding: 12, borderRadius: 12, border: `1.5px solid ${C.red}`, background: C.soft, color: C.red, fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
              {gpsBusy ? '📡 Detecting Exact GPS Location…' : '📍 Use My Current Location (GPS)'}
            </button>

            {Array.isArray(profile?.saved_addresses) && profile.saved_addresses.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <small style={{ fontWeight: 800, color: C.sub }}>SAVED ADDRESSES</small>
                {profile.saved_addresses.map((a, idx) => (
                  <button key={idx} type="button" onClick={() => {
                    const loc = { address: a.address, city: a.city || '', pincode: a.pincode || '', lat: null, lon: null };
                    localStorage.setItem('govind_tiles_loc', JSON.stringify(loc));
                    onLocationChange(loc);
                    setModal(null);
                  }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 10px', marginTop: 6, borderRadius: 10, border: `1px solid ${C.line}`, background: '#FAFAFA' }}>
                    <b style={{ fontSize: 13 }}>{a.address}</b>
                    {a.pincode && <span style={{ fontSize: 11.5, color: C.sub }}> • {a.pincode}</span>}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={saveManualLocation} style={{ marginTop: 12, display: 'grid', gap: 8 }}>
              <small style={{ fontWeight: 800, color: C.sub }}>OR ENTER SITE / HOME ADDRESS MANUALLY</small>
              <input value={addrInput} onChange={(e) => setAddrInput(e.target.value)} placeholder="Plot / House No, Society, Road, Area *" style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder="City (e.g. Bhavnagar)" style={inp} />
                <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Pincode (e.g. 364001)" style={inp} />
              </div>
              {err && <p style={{ color: C.red, fontSize: 12.5, margin: 0 }}>{err}</p>}
              <button type="submit" style={{ padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 800, fontSize: 14 }}>Confirm Delivery Location</button>
            </form>
          </div>
        </div>
      )}

      {modal === 'profile' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end' }} onClick={() => setModal(null)}>
          <div style={{ width: '100%', maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: '20px 20px 0 0', padding: 16, maxHeight: '88dvh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 16 }}>👤 Buyer Profile &amp; My Orders</b>
              <button type="button" onClick={() => setModal(null)} style={{ border: 0, background: 'none', fontSize: 20 }}>✕</button>
            </div>

            <form onSubmit={saveProfile} style={{ display: 'grid', gap: 9 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="tel" inputMode="numeric" placeholder="10-digit Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inp, marginTop: 0, flex: 1 }} />
                <button type="button" onClick={() => loadProfileAndOrders(phone)} style={{ padding: '0 14px', borderRadius: 10, border: `1px solid ${C.ink}`, background: '#fff', fontWeight: 800, fontSize: 12.5 }}>Load</button>
              </div>
              <input placeholder="Your Full Name / Firm Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
              <select value={buyerType} onChange={(e) => setBuyerType(e.target.value)} style={inp}>
                <option value="HOMEOWNER">Homeowner (ઘર માટે)</option>
                <option value="BUILDER">Builder / Contractor</option>
                <option value="DEALER">Tiles Dealer / Showroom</option>
              </select>
              <input placeholder="Default Delivery Address *" value={addrInput} onChange={(e) => setAddrInput(e.target.value)} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input placeholder="City" value={cityInput} onChange={(e) => setCityInput(e.target.value)} style={inp} />
                <input placeholder="Pincode" value={pinInput} onChange={(e) => setPinInput(e.target.value)} style={inp} />
              </div>
              {err && <p style={{ color: C.red, fontSize: 12.5, margin: 0 }}>{err}</p>}
              {msg && <p style={{ color: C.green, fontSize: 12.5, fontWeight: 700, margin: 0 }}>{msg}</p>}
              <button type="submit" disabled={busy} style={{ padding: 13, borderRadius: 12, border: 0, background: C.ink, color: C.gold, fontWeight: 900, fontSize: 14 }}>
                {busy ? 'Saving…' : 'Save Profile & Address'}
              </button>
            </form>

            {orders.length > 0 && (
              <div style={{ marginTop: 16, borderTop: `1px solid ${C.line}`, paddingTop: 12 }}>
                <b style={{ fontSize: 14 }}>My Morbi Orders ({orders.length})</b>
                {orders.map((o) => (
                  <div key={o.id} style={{ padding: '10px 0', borderBottom: `1px solid ${C.line}`, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <b>{o.product?.name} ({o.boxes} Boxes)</b>
                      <span style={{ fontWeight: 800, color: C.red }}>{o.status}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.sub }}>
                      ₹{Number(o.subtotal_inr || 0).toLocaleString('en-IN')} • {o.total_weight_kg} kg • {o.factory?.business_name}
                    </div>
                    <div style={{ fontSize: 11.5, color: C.sub }}>📍 {o.drop_address}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
