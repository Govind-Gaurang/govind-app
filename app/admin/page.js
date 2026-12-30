'use client';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import AdminVaultFields from '../../components/AdminVaultFields';

const OWNER_PHONE = '8401426326';
const OWNER_EMAIL = 'chavdagaurang@gmail.com';

const VEHICLE_CHOICES = [
  ['BIKE', 'Bike'], ['AUTO', 'Auto'], ['CAB', 'Cab'], ['CAB_PREMIUM', 'Cab Premium'],
  ['PARCEL', 'Parcel'], ['EECO', 'Eeco'], ['CHHOTA_HATHI', 'Chhota Hathi'], ['BOLERO', 'Bolero'],
  ['TRUCK', 'Truck'], ['MEDIUM_TRUCK', 'Medium Truck'], ['HEAVY_TRUCK', 'Heavy Truck'], ['CONTAINER', 'Container']
];
const FROM_TAG = '[FROM TILES/CIVIL APP]';
const asArr = (x) => (Array.isArray(x) ? x : []);
const nf = (v) => Number(v || 0).toLocaleString('en-IN');
const panelCard = { background: '#fff', borderRadius: 12, padding: 10, border: '1px solid #E2E8F0', marginBottom: 8 };
const panelBtn = { padding: '8px 12px', borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 11.5, cursor: 'pointer' };
const STATUS_COLOR = { searching: '#CA8A04', accepted: '#2563EB', arrived: '#2563EB', started: '#16A34A', completed: '#15803D', cancelled: '#DC2626' };

