'use client';

import { useState } from 'react';

const box = { background: '#fff', borderRadius: 14, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ padding: '9px 12px', borderRadius: 10, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 12.5, cursor: 'pointer' });

export default function RiderAdminPage() {
  const [pass, setPass] = useState('');
  const [authed, setAuthed] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);
  const [pickDriver, setPickDriver] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function load(pw = pass) {
    setBusy(true); setErr('');
    try {
      const res = await fetch('/api/rider-admin', { headers: { 'x-admin-pass': pw } });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Access denied.');
      setDrivers(d.drivers || []);
      setRides(d.rides || []);
      setAuthed(true);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function act(payload) {
    setBusy(true); setErr('');
    try {
      const res = await fetch('/api/rider-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pass': pass },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Action failed.');
      await load();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  const onlineCaps = drivers.filter((d) => d.online && d.kyc_status === 'approved');

  return (
    <main style={{ maxWidth: 520, margin: '0 auto', minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', padding: 14 }}>
      <header style={{ background: '#0F172A', color: '#fff', padding: 14, borderRadius: 16, marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><b style={{ color: '#FACC15', fontSize: 16 }}>🛡️ GOVIND RIDER & CAPTAIN ADMIN</b><br /><small style={{ color: '#94A3B8' }}>Manual Ride Assign • KYC • Live Fleet</small></div>
        <a href="/admin" style={{ color: '#FACC15', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>Main Admin →</a>
      </header>

      {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 10, fontSize: 13 }}>{err}</p>}

      {!authed ? (
        <div style={box}>
          <b>Enter Admin Password</b>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Admin Password" style={{ width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10, border: '1.5px solid #CBD5E1', margin: '10px 0', fontSize: 15 }} />
          <button type="button" disabled={busy} onClick={() => load()} style={{ ...btn(), width: '100%', padding: 13 }}>{busy ? 'Checking…' : 'Open Rider Admin →'}</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <b>Online Captains: {onlineCaps.length} • Active Rides: {rides.length}</b>
            <button type="button" onClick={() => load()} style={btn('#E2E8F0', '#0F172A')}>↻ Refresh</button>
          </div>

          <div style={box}>
            <b style={{ fontSize: 15, display: 'block', marginBottom: 8 }}>🚖 Active & Searching Rides (Manual Assign)</b>
            {rides.length === 0 && <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>No active rides right now.</p>}
            {rides.map((r) => (
              <div key={r.id} style={{ borderTop: '1px solid #F1F5F9', paddingTop: 8, marginTop: 8, fontSize: 13 }}>
                <b>[{r.status.toUpperCase()}] {r.vehicle.toUpperCase()} • ₹{Math.round((Number(r.fare_paise) + Number(r.tip_paise || 0)) / 100)}</b>
                <p style={{ margin: '4px 0', color: '#475569' }}>{r.pickup_text} → {r.drop_text}</p>
                {r.status === 'searching' && (
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    <select value={pickDriver[r.id] || ''} onChange={(e) => setPickDriver({ ...pickDriver, [r.id]: e.target.value })} style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 }}>
                      <option value="">Select Online Captain…</option>
                      {onlineCaps.map((c) => <option key={c.id} value={c.id}>{c.full_name || c.phone} ({c.vehicle_number})</option>)}
                    </select>
                    <button type="button" disabled={busy} onClick={() => act({ action: 'assign_ride', rideId: r.id, driverId: pickDriver[r.id] })} style={btn('#16A34A', '#fff')}>Assign</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={box}>
            <b style={{ fontSize: 15, display: 'block', marginBottom: 8 }}>🧢 Captains KYC & Fleet ({drivers.length})</b>
            {drivers.map((d) => (
              <div key={d.id} style={{ borderTop: '1px solid #F1F5F9', paddingTop: 8, marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <div>
                  <b>{d.full_name || 'Captain'} ({d.vehicle_number || 'No Plate'})</b>
                  <br /><small style={{ color: '#64748B' }}>{d.city || '-'} • UPI: {d.upi_id || 'Missing'} • KYC: <b>{d.kyc_status.toUpperCase()}</b></small>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" disabled={busy} onClick={() => act({ action: 'kyc', driverId: d.id, status: 'approved' })} style={btn('#16A34A', '#fff')}>✓</button>
                  <button type="button" disabled={busy} onClick={() => act({ action: 'kyc', driverId: d.id, status: 'rejected' })} style={btn('#FEE2E2', '#B91C1C')}>✕</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
