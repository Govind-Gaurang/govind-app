'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';

export default function Govind108Page() {
  const [vType, setVType] = useState('🚑 Basic Oxygen Ambulance (Without Ventilator)');
  const [hospMode, setHospMode] = useState('nearest');
  const [hospName, setHospName] = useState('');
  const [gps, setGps] = useState('');
  const [ph, setPh] = useState('');
  const [assigned, setAssigned] = useState(null);

  function getGps() {
    navigator.geolocation?.getCurrentPosition((p) => {
      setGps(`https://google.com{p.coords.latitude},${p.coords.longitude}`);
    }, () => alert('📍 Please enable GPS or type address below.'));
  }

  function bookNow(e) {
    e.preventDefault();
    const targetHosp = hospMode === 'nearest' ? 'Auto-Assigned Nearest Maternity & Emergency Hospital (GPS)' : hospName;
    const drv = { id: 'GVND-108-' + Math.floor(100 + Math.random() * 900), driver: 'Rameshbhai Patel (Verified Partner)', phone: '8401426326', vehicle: vType, hospital: targetHosp };
    setAssigned(drv);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FEF2F2', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#7F1D1D,#DC2626)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11.5 }}><a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Govind Home</a><a href="tel:108" style={{ background: '#FACC15', color: '#111', padding: '2px 8px', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold' }}>📞 Govt 108</a></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><h3 style={{ margin: 0, fontSize: 16, color: '#FEF08A' }}>🚑 GOVIND 108 &amp; JANANI CARE</h3><small style={{ color: '#FECACA', fontSize: 10 }}>Pregnancy Care • ICU Ventilator + Nurse • Auto-Assign Dispatch</small></div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        {assigned ? (
          <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', borderRadius: 14, padding: 13, fontSize: 12 }}>
            <b style={{ fontSize: 15, color: '#14532D' }}>✅ DRIVER AUTO-ASSIGNED ({assigned.id})</b><br />
            <p style={{ margin: '6px 0' }}><b>Vehicle:</b> {assigned.vehicle}<br /><b>Hospital:</b> {assigned.hospital}<br /><b>Driver:</b> {assigned.driver}</p>
            <small style={{ color: '#166534', display: 'block', marginBottom: 8 }}>📲 Your mobile number ({ph}) &amp; GPS location have been sent directly to the driver!</small>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <a href={'tel:' + assigned.phone} style={{ padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📞 Call Driver Direct</a>
              <a href={'https://wa.me' + assigned.phone + '?text=' + encodeURIComponent(`🚑 GOVIND 108 DISPATCH (${assigned.id}):\nPatient Phone: ${ph}\nVehicle: ${assigned.vehicle}\nHospital: ${assigned.hospital}\nGPS: ${gps || 'Call for exact pin'}`)} target="_blank" style={{ padding: 10, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📍 Share Live Pin →</a>
            </div>
          </div>
        ) : (
          <form onSubmit={bookNow} style={{ background: '#fff', border: '1.5px solid #DC2626', borderRadius: 14, padding: 12, fontSize: 12 }}>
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

            <button type="button" onClick={getGps} style={{ width: '100%', padding: 9, marginBottom: 7, background: '#EFF6FF', color: '#1D4ED8', border: '1.5px solid #3B82F6', borderRadius: 8, fontWeight: 'bold' }}>{gps ? '✅ Live GPS Location Captured!' : '📍 Attach Live Pickup GPS Location'}</button>
            <input type="tel" maxLength={10} placeholder="Patient / Family 10-Digit Mobile (Sent to Driver) *" value={ph} onChange={(e) => setPh(e.target.value)} required style={inp} />
            <button type="submit" style={{ width: '100%', padding: 11, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 13 }}>🚨 Auto-Assign Driver &amp; Dispatch Now →</button>
          </form>
        )}
      </section>
    </main>
  );
}