function ZoneRow({ zone, pin, onSaved }) {
  const [z, setZ] = useState(zone);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const off = asArr(z.disabled_vehicles).map((v) => String(v).toUpperCase());

  async function save(patch) {
    const prev = z;
    setZ({ ...z, ...patch });
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
        body: JSON.stringify({ action: 'save_zone', id: z.id, ...patch })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Could not save.');
      setZ(d.row);
      onSaved(d.row);
    } catch (e) {
      setZ(prev);
      setErr(e.message);
    }
    setBusy(false);
  }

  const toggleVehicle = (id) => save({ disabled_vehicles: off.indexOf(id) >= 0 ? off.filter((v) => v !== id) : off.concat([id]) });

  return (
    <div style={{ ...panelCard, opacity: busy ? 0.7 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <b style={{ fontSize: 13 }}>{z.taluka}</b>
          <div style={{ fontSize: 11, color: '#64748B' }}>{z.district} | {z.state_name || 'State not set'}</div>
        </div>
        <button type="button" disabled={busy} onClick={() => save({ is_active: !z.is_active })} style={{ ...panelBtn, background: z.is_active ? '#16A34A' : '#DC2626', color: '#fff' }}>
          {z.is_active ? 'ACTIVE' : 'PAUSED'}
        </button>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '6px 0', fontSize: 11.5, fontWeight: 'bold', cursor: 'pointer' }}>
        <input type="checkbox" checked={z.allow_heavy_truck !== false} disabled={busy} onChange={(e) => save({ allow_heavy_truck: e.target.checked })} />
        Allow trucks when this zone is paused
      </label>
      <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>Vehicles (green = on, red = off)</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {VEHICLE_CHOICES.map(([id, label]) => {
          const isOff = off.indexOf(id) >= 0;
          return (
            <button key={id} type="button" disabled={busy} onClick={() => toggleVehicle(id)}
              style={{ padding: '6px 9px', borderRadius: 14, border: '1.5px solid ' + (isOff ? '#DC2626' : '#16A34A'), background: isOff ? '#FEE2E2' : '#DCFCE7', color: isOff ? '#991B1B' : '#166534', fontSize: 11, fontWeight: 'bold', cursor: 'pointer', textDecoration: isOff ? 'line-through' : 'none' }}>
              {label}
            </button>
          );
        })}
      </div>
      {err ? <div style={{ fontSize: 11.5, color: '#B91C1C', fontWeight: 'bold', marginTop: 5 }}>{err}</div> : null}
    </div>
  );
}
function RidesPanel({ pin }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [onlyOff, setOnlyOff] = useState(false);
  const [onlyTiles, setOnlyTiles] = useState(false);
  const [limit, setLimit] = useState(20);

  const load = useCallback(async (live) => {
    if (!live) setLoading(true);
    try {
      const res = await fetch('/api/admin/rides' + (live ? '?view=live' : ''), { headers: { 'x-admin-pin': pin }, cache: 'no-store' });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Could not load rides.');
      setData((prev) => (live && prev ? { ...prev, ...d } : d));
      setErr('');
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  }, [pin]);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 30000);
    return () => clearInterval(t);
  }, [load]);

  const s = (data && data.stats) || {};
  const tiles = (data && data.tiles) || { today: 0, total: 0 };
  const needle = q.trim().toLowerCase();
  const zones = asArr(data && data.zones).filter((z) => {
    if (onlyOff && z.is_active && asArr(z.disabled_vehicles).length === 0) return false;
    if (!needle) return true;
    return [z.taluka, z.district, z.state_name].join(' ').toLowerCase().indexOf(needle) >= 0;
  });
  const rides = asArr(data && data.recent).filter((r) => !onlyTiles || r.from_tiles);
  const counter = (label, value, color) => (
    <div style={{ ...panelCard, marginBottom: 0, textAlign: 'center' }}>
      <div style={{ fontSize: 19, fontWeight: 900, color: color || '#0F172A' }}>{value}</div>
      <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 'bold' }}>{label}</div>
    </div>
  );
  const th = { textAlign: 'left', fontSize: 10.5, color: '#64748B', padding: '3px 3px' };
  const td = { fontSize: 12, padding: '5px 3px', borderTop: '1px solid #EEF0F3' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>Live rides (auto refresh every 30 seconds)</b>
        <button type="button" onClick={() => load(false)} style={{ ...panelBtn, background: '#E2E8F0', color: '#0F172A' }}>Refresh</button>
      </div>
      {loading && !data ? <div style={{ ...panelCard, fontSize: 12 }}>Loading...</div> : null}
      {err ? <div style={{ ...panelCard, fontSize: 12, color: '#B91C1C' }}>{err}</div> : null}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
        {counter("Today's rides", nf(s.today))}
        {counter('Live / active rides', nf(s.active), '#16A34A')}
        {counter('Total rides', nf(s.total))}
        {counter("Today's fare volume", 'INR ' + nf(Math.round(Number(s.today_fare_paise || 0) / 100)), '#B45309')}
        {counter('From Tiles / Civil app (today)', nf(tiles.today), '#C2410C')}
        {counter('From Tiles / Civil app (total)', nf(tiles.total), '#C2410C')}
      </div>

      <div style={panelCard}>
        <b style={{ fontSize: 12.5 }}>State-wise rides</b>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 3 }}>
          <thead><tr><th style={th}>State</th><th style={th}>Today</th><th style={th}>Total</th></tr></thead>
          <tbody>
            {asArr(s.by_state).map((r) => <tr key={r.state_name}><td style={td}>{r.state_name}</td><td style={td}>{nf(r.today)}</td><td style={td}>{nf(r.total)}</td></tr>)}
            {asArr(s.by_state).length === 0 ? <tr><td style={td} colSpan={3}>No rides yet.</td></tr> : null}
          </tbody>
        </table>
      </div>

      <div style={panelCard}>
        <b style={{ fontSize: 12.5 }}>City-wise rides</b>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 3 }}>
          <thead><tr><th style={th}>City</th><th style={th}>State</th><th style={th}>Today</th><th style={th}>Total</th></tr></thead>
          <tbody>
            {asArr(s.by_city).map((r) => <tr key={r.city + '|' + r.state_name}><td style={td}>{r.city}</td><td style={td}>{r.state_name}</td><td style={td}>{nf(r.today)}</td><td style={td}>{nf(r.total)}</td></tr>)}
            {asArr(s.by_city).length === 0 ? <tr><td style={td} colSpan={4}>No rides yet.</td></tr> : null}
          </tbody>
        </table>
        <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 4 }}>Rides booked before the city / state update show as Unknown.</div>
      </div>

      <b style={{ fontSize: 13, display: 'block', margin: '12px 0 6px' }}>Recent rides</b>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 'bold', marginBottom: 6, cursor: 'pointer' }}>
        <input type="checkbox" checked={onlyTiles} onChange={(e) => setOnlyTiles(e.target.checked)} />
        Show only orders from the Tiles / Civil app
      </label>
      {rides.length === 0 ? <div style={{ ...panelCard, fontSize: 12 }}>No rides to show.</div> : null}
      {rides.map((r) => {
        const note = r.from_tiles ? r.stop_text.slice(FROM_TAG.length).trim() : r.stop_text;
        const when = new Date(r.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
        return (
          <div key={r.id} style={{ ...panelCard, border: r.from_tiles ? '2px solid #EA580C' : '1px solid #E2E8F0', background: r.from_tiles ? '#FFF7ED' : '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                <b style={{ fontSize: 12.5 }}>{r.vehicle}</b>
                <span style={{ fontSize: 10.5, fontWeight: 'bold', color: '#fff', background: STATUS_COLOR[r.status] || '#64748B', padding: '2px 7px', borderRadius: 10 }}>{String(r.status || '').toUpperCase()}</span>
                {r.from_tiles ? <span style={{ fontSize: 10.5, fontWeight: 'bold', color: '#fff', background: '#EA580C', padding: '2px 7px', borderRadius: 10 }}>From Tiles / Civil App</span> : null}
              </div>
              <b style={{ fontSize: 13 }}>INR {nf(r.fare_inr)}</b>
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{when} | {r.km} km | {r.city || 'Unknown city'}{r.state_name ? ', ' + r.state_name : ''}</div>
            <div style={{ fontSize: 11.5, marginTop: 3 }}><b>From:</b> {r.pickup_text}<br /><b>To:</b> {r.drop_text}</div>
            {note ? <div style={{ fontSize: 11.5, marginTop: 4, padding: 6, borderRadius: 8, background: r.from_tiles ? '#FFEDD5' : '#F1F5F9', wordBreak: 'break-word' }}>{note}</div> : null}
          </div>
        );
      })}

      <b style={{ fontSize: 13, display: 'block', margin: '14px 0 6px' }}>City / State vehicle control</b>
      <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(20); }} placeholder="Search city, district or state" style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 'bold', marginBottom: 6, cursor: 'pointer' }}>
        <input type="checkbox" checked={onlyOff} onChange={(e) => setOnlyOff(e.target.checked)} />
        Show only paused zones or zones with vehicles switched off
      </label>
      {zones.length === 0 && !loading ? <div style={{ ...panelCard, fontSize: 12 }}>No zones found.</div> : null}
      {zones.slice(0, limit).map((z) => (
        <ZoneRow key={z.id + String(z.updated_at)} zone={z} pin={pin}
          onSaved={(row) => setData((prev) => (prev ? { ...prev, zones: asArr(prev.zones).map((x) => (x.id === row.id ? row : x)) } : prev))} />
      ))}
      {zones.length > limit ? <button type="button" onClick={() => setLimit((n) => n + 20)} style={{ ...panelBtn, width: '100%', background: '#E2E8F0', color: '#0F172A' }}>Show more ({zones.length - limit} left)</button> : null}
    </div>
  );
}
export default function AdminPage() {
  const [trusted, setTrusted] = useState(false);
  const [pin, setPin] = useState('');
  const [ph, setPh] = useState('');
  const [otpIn, setOtpIn] = useState('');
  const [sentOtp, setSentOtp] = useState('');
  const [gmCode, setGmCode] = useState('');
  const [tries, setTries] = useState(0);
  const [ok, setOk] = useState(false);
  const [adminTab, setAdminTab] = useState('CAPTAINS');
  const [captains, setCaptains] = useState([]);
  const [capLoading, setCapLoading] = useState(false);
  const [cfg, setCfg] = useState({ admin_pin: '1234', owner_gmail: OWNER_EMAIL, ch_members: 100000, ad_rate: 0.5, ad_mult: 3, watch_reward: 0.2, bhavai_time: '08:00 PM IST' });
  const [qrList, setQrList] = useState([
    { id: 'GOV-BNK-001', name: 'Rajesh Parmar', role: 'Bank Cash Agent (₹35k Float)', city: 'Bhavnagar', active: true },
    { id: 'GOV-DEL-001', name: 'Karan Makwana', role: 'Delivery & Ride Partner', city: 'Bhavnagar', active: true },
    { id: 'GOV-IT-001', name: 'Viral Joshi', role: 'GOVIND IT Officer', city: 'Ahmedabad', active: true }
  ]);
  const [newQrId, setNewQrId] = useState('');
  const [newQrName, setNewQrName] = useState('');
  const [newQrRole, setNewQrRole] = useState('Bank Cash Agent');

  const loadCaptains = useCallback(async (adminPin) => {
    setCapLoading(true);
    try {
      const res = await fetch('/api/admin/captains', { headers: { 'x-admin-pin': adminPin || cfg.admin_pin || '1234' } });
      const d = await res.json();
      if (res.ok && Array.isArray(d.captains)) setCaptains(d.captains);
    } catch {}
    setCapLoading(false);
  }, [cfg.admin_pin]);

  useEffect(() => {
    if (Date.now() < Number(localStorage.getItem('govind_admin_block') || 0)) setTries(3);
    setTrusted(localStorage.getItem('govind_primary_owner_phone') === 'YES');
    supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data })));
  }, []);

  useEffect(() => {
    if (ok && adminTab === 'CAPTAINS') loadCaptains(cfg.admin_pin);
  }, [ok, adminTab, loadCaptains, cfg.admin_pin]);

  async function decideCaptain(driverId, action) {
    let reason = '';
    if (action === 'reject') {
      reason = prompt('Enter rejection reason (e.g. RC photo blurry / Permit missing):') || '';
      if (!reason.trim()) return;
    }
    await fetch('/api/admin/captains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': cfg.admin_pin || '1234' },
      body: JSON.stringify({ driverId, action, reason })
    });
    loadCaptains(cfg.admin_pin);
  }

  function fail() {
    const n = tries + 1;
    setTries(n);
    if (n >= 3) { localStorage.setItem('govind_admin_block', String(Date.now() + 86400000)); alert('CYBER LOCK: Blocked 24h.'); }
    else alert('Wrong Credentials! Left: ' + (3 - n));
  }

  function unlockPrimary() {
    if (pin !== (cfg.admin_pin || '1234')) return fail();
    localStorage.setItem('govind_primary_owner_phone', 'YES');
    localStorage.setItem('govind_admin_init', '1');
    setTrusted(true);
    setOk(true);
  }

  function send2fa() {
    if (ph.trim() !== OWNER_PHONE) return fail();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSentOtp(code);
    window.open('https://' + 'wa.me/91' + OWNER_PHONE + '?text=' + encodeURIComponent('GOVIND ADMIN OTP: ' + code), '_blank');
  }

  function unlockNew() {
    const valid2 = (cfg.recovery_pass && gmCode === cfg.recovery_pass) || gmCode.trim().toLowerCase() === OWNER_EMAIL;
    if (ph.trim() === OWNER_PHONE && sentOtp && otpIn === sentOtp && valid2) setOk(true);
    else fail();
  }

  async function saveAll(e) {
    e.preventDefault();
    await supabase.from('app_settings').upsert([{ id: 1, ...cfg }]);
    alert('All Live Shows, Channel Rates, Security & APIs Saved!');
  }

  function addQrAgent() {
    if (!newQrId.trim() || !newQrName.trim()) return;
    setQrList([...qrList, { id: newQrId.trim().toUpperCase(), name: newQrName.trim(), role: newQrRole, city: 'India', active: true }]);
    setNewQrId('');
    setNewQrName('');
  }
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };
  if (tries >= 3) return <main style={{ maxWidth: 420, margin: '50px auto', padding: 20, textAlign: 'center', color: '#DC2626' }}><h3>CYBER-ATTACK SHIELD ACTIVE</h3></main>;

  if (!ok) {
    const first = typeof window !== 'undefined' && !localStorage.getItem('govind_admin_init');
    return (
      <main style={{ maxWidth: 420, margin: '30px auto', padding: 16, fontFamily: 'sans-serif' }}>
        <a href="/" style={{ fontSize: 12, textDecoration: 'none', color: '#1E3A8A', fontWeight: 'bold' }}>← Home</a>
        <h3 style={{ margin: '8px 0' }}>GOVIND MASTER ADMIN</h3>
        {(trusted || first) ? (
          <div style={{ background: '#fff', border: '2px solid #16A34A', padding: 12, borderRadius: 12 }}>
            <b style={{ fontSize: 12, color: '#16A34A' }}>Primary Phone ({OWNER_EMAIL})</b>
            <input type="password" placeholder="Primary PIN (1234) *" value={pin} onChange={(e) => setPin(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button onClick={unlockPrimary} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Primary Phone →</button>
          </div>
        ) : (
          <div style={{ background: '#FEF2F2', border: '2px solid #DC2626', padding: 12, borderRadius: 12, fontSize: 12 }}>
            <b style={{ color: '#991B1B' }}>New Device — Daily 2FA Required</b>
            <input type="tel" placeholder="1. Owner Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <button type="button" onClick={send2fa} style={{ width: '100%', padding: 8, marginBottom: 6, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send Mobile OTP</button>
            <input placeholder="2. 6-Digit Mobile OTP *" value={otpIn} onChange={(e) => setOtpIn(e.target.value)} style={inp} />
            <input type="password" placeholder="3. Gmail OR Recovery Password *" value={gmCode} onChange={(e) => setGmCode(e.target.value)} style={inp} />
            <button onClick={unlockNew} style={{ width: '100%', padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Verify &amp; Unlock →</button>
          </div>
        )}
      </main>
    );
  }
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 11, fontFamily: 'sans-serif', background: '#F8FAFC', minHeight: '100vh' }}>
      <header style={{ background: '#0F172A', color: '#FACC15', padding: 11, borderRadius: 13, marginBottom: 8 }}>
        <a href="/" style={{ color: '#fff', fontSize: 11, textDecoration: 'none' }}>← Home</a>
        <h3 style={{ margin: '3px 0 0', fontSize: 14.5 }}>GOVIND MASTER COMMAND &amp; KYC PANEL</h3>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4, marginBottom: 8 }}>
        {[['CAPTAINS', '🚘 KYC'], ['VAULT', '⚙️ APIs'], ['PARTNER', '🤝 Rules'], ['BANQ', '📷 QR'], ['LEGAL', '⚖️ Law'], ['RIDES', '🚚 Rides']].map(([k, lbl]) => (
          <button key={k} onClick={() => setAdminTab(k)} style={{ padding: '7px 2px', borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 10, background: adminTab === k ? '#1E3A8A' : '#E2E8F0', color: adminTab === k ? '#fff' : '#0F172A' }}>{lbl}</button>
        ))}
      </div>

      {adminTab === 'CAPTAINS' && (
        <div style={{ background: '#fff', border: '1.5px solid #0F172A', borderRadius: 12, padding: 11, fontSize: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <b style={{ fontSize: 13.5 }}>🚘 Captain &amp; Truck KYC Approvals ({captains.length})</b>
            <button type="button" onClick={() => loadCaptains(cfg.admin_pin)} style={{ padding: '5px 10px', borderRadius: 8, border: 0, background: '#FACC15', fontWeight: 800, fontSize: 11 }}>↻ Refresh</button>
          </div>
          {capLoading && <p style={{ color: '#64748B' }}>Loading captains…</p>}
          {!capLoading && captains.length === 0 && <p style={{ color: '#64748B' }}>No captains registered yet.</p>}
          {captains.map((c) => (
            <div key={c.id} style={{ border: '1.5px solid #CBD5E1', borderRadius: 10, padding: 10, marginBottom: 10, background: c.kyc_status === 'approved' ? '#F0FDF4' : c.kyc_status === 'rejected' ? '#FEF2F2' : '#FFFBEB' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 13.5 }}>{c.full_name || 'Unnamed Captain'}</b>
                <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 800, background: c.kyc_status === 'approved' ? '#16A34A' : c.kyc_status === 'rejected' ? '#DC2626' : '#F59E0B', color: '#fff' }}>
                  {String(c.kyc_status || 'pending').toUpperCase()}
                </span>
              </div>
              <div style={{ color: '#334155', marginTop: 4, lineHeight: 1.5 }}>
                📞 <b>{c.phone}</b> • 📍 {c.city || 'N/A'}<br />
                🚚 <b>{String(c.vehicle_type || '').toUpperCase()}</b> • 🔢 <b>{c.vehicle_number || 'No Plate'}</b> ({c.fuel_type || 'N/A'})
              </div>

              {c.documents?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {c.documents.map((doc) => (
                    <a key={doc.doc_type} href={doc.url || '#'} target="_blank" rel="noopener noreferrer" style={{ padding: '5px 9px', borderRadius: 7, background: '#EFF6FF', border: '1px solid #93C5FD', color: '#1D4ED8', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
                      📄 {doc.doc_type.toUpperCase()} ↗
                    </a>
                  ))}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                <button type="button" onClick={() => decideCaptain(c.id, 'approve')} style={{ padding: 8, borderRadius: 8, border: 0, background: '#16A34A', color: '#fff', fontWeight: 800, fontSize: 11.5 }}>✅ Approve</button>
                <button type="button" onClick={() => decideCaptain(c.id, 'reject')} style={{ padding: 8, borderRadius: 8, border: 0, background: '#DC2626', color: '#fff', fontWeight: 800, fontSize: 11.5 }}>❌ Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {adminTab === 'VAULT' && (
        <form onSubmit={saveAll} style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 11.5 }}>
          <AdminVaultFields cfg={cfg} setCfg={setCfg} />
          <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 13 }}>Save All Live Shows &amp; APIs →</button>
        </form>
      )}

      {adminTab === 'PARTNER' && (
        <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11, fontSize: 11.5, lineHeight: 1.6 }}>
          <b style={{ fontSize: 13, color: '#14532D' }}>🤝 5-Pillar Partner &amp; 1-Pincode Dealership Control</b>
          <div style={{ background: '#F0FDF4', padding: 8, borderRadius: 8, margin: '6px 0' }}>
            <div><b>1. Vepari Shops (0% Comm):</b> ₹299 / ₹499 / ₹999 Monthly Recharge (Expired = Dimmed)</div>
            <div><b>2. Delivery &amp; Ride:</b> ₹29/Day Pass + 100% KM Payout</div>
            <div><b>3. GOVIND IT Partner:</b> GOV-IT Series (₹49 / ₹99 / ₹39)</div>
            <div><b>4. Services:</b> Solar, Mechanics, RO, Mobile, Salon (₹29 Adv)</div>
            <div><b>5. Dealership Rule:</b> Strict 1 Pincode = 1 GOVIND Branch (₹9,999 / ₹24,999 / ₹49,999)</div>
          </div>
          <div style={{ background: '#FEF3C7', padding: 8, borderRadius: 8, color: '#92400E' }}>
            <b>⛽ Petrol Pump (₹1,999/mo):</b> Min 5L • PESO Jerry Can (Returnable ₹0 / Buy ₹249)
          </div>
        </div>
      )}

      {adminTab === 'BANQ' && (
        <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 11, fontSize: 11.5 }}>
          <b style={{ fontSize: 13, color: '#0369A1' }}>📷 Anti-Fake I-Card QR Registry &amp; Banq Control</b>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 7 }}>
            <input placeholder="ID (e.g. GOV-BNK-002)" value={newQrId} onChange={(e) => setNewQrId(e.target.value)} style={inp} />
            <input placeholder="Agent Full Name" value={newQrName} onChange={(e) => setNewQrName(e.target.value)} style={inp} />
          </div>
          <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
            <select value={newQrRole} onChange={(e) => setNewQrRole(e.target.value)} style={{ ...inp, marginBottom: 0 }}>
              <option>Bank Cash Agent</option>
              <option>Delivery Partner</option>
              <option>IT Officer</option>
            </select>
            <button onClick={addQrAgent} style={{ padding: '0 12px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>+ Issue QR</button>
          </div>
          {qrList.map((a, idx) => (
            <div key={a.id} style={{ padding: 7, borderRadius: 8, border: '1px solid #CBD5E1', marginBottom: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: a.active ? '#F0FDF4' : '#FEE2E2' }}>
              <div><b>{a.id}</b> — {a.name}<br /><small>{a.role} ({a.city})</small></div>
              <button onClick={() => setQrList(qrList.map((x, i) => i === idx ? { ...x, active: !x.active } : x))} style={{ padding: '4px 8px', borderRadius: 6, border: 'none', fontWeight: 'bold', fontSize: 10, background: a.active ? '#16A34A' : '#DC2626', color: '#fff' }}>{a.active ? '✅ ACTIVE' : '❌ BLOCKED'}</button>
            </div>
          ))}
        </div>
      )}

      {adminTab === 'LEGAL' && (
        <div style={{ background: '#fff', border: '1.5px solid #6D28D9', borderRadius: 12, padding: 11, fontSize: 11.5, lineHeight: 1.6 }}>
          <b style={{ fontSize: 13, color: '#4C1D95' }}>⚖️ Court Marriage Advocates &amp; Master CRM</b>
          <div style={{ background: '#F5F3FF', padding: 8, borderRadius: 8, margin: '6px 0' }}>
            <div><b>Court Marriage Slabs:</b> ₹499 (AI Kit) • ₹2,499 (Filing) • ₹7,499 (VIP Advocate)</div>
            <div><b>Affidavit Rule:</b> Copy 1 English Mandatory + Copy 2 User Choice Language (All 36 States/UTs)</div>
            <div><b>Bank Loan Partner Reg:</b> ₹499 + Custom Document Checklist Active</div>
          </div>
          <a href="/mart?mode=scan" style={{ display: 'block', padding: 9, background: '#0F172A', color: '#FACC15', textAlign: 'center', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>📷 Open Live Camera QR Verifier →</a>
        </div>
      )}

      {adminTab === 'RIDES' && <RidesPanel pin={cfg.admin_pin || '1234'} />}
    </main>
  );
}
