'use client';

export const FLEET = [
  ['BIKE', '🏍️', 'Bike', 'FASTEST • 1 min away', 25, 6],
  ['AUTO', '🛺', 'Auto', '3 mins away • Doorstep', 50, 9],
  ['CAB', '🚗', 'Cab Economy', 'AC Mini • 4 mins away', 93, 13],
  ['FUEL', '⛽', 'Petrol / Diesel (2L Can)', '15-Min Emergency Fuel (+₹30 Fee)', 225, 0],
  ['LPG', '🔥', 'LPG Gas Cylinder', '30-Min Doorstep Cylinder (+₹25 Fee)', 865, 0]
];

export function FleetAndPartnerBanner({ sel, setSel, km, onOpenCaptain }) {
  return (
    <>
      {FLEET.map((f) => (
        <div key={f[0]} onClick={() => setSel(f)} style={{ background: '#fff', borderRadius: 12, padding: '10px 12px', marginBottom: 7, border: sel[0] === f[0] ? '2px solid #111' : '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 23 }}>{f[1]}</span><div><b style={{ fontSize: 13 }}>{f[2]}</b><br /><small style={{ color: '#16A34A', fontSize: 10, fontWeight: 'bold' }}>{f[3]}</small></div></div>
          <b style={{ fontSize: 14.5 }}>₹{f[0] === 'FUEL' || f[0] === 'LPG' ? f[4] : Math.round(f[4] + Math.max(0, km - 2) * f[5])}</b>
        </div>
      ))}
      <div onClick={onOpenCaptain} style={{ marginTop: 9, background: '#DCFCE7', border: '1.5px solid #16A34A', borderRadius: 10, padding: '8px 10px', textAlign: 'center', cursor: 'pointer' }}>
        <b style={{ fontSize: 11.5, color: '#14532D' }}>🛺 0% Commission! Recharge Pass &amp; Keep 100% Profit — Join Our Govind Go Partner →</b>
      </div>
    </>
  );
}

export function GovindMainFooter() {
  return (
    <div style={{ marginTop: 12, padding: 10, background: '#111', color: '#FACC15', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: '#FACC15', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 16 }}>G</div>
        <div><b style={{ fontSize: 12 }}>GOVIND</b><br /><small style={{ color: '#CBD5E1', fontSize: 9.5 }}>All-in-One Super App • Separate App Ready</small></div>
      </div>
      <button onClick={() => alert('Tap Chrome Menu (⋮) → "Add to Home screen" to install standalone GOVIND GO App!')} style={{ padding: '6px 9px', background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontSize: 10, fontWeight: 'bold' }}>📲 Install App</button>
    </div>
  );
}
