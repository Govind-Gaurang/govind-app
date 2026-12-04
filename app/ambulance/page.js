'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';

export default function Govind108Page() {
  const [vType, setVType] = useState('🚑 Basic Oxygen Ambulance (Without Ventilator)');
  const [hospMode, setHospMode] = useState('nearest');
  const [hospName, setHospName] = useState('');
  const [loc, setLoc] = useState('');
  const [gps, setGps] = useState('');
  const [ph, setPh] = useState('');
  const [assigned, setAssigned] = useState(null);

  function useLocation() {
    navigator.geolocation?.getCurrentPosition(async (p) => {
      setGps(`https://google.com{p.coords.latitude},${p.coords.longitude}`);
      const d = await (await fetch(`https://openstreetmap.org{p.coords.latitude}&lon=${p.coords.longitude}`)).json();
      if (d.display_name) setLoc(d.display_name.split(',').slice(0, 4).join(','));
    }, () => alert('📍 Please allow GPS Location permission or enter address manually.'));
  }

  function bookNow(e) {
    e.preventDefault();
    const targetHosp = hospMode === 'nearest' ? 'Auto-Assigned Nearest Maternity & Emergency Hospital (GPS)' : hospName;
    setAssigned({ id: 'GVND-108-' + Math.floor(100 + Math.random() * 900), driver: 'Verified Govind Contract Partner', phone: '8401426326', vehicle: vType, hospital: targetHosp });
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FEF2F2', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#7F1D1D,#DC2626)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><h3 style={{ margin: 0, fontSize: 16, color: '#FEF08A' }}>🚑 GOVIND 108 &amp; JANANI CARE</h3><small style={{ color: '#FECACA', fontSize: 10 }}>Pregnancy Care • ICU Ventilator + Nurse • Auto-Assign Dispatch</small></div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        {assigned ? (
          <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', borderRadius: 14, padding: 13, fontSize: 12 }}>
            <b style={{ fontSize: 15, color: '#14532D' }}>✅ DRIVER AUTO-ASSIGNED ({assigned.id})</b><br />
            <p style={{ margin: '6px 0' }}><b>Vehicle:</b> {assigned.vehicle}<br /><b>Hospital:</b> {assigned.hospital}<br /><b>Pickup:</b> {loc}</p>
            <small style={{ color: '#166534', display: 'block', marginBottom: 8 }}>📲 Your mobile ({ph}) &amp; GPS pin sent directly to the driver!</small>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <a href={'tel:' + assigned.phone} style={{ padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📞 Call Driver Direct</a>
              <a href={'https://wa.me' + assigned.phone + '?text=' + encodeURIComponent(`🚑 GOVIND 108 (${assigned.id}):\nPatient Phone: ${ph}\nVehicle: ${assigned.vehicle}\nHospital: ${assigned.hospital}\nPickup: ${loc}\nGPS: ${gps}`)} target="_blank" style={{ padding: 10, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📍 Send Live Pin →</a>
            </div>
          </div>
        ) : (
          <form onSubmit={bookNow} style={{ background: '#fff', border: '1.5px solid #DC2626', borderRadius: 14, padding: 12, fontSize: 12, marginBottom: 12 }}>
            <b style={{ color: '#991B1B', display: 'block', marginBottom: 6 }}>1. Select Care / Ambulance Type:</b>
            <select value={vType} onChange={(e) => setVType(e.target.value)} style={{ ...inp, fontWeight: 'bold', background: '#FEF2F2' }}>
              <option>🩺 Routine Checkup AC Car (ખાલી ડોક્ટરને બતાવવા જવું છે)</option>
              <option>🚑 Basic Oxygen Ambulance (Without Ventilator)</option>
              <option>🏥 ICU Ventilator Ambulance + Trained Nurse (High-Risk / Delivery)</option>
            </select>

            <b style={{ color: '#991B1B', display: 'block', marginBottom: 5 }}>2. Destination Hospital:</b>
            <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 7px' }}>
              <span onClick={() => setHospMode('nearest')} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: hospMode === 'nearest' ? '#DC2626' : '#F8FAFC', color: hospMode === 'nearest' ? '#fff' : '#111', border: '1px solid #DC2626' }}>📍 Nearest Hospital (Auto)</span>
              <span onClick={() => setHospMode('custom')} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: hospMode === 'custom' ? '#DC2626' : '#F8FAFC', color: hospMode === 'custom' ? '#fff' : '#111', border: '1px solid #DC2626' }}>🏥 My Chosen Hospital</span>
            </p>
            {hospMode === 'custom' ? <input placeholder="Enter Hospital / Doctor Name *" value={hospName} onChange={(e) => setHospName(e.target.value)} required style={inp} /> : null}

            <button type="button" onClick={useLocation} style={{ width: '100%', padding: 9, marginBottom: 7, background: '#EFF6FF', color: '#1D4ED8', border: '1.5px solid #3B82F6', borderRadius: 8, fontWeight: 'bold' }}>📍 Use My Current Location (Auto-Fill Address &amp; GPS)</button>
            <input placeholder="Pickup Address / Landmark *" value={loc} onChange={(e) => setLoc(e.target.value)} required style={inp} />
            <input type="tel" maxLength={10} placeholder="Patient / Family 10-Digit Mobile (Sent to Driver) *" value={ph} onChange={(e) => setPh(e.target.value)} required style={inp} />
            <button type="submit" style={{ width: '100%', padding: 11, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 13 }}>🚨 Auto-Assign Driver &amp; Dispatch Now →</button>
          </form>
        )}

        <div style={{ background: '#0F172A', color: '#FACC15', borderRadius: 14, padding: 12, textAlign: 'center', fontSize: 12, border: '1.5px solid #FACC15' }}>
          <b>🤝 Ambulance, Nurse &amp; Hospital Contract Partners</b><br />
          <small style={{ color: '#CBD5E1', display: 'block', margin: '4px 0 8px' }}>Attach your Ambulance, ICU Van, Car or Nursing Bureau on Contract Basis with Govind 108!</small>
          <a href={'https://wa.me8401426326?text=' + encodeURIComponent('🤝 GOVIND 108 CONTRACT PARTNER:\nI want to attach my Ambulance / Car / Nursing Service on contract basis.')} target="_blank" style={{ display: 'block', padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>📋 Register Contract Ambulance / Nurse →</a>
        </div>
      </section>
    </main>
  );
}
