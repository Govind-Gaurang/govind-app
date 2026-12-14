'use client';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import AdminVaultFields from '../../components/AdminVaultFields';

const OWNER_PHONE = '8401426326';
const OWNER_EMAIL = 'chavdagaurang@gmail.com';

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
    window.open('https:' + 'https://wa.me' + OWNER_PHONE + '?text=' + encodeURIComponent('GOVIND ADMIN OTP: ' + code), '_blank');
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 8 }}>
        {[['CAPTAINS', '🚘 KYC'], ['VAULT', '⚙️ APIs'], ['PARTNER', '🤝 Rules'], ['BANQ', '📷 QR'], ['LEGAL', '⚖️ Law']].map(([k, lbl]) => (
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
    </main>
  );
}
