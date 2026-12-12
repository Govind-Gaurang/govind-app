'use client';

import { useCallback, useEffect, useState } from 'react';

const S = 'https:' + '//';
const mapsLink = (lat, lon) => `${S}https://google.com{lat},${lon}`;
const inr = (paise) => '₹' + (Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '');
const DOC_LABEL = { selfie: 'Selfie', dl: 'Driving Licence', rc_front: 'RC Front', rc_back: 'RC Back', road_tax: 'Road Tax', id_proof: 'PAN / Masked Aadhaar' };

async function request(url, init) {
  const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...init });
  const d = await res.json().catch(() => ({}));
  if (res.status === 401 && !String(url).includes('action=login')) {
    const e = new Error('Login required.');
    e.login = true;
    throw e;
  }
  if (!res.ok) throw new Error(d.error || 'Request failed.');
  return d;
}
const call = (view, params = {}) => request(`/api/rider-admin?${new URLSearchParams({ view, ...params })}`);
const act = (action, body = {}) =>
  request('/api/rider-admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...body }) });

const box = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: 12, marginBottom: 10 };
const inp = { padding: 10, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box' };
const btn = (bg = '#111827', fg = '#fff') => ({ padding: '8px 12px', borderRadius: 8, border: 0, background: bg, color: fg, fontWeight: 700, fontSize: 13, cursor: 'pointer' });
const pill = (c) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 99, fontSize: 12, fontWeight: 700, background: c, color: '#fff' });
const KYC_COLOR = { approved: '#16A34A', pending: '#D97706', rejected: '#B91C1C', draft: '#6B7280' };

function useLoad(fn, deps, every) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const reload = useCallback(async () => {
    try {
      const data = await fn();
      setState({ data, error: '', loading: false });
    } catch (e) {
      if (e.login) window.dispatchEvent(new Event('ga-logout'));
      setState((s) => ({ data: s.data, error: e.message, loading: false }));
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    reload();
    if (!every) return;
    const id = setInterval(reload, every);
    return () => clearInterval(id);
  }, [reload, every]);
  return [state, reload];
}

function Msg({ error, ok }) {
  if (error) return <p role="alert" style={{ color: '#B91C1C', fontSize: 13, margin: '6px 0' }}>{error}</p>;
  if (ok) return <p style={{ color: '#15803D', fontSize: 13, margin: '6px 0' }}>{ok}</p>;
  return null;
}

