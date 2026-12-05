'use client';
import { useState } from 'react';

export default function CaptainModePanel({ activeRide, onVerifyOtp }) {
  const [driverName, setDriverName] = useState('');
  const [mobile, setMobile] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [plan, setPlan] = useState('🛺 Auto 1-Day Unlimited (₹49)');
  const [online, setOnline] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  async function activatePass() {
    const res = await (await fetch('/api/ride', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'captain_recharge', driverName, vehicleNo, plan })
    })).json();
    if (!res.ok) return alert('⚠️ ' + res.msg);
    setOnline(true);
    alert(res.msg);
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11 }}>
      <b style={{ color: '#14532D', fontSize: 13 }}>🛺 Captain Partner Mode (0% Commission • 100% Profit Yours!)</b>
      <small style={{ display: 'block', color: '#475569', fontSize: 10.5, margin: '3px 0 8px' }}>No commission cut! Just recharge daily/weekly pass &amp; keep full customer fare.</small>
      <input placeholder="Captain Full Name *" value={driverName} onChange={(e) => setDriverName(e.target.value)} style={inp} />
      <input type="tel" maxLength={10} placeholder="10-Digit Mobile Number *" value={mobile} onChange={(e) => setMobile(e.target.value)} style={inp} />
      <input placeholder="Vehicle Number (e.g. GJ-04-AB-1234) *" value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())} style={inp} />
      <select value={plan} onChange={(e) => setPlan(e.target.value)} style={inp}>
        <option>🏍️ Bike 1-Day Unlimited Pass (₹29)</option>
        <option>🏍️ Bike 7-Day Pass (₹179) | 30-Day (₹649)</option>
        <option>🛺 Auto 1-Day Unlimited Pass (₹49)</option>
        <option>🛺 Auto 7-Day Pass (₹299) | 30-Day (₹1,099)</option>
        <option>🚗 Mini Cab 1-Day Unlimited Pass (₹99)</option>
        <option>🚗 Mini Cab 7-Day Pass (₹599) | 30-Day (₹2,199)</option>
      </select>
      <button onClick={activatePass} style={{ width: '100%', padding: 10, background: online ? '#16A34A' : '#111', color: online ? '#fff' : '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>
        {online ? '🟢 ONLINE • Ready for Live Rides' : '⚡ Recharge Pass & Go Online →'}
      </button>

      {online && activeRide && (
        <div style={{ marginTop: 9, padding: 9, background: '#FEF9C3', borderRadius: 9, border: '1px solid #F59E0B' }}>
          <b style={{ fontSize: 11.5 }}>🔔 NEW RIDE: {activeRide.pickup} → {activeRide.drop} (₹{activeRide.total})</b>
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <input maxLength={4} placeholder="Enter Customer 4-Digit OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} style={{ flex: 1, padding: 7, borderRadius: 7, border: '1px solid #CBD5E1', fontSize: 12 }} />
            <button onClick={() => onVerifyOtp(otpInput)} style={{ padding: '7px 11px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>Start Ride ✓</button>
          </div>
        </div>
      )}
    </div>
  );
}