function Login({ onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('/api/rider-admin?action=login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'login', password }) });
      onDone();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} style={{ ...box, maxWidth: 340, margin: '15vh auto' }}>
      <h2 style={{ marginTop: 0 }}>Govind Rider & Captain Admin</h2>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Admin password" autoComplete="current-password" style={{ ...inp, width: '100%' }} />
      <Msg error={error} />
      <button type="submit" disabled={busy || !password} style={{ ...btn(), width: '100%', marginTop: 8 }}>{busy ? '…' : 'Login'}</button>
    </form>
  );
}
function CaptainDetail({ id, onChanged }) {
  const [st, reload] = useLoad(() => call('captain', { id }), [id]);
  const [reason, setReason] = useState('');
  const [adj, setAdj] = useState({ direction: 'credit', rupees: '', reason: '' });
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const d = st.data;

  async function run(action, body, okText) {
    setMsg({ error: '', ok: '' });
    try {
      await act(action, { driverId: id, ...body });
      setMsg({ error: '', ok: okText });
      await reload();
      onChanged();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }

  if (!d) return <Msg error={st.error || ''} ok={st.loading ? 'Loading…' : ''} />;
  const c = d.captain;
  return (
    <div style={{ ...box, borderColor: '#111827' }}>
      <b>{c.full_name || '(no name)'}</b> · {c.phone} · {c.city || '-'} · {c.vehicle_type} {c.vehicle_number} · {c.fuel_type || '-'}
      <div style={{ fontSize: 13, margin: '4px 0' }}>
        UPI: {c.upi_id || '-'} {c.upi_verified ? '✓' : '(not verified)'} · Wallet {inr(c.wallet_paise)} · Plan {c.plan_mode} · KYC <span style={pill(KYC_COLOR[c.kyc_status] || '#6B7280')}>{c.kyc_status}</span> {c.blocked && <span style={pill('#B91C1C')}>BLOCKED: {c.blocked_reason}</span>}
      </div>
      {d.ids && <div style={{ fontSize: 13 }}>DL: {d.ids.dl_number || '-'} · PAN: {d.ids.pan_number || '-'} · Aadhaar last 4: {d.ids.aadhaar_last4 || '-'}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 8, marginTop: 8 }}>
        {d.docs.map((doc) => (
          <div key={doc.id} style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{DOC_LABEL[doc.doc_type] || doc.doc_type} · <span style={{ color: KYC_COLOR[doc.status === 'approved' ? 'approved' : doc.status === 'rejected' ? 'rejected' : 'pending'] }}>{doc.status}</span></div>
            {doc.url ? <a href={doc.url} target="_blank" rel="noreferrer"><img src={doc.url} alt={doc.doc_type} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }} /></a> : <div style={{ height: 120 }}>No file</div>}
            {doc.reject_reason && <div style={{ fontSize: 12, color: '#B91C1C' }}>{doc.reject_reason}</div>}
            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              <button type="button" style={btn('#16A34A')} onClick={() => run('doc_review', { docType: doc.doc_type, decision: 'approve' }, 'Document approved.')}>Approve</button>
              <button type="button" style={btn('#B91C1C')} onClick={() => run('doc_review', { docType: doc.doc_type, decision: 'reject', reason }, 'Document rejected.')}>Reject</button>
            </div>
          </div>
        ))}
        {d.docs.length === 0 && <span style={{ fontSize: 13 }}>No documents uploaded.</span>}
      </div>
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (for reject or block)" style={{ ...inp, width: '100%', marginTop: 8 }} />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" style={btn('#16A34A')} onClick={() => run('driver_approve', {}, 'Captain approved.')}>Approve all</button>
        <button type="button" style={btn('#D97706')} onClick={() => run('driver_reject', { reason }, 'Captain rejected.')}>Reject pending</button>
        {c.blocked
          ? <button type="button" style={btn('#2563EB')} onClick={() => run('driver_unblock', {}, 'Unblocked.')}>Unblock</button>
          : <button type="button" style={btn('#B91C1C')} onClick={() => run('driver_block', { reason }, 'Blocked.')}>Block</button>}
      </div>
      <h4 style={{ margin: '12px 0 4px' }}>Wallet adjustment</h4>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <select value={adj.direction} onChange={(e) => setAdj({ ...adj, direction: e.target.value })} style={inp}>
          <option value="credit">Credit (bonus)</option>
          <option value="debit">Debit (penalty)</option>
        </select>
        <input value={adj.rupees} onChange={(e) => setAdj({ ...adj, rupees: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="₹ amount" inputMode="decimal" style={{ ...inp, width: 100 }} />
        <input value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} placeholder="Reason (required)" style={{ ...inp, flex: 1, minWidth: 160 }} />
        <button type="button" style={btn()} onClick={() => run('wallet_adjust', adj, 'Wallet updated.')}>Apply</button>
      </div>
      <Msg error={msg.error} ok={msg.ok} />
      <div style={{ fontSize: 12, marginTop: 8 }}>
        {d.ledger.map((l) => <div key={l.ref || l.created_at}>{when(l.created_at)} · {l.delta_paise > 0 ? '+' : ''}{inr(l.delta_paise)} · {l.reason}</div>)}
      </div>
    </div>
  );
}

function Captains() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState('');
  const [st, reload] = useLoad(() => call('captains', { q, status }), [q, status]);
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, vehicle number, city" style={{ ...inp, flex: 1, minWidth: 200 }} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={inp}>
          <option value="">All Captains</option>
          <option value="pending">Pending KYC</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="draft">Draft</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>
      <Msg error={st.error} />
      {(st.data?.captains || []).map((c) => (
        <div key={c.id}>
          <div onClick={() => setOpen(open === c.id ? '' : c.id)} style={{ ...box, cursor: 'pointer', marginBottom: 4 }}>
            <b>{c.full_name || '(no name)'}</b> · {c.phone} · {c.city || '-'} · {c.vehicle_type || '-'} {c.vehicle_number || ''}
            <span style={{ float: 'right' }}>
              <span style={pill(KYC_COLOR[c.kyc_status] || '#6B7280')}>{c.kyc_status}</span> {c.online && <span style={pill('#2563EB')}>online</span>} {c.blocked && <span style={pill('#B91C1C')}>blocked</span>}
            </span>
          </div>
          {open === c.id && <CaptainDetail id={c.id} onChanged={reload} />}
        </div>
      ))}
      {st.data && st.data.captains.length === 0 && <p>No captains found.</p>}
    </div>
  );
}
function Dispatch() {
  const [st, reload] = useLoad(() => call('settings'), []);
  const [rides, reloadRides] = useLoad(() => call('rides', { status: 'searching' }), [], 5000);
  const [pick, setPick] = useState({ ride: '', list: [] });
  const [customCity, setCustomCity] = useState('');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const s = st.data;

  async function setMode(scope, mode, city) {
    setMsg({ error: '', ok: '' });
    try {
      await act('dispatch_set', { scope, mode, city });
      setMsg({ error: '', ok: 'Dispatch mode updated.' });
      reload();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }
  async function openAssign(id) {
    try {
      const d = await call('assignable', { ride: id });
      setPick({ ride: id, list: d.drivers });
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }
  async function assign(driverId) {
    try {
      await act('ride_assign', { rideId: pick.ride, driverId });
      setMsg({ error: '', ok: 'Ride assigned.' });
      setPick({ ride: '', list: [] });
      reloadRides();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }
  const Toggle = ({ mode, onSet }) => (
    <span>
      <button type="button" style={btn(mode === 'auto' ? '#16A34A' : '#9CA3AF')} onClick={() => onSet('auto')}>Auto</button>{' '}
      <button type="button" style={btn(mode === 'manual' ? '#D97706' : '#9CA3AF')} onClick={() => onSet('manual')}>Manual</button>
    </span>
  );
  return (
    <div>
      <Msg error={msg.error || st.error} ok={msg.ok} />
      {s && (
        <div style={box}>
          <b>Dispatch mode (Auto vs Manual)</b>
          <div style={{ margin: '8px 0' }}>Global Default: <Toggle mode={s.globalMode} onSet={(m) => setMode('global', m)} /></div>
          <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
            <input value={customCity} onChange={(e) => setCustomCity(e.target.value)} placeholder="City name (e.g. Bhavnagar)" style={{ ...inp, flex: 1 }} />
            <button type="button" style={btn('#16A34A')} onClick={() => { if (customCity.trim()) { setMode('city', 'auto', customCity); setCustomCity(''); } }}>City Auto</button>
            <button type="button" style={btn('#D97706')} onClick={() => { if (customCity.trim()) { setMode('city', 'manual', customCity); setCustomCity(''); } }}>City Manual</button>
          </div>
          {s.cities.map((c) => (
            <div key={c} style={{ margin: '4px 0' }}>{c}: <Toggle mode={s.cityModes[c.toLowerCase()] || `${s.globalMode}`} onSet={(m) => setMode('city', m, c)} /></div>
          ))}
        </div>
      )}
      <h4>Searching rides</h4>
      {(rides.data?.rides || []).map((r) => (
        <div key={r.id} style={box}>
          {r.vehicle} · {r.city || 'India'} · {r.pickup} → {r.drop} · {inr(r.fare * 100)} · {when(r.createdAt)}
          <div style={{ marginTop: 6 }}><button type="button" style={btn()} onClick={() => openAssign(r.id)}>Assign captain</button></div>
          {pick.ride === r.id && (
            <div style={{ marginTop: 6 }}>
              {pick.list.length === 0 && <span style={{ fontSize: 13 }}>No online approved captain free right now.</span>}
              {pick.list.map((d) => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span>{d.name} · {d.phone} · {d.vehicleNumber} · {d.km} km away</span>
                  <button type="button" style={btn('#16A34A')} onClick={() => assign(d.id)}>Assign</button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {rides.data && rides.data.rides.length === 0 && <p>No searching rides.</p>}
    </div>
  );
}

function Rides() {
  const [status, setStatus] = useState('active');
  const [st, reload] = useLoad(() => call('rides', { status }), [status], 5000);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  async function cancel(id) {
    const reason = window.prompt('Reason for force-cancel (required):');
    if (!reason) return;
    try {
      await act('ride_cancel', { rideId: id, reason });
      setMsg({ error: '', ok: 'Ride cancelled.' });
      reload();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }
  return (
    <div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} style={inp}>
        <option value="active">Active (searching, accepted, arrived, started)</option>
        <option value="searching">Searching</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <Msg error={msg.error || st.error} ok={msg.ok} />
      {(st.data?.rides || []).map((r) => (
        <div key={r.id} style={box}>
          <b>{r.status}</b> · {r.vehicle} · {r.pickup} → {r.drop} · {r.km ?? '-'} km
          <div style={{ fontSize: 13 }}>Fare {inr(r.fare * 100)} + tip {inr(r.tip * 100)} · {r.payMode} · PIN <b>{r.pin || '-'}</b> · Rating {r.rating ?? '-'} · {when(r.createdAt)}</div>
          <div style={{ fontSize: 13 }}>Captain: {r.driver ? `${r.driver.name || ''} ${r.driver.phone}` : 'not assigned'}{r.cancelReason ? ` · Cancelled: ${r.cancelReason}` : ''}</div>
          {['searching', 'accepted', 'arrived', 'started'].includes(r.status) && <button type="button" style={{ ...btn('#B91C1C'), marginTop: 6 }} onClick={() => cancel(r.id)}>Force cancel</button>}
        </div>
      ))}
      {st.data && st.data.rides.length === 0 && <p>No rides.</p>}
    </div>
  );
}
function Money() {
  const [st] = useLoad(() => call('money'), [], 15000);
  const d = st.data;
  const s = d?.summary || {};
  const card = (label, value) => <div style={{ ...box, flex: '1 1 150px', marginBottom: 0 }}><div style={{ fontSize: 12, color: '#6B7280' }}>{label}</div><b style={{ fontSize: 18 }}>{value}</b></div>;
  return (
    <div>
      <Msg error={st.error} />
      {d && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {card('Razorpay paid (all time)', inr(s.orders_total_paise))}
            {card('Razorpay paid (today)', inr(s.orders_today_paise))}
            {card('Razorpay paid (30 days)', inr(s.orders_30d_paise))}
            {card('Commission earned (30 days)', inr(s.commission_30d_paise))}
            {card('Active Day / Month passes', `${s.active_day_passes ?? 0} / ${s.active_month_passes ?? 0}`)}
            {card('Captain wallets total', inr(s.wallets_total_paise))}
          </div>
          <h4>Active passes</h4>
          {d.passes.map((p, i) => <div key={i} style={{ fontSize: 13 }}>{p.name} · {p.kind} · until {when(p.ends_at)}</div>)}
          {d.passes.length === 0 && <p style={{ fontSize: 13 }}>No active passes.</p>}
          <h4>Recent wallet ledger</h4>
          {d.ledger.map((l, i) => <div key={i} style={{ fontSize: 13 }}>{when(l.created_at)} · {l.name} · {l.delta_paise > 0 ? '+' : ''}{inr(l.delta_paise)} · {l.reason}</div>)}
        </>
      )}
    </div>
  );
}

function Referrals() {
  const [st, reload] = useLoad(() => call('referrals'), []);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  async function pay(id) {
    try {
      await act('referral_pay', { refereeId: id });
      setMsg({ error: '', ok: 'Bonus credited.' });
      reload();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }
  const d = st.data;
  return (
    <div>
      <Msg error={msg.error || st.error} ok={msg.ok} />
      {d && <p style={{ fontSize: 13 }}>Referrer gets ₹{d.bonus} when the referred captain completes {d.target} rides.</p>}
      {(d?.rows || []).map((r) => (
        <div key={r.referee_id} style={box}>
          <b>{r.referee_name || r.referee_phone}</b> ({r.referee_city || '-'}) referred by {r.referrer_name || r.referrer_phone}
          <div style={{ background: '#E5E7EB', borderRadius: 99, height: 8, margin: '6px 0' }}><div style={{ width: `${Math.min(100, (r.rides_done / d.target) * 100)}%`, background: '#16A34A', height: 8, borderRadius: 99 }} /></div>
          <span style={{ fontSize: 13 }}>{r.rides_done} / {d.target} rides · </span>
          {r.bonus_status === 'paid' ? <span style={pill('#16A34A')}>paid {when(r.paid_at)}</span> : <button type="button" disabled={r.rides_done < d.target} style={btn(r.rides_done < d.target ? '#9CA3AF' : '#16A34A')} onClick={() => pay(r.referee_id)}>Pay ₹{d.bonus}</button>}
        </div>
      ))}
      {d && d.rows.length === 0 && <p>No referred captains yet.</p>}
    </div>
  );
}

function Sos() {
  const [st, reload] = useLoad(() => call('sos'), [], 5000);
  const [msg, setMsg] = useState('');
  async function update(id, status) {
    try {
      await act('sos_update', { id, status });
      reload();
    } catch (e) {
      setMsg(e.message);
    }
  }
  return (
    <div>
      <Msg error={msg || st.error} />
      {(st.data?.alerts || []).map((a) => (
        <div key={a.id} style={{ ...box, borderColor: a.status === 'open' ? '#B91C1C' : '#E5E7EB' }}>
          <span style={pill(a.status === 'open' ? '#B91C1C' : a.status === 'ack' ? '#D97706' : '#16A34A')}>{a.status}</span> {a.source} · {a.driver ? `${a.driver.full_name || ''} ${a.driver.phone}` : `rider ${a.rider_id || ''}`} · {when(a.created_at)}
          <div style={{ fontSize: 13 }}>{a.note || ''}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            {a.lat != null && a.lon != null && <a href={mapsLink(a.lat, a.lon)} target="_blank" rel="noreferrer" style={{ ...btn('#2563EB'), textDecoration: 'none' }}>Open in Google Maps</a>}
            {a.status === 'open' && <button type="button" style={btn('#D97706')} onClick={() => update(a.id, 'ack')}>Acknowledge</button>}
            {a.status !== 'resolved' && <button type="button" style={btn('#16A34A')} onClick={() => update(a.id, 'resolved')}>Resolve</button>}
          </div>
        </div>
      ))}
      {st.data && st.data.alerts.length === 0 && <p>No SOS alerts.</p>}
    </div>
  );
}

function Settings() {
  const [st, reload] = useLoad(() => call('settings'), []);
  const [riderKey, setRiderKey] = useState('');
  const [capKey, setCapKey] = useState('');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const rOla = st.data?.secrets?.OLA_RIDER_API_KEY;
  const cOla = st.data?.secrets?.OLA_CAPTAIN_API_KEY;

  async function save(keyName, val, clearFn, label) {
    setMsg({ error: '', ok: '' });
    try {
      await act('secret_set', { key: keyName, value: val });
      clearFn('');
      setMsg({ error: '', ok: `${label} saved (AES-256 encrypted).` });
      reload();
    } catch (e) {
      setMsg({ error: e.message, ok: '' });
    }
  }

  return (
    <div>
      <div style={box}>
        <b>1. Govind Rider — Ola Maps API Key (50 Lakh Free Calls)</b>
        <p style={{ fontSize: 13, margin: '4px 0' }}>Status: {rOla?.set ? `Active (ends with ••••${rOla.hint})` : 'Not set yet'}</p>
        <input type="password" value={riderKey} onChange={(e) => setRiderKey(e.target.value)} placeholder="Paste Rider OLA_RIDER_API_KEY" autoComplete="off" style={{ ...inp, width: '100%' }} />
        <button type="button" disabled={riderKey.length < 10} style={{ ...btn('#16A34A'), marginTop: 6 }} onClick={() => save('OLA_RIDER_API_KEY', riderKey, setRiderKey, 'Rider Ola Maps Key')}>Save Rider Key</button>
      </div>

      <div style={box}>
        <b>2. Govind Captain — Ola Maps API Key (50 Lakh Free Calls)</b>
        <p style={{ fontSize: 13, margin: '4px 0' }}>Status: {cOla?.set ? `Active (ends with ••••${cOla.hint})` : 'Not set yet'}</p>
        <input type="password" value={capKey} onChange={(e) => setCapKey(e.target.value)} placeholder="Paste Captain OLA_CAPTAIN_API_KEY" autoComplete="off" style={{ ...inp, width: '100%' }} />
        <button type="button" disabled={capKey.length < 10} style={{ ...btn('#2563EB'), marginTop: 6 }} onClick={() => save('OLA_CAPTAIN_API_KEY', capKey, setCapKey, 'Captain Ola Maps Key')}>Save Captain Key</button>
      </div>

      <Msg error={msg.error || st.error} ok={msg.ok} />
      <h4>Admin audit log</h4>
      {(st.data?.audit || []).map((a, i) => <div key={i} style={{ fontSize: 12 }}>{when(a.created_at)} · {a.action} {a.target || ''}</div>)}
    </div>
  );
}

const TABS = [['captains', 'Captains'], ['dispatch', 'Dispatch'], ['rides', 'Live Rides'], ['money', 'Money'], ['referrals', 'Referrals'], ['sos', 'SOS Log'], ['settings', 'Settings']];

export default function RiderAdminPage() {
  const [authed, setAuthed] = useState(null);
  const [tab, setTab] = useState('captains');
  const [sos, setSos] = useState({ open: 0, latest: null });

  useEffect(() => {
    call('session').then(() => setAuthed(true)).catch(() => setAuthed(false));
    const out = () => setAuthed(false);
    window.addEventListener('ga-logout', out);
    return () => window.removeEventListener('ga-logout', out);
  }, []);

  useEffect(() => {
    if (!authed) return;
    let off = false;
    const poll = async () => {
      try {
        const d = await call('sos');
        if (!off) setSos({ open: d.open, latest: d.alerts.find((a) => a.status === 'open') || null });
      } catch {}
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => { off = true; clearInterval(id); };
  }, [authed]);

  if (authed === null) return <div style={{ padding: 20 }}>…</div>;
  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 12, fontFamily: 'system-ui, sans-serif', background: '#F9FAFB', minHeight: '100vh' }}>
      {sos.open > 0 && (
        <div role="alert" style={{ background: '#B91C1C', color: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, fontWeight: 700 }}>
          🚨 {sos.open} open SOS alert{sos.open > 1 ? 's' : ''}
          {sos.latest && sos.latest.lat != null && <> · <a href={mapsLink(sos.latest.lat, sos.latest.lon)} target="_blank" rel="noreferrer" style={{ color: '#fff' }}>Open location</a></>}
          {' · '}<button type="button" onClick={() => setTab('sos')} style={{ ...btn('#fff', '#B91C1C') }}>View</button>
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10, alignItems: 'center' }}>
        {TABS.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} style={btn(tab === k ? '#111827' : '#E5E7EB', tab === k ? '#fff' : '#111827')}>{l}</button>)}
        <button type="button" style={{ ...btn('#fff', '#B91C1C'), marginLeft: 'auto', border: '1px solid #B91C1C' }} onClick={async () => { await act('logout').catch(() => {}); setAuthed(false); }}>Logout</button>
      </div>
      {tab === 'captains' && <Captains />}
      {tab === 'dispatch' && <Dispatch />}
      {tab === 'rides' && <Rides />}
      {tab === 'money' && <Money />}
      {tab === 'referrals' && <Referrals />}
      {tab === 'sos' && <Sos />}
      {tab === 'settings' && <Settings />}
    </div>
  );
}
