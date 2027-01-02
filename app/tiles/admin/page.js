'use client';
import { useCallback, useEffect, useState } from 'react';

const TOKEN_KEY = 'govind_admin_token';
const NL = String.fromCharCode(10);
const GOLD = '#d4a84b';
const INK = '#14110c';
const arr = (x) => (Array.isArray(x) ? x : []);

const CATS = [['civil', 'Civil'], ['colour', 'Colour'], ['furniture', 'Furniture']];
const STATUSES = [['pending', 'Pending'], ['verified', 'Verified'], ['rejected', 'Rejected'], ['all', 'All']];
const CAT_LABEL = { BOTH: 'Tiles + Sanitaryware', TILES: 'Tiles', SANITARYWARE: 'Sanitaryware', CIVIL: 'Civil', COLOUR: 'Colour', FURNITURE: 'Furniture' };
const CLUSTER_LABEL = { NH_8A: '8A National Highway', JETPAR_ROAD: 'Jetpar Road', LAKHDHIRPUR_ROAD: 'Lakhdhirpur Road', RAFALESHWAR: 'Rafaleshwar', THANGADH: 'Thangadh', OTHER: 'Other city' };

const PATHS = {
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  chat: ['M4 5h16v11H9l-5 4z'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  pin: ['M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  out: ['M9 4H5v16h4', 'M16 8l4 4-4 4', 'M20 12H9'],
  rate: ['M4 20V10', 'M10 20V4', 'M16 20v-8', 'M22 20H2'],
  shop: ['M3 9l2-5h14l2 5', 'M4 9v11h16V9', 'M9 20v-6h6v6'],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  plans: ['M4 4h16v16H4z', 'M8 9h8', 'M8 13h8', 'M8 17h5'],
  ext: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v6H4V6h6'],
  wallet: ['M3 7h18v13H3z', 'M3 7l3-3h12l3 3', 'M16 13h2'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  video: ['M3 6h13v12H3z', 'M16 10l5-3v10l-5-3'],
};

const GST_PORTAL = 'https://gst.gov.in';
const GROUP_TITLE = { tiles: 'Tiles & Sanitaryware', civil: 'Civil & Building Materials', colour: 'Colour & Paint Store', furniture: 'Furniture, Doors & Windows' };
const inr = (n) => 'INR ' + Number(n || 0).toLocaleString('en-IN');

function fmtDate(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function rentInfo(shop, plans) {
  const rows = arr(plans && plans.rows);
  const focus = shop.category_focus;
  if (!focus || focus === 'BOTH' || focus === 'TILES' || focus === 'SANITARYWARE') {
    const r = rows.find((x) => x.item_key === shop.plan_tier);
    if (!r) return { amount: 0, per: 'month', label: 'Plan not set' };
    return { amount: Number(r.monthly_rent_inr) || 0, per: shop.plan_tier === 'TILES_3D_YEARLY' ? 'year' : 'month', label: r.label_en };
  }
  const subs = arr(shop.sub_items);
  const amount = subs.reduce((s, k) => {
    const r = rows.find((x) => x.item_key === k);
    return s + (r ? Number(r.monthly_rent_inr) || 0 : 0);
  }, 0);
  return { amount, per: 'month', label: subs.length + ' items' };
}

function Icon({ name, size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {arr(PATHS[name]).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

const card = { background: '#fff', borderRadius: 14, padding: 12, border: '1px solid #e5e5ea', marginBottom: 10 };
const inp = { width: '100%', boxSizing: 'border-box', padding: 10, minHeight: 42, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, background: '#fff', color: '#111' };
const lbl = { fontSize: 12, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 3 };
const btnBase = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 42, padding: '9px 14px', borderRadius: 10, border: 0, fontSize: 13.5, fontWeight: 800, cursor: 'pointer', textDecoration: 'none', boxSizing: 'border-box' };
const btnDark = { ...btnBase, background: INK, color: GOLD };
const btnGreen = { ...btnBase, background: '#16a34a', color: '#fff' };
const btnRed = { ...btnBase, background: '#dc2626', color: '#fff' };
const btnLight = { ...btnBase, background: '#fff', color: INK, border: '1.5px solid #CBD5E1' };
const chip = (on) => ({ ...btnBase, minHeight: 38, padding: '7px 14px', borderRadius: 18, background: on ? INK : '#fff', color: on ? GOLD : '#111', border: '1.5px solid ' + (on ? INK : '#CBD5E1') });

async function api(path, opts) {
  const o = opts || {};
  const tok = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(TOKEN_KEY) || '' : '';
  const res = await fetch(path, {
    method: o.method || 'GET',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': tok },
    body: o.body ? JSON.stringify(o.body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(data.error || 'Request failed (' + res.status + ').');
    e.status = res.status;
    throw e;
  }
  return data;
}

function fmtTime(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function phoneDigits(p) {
  return String(p || '').replace(/D/g, '').slice(-10);
}

function waUrl(phone, text) {
  const d = phoneDigits(phone);
  return d ? 'https://wa.me' + d + '?text=' + encodeURIComponent(text || '') : '';
}

function LoginView({ onLogin }) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (busy || !pin) return;
    setBusy(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { action: 'login', pin } });
      sessionStorage.setItem(TOKEN_KEY, d.token);
      onLogin();
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }

  return (
    <main style={{ minHeight: '100dvh', background: '#f4f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <form onSubmit={submit} style={{ ...card, width: '100%', maxWidth: 360, padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: INK, marginBottom: 4 }}>
          <Icon name="lock" size={22} />
          <b style={{ fontSize: 18 }}>Govind Admin</b>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569' }}>Enter the admin PIN to continue.</p>
        <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" style={inp} />
        {err ? <p style={{ margin: '8px 0 0', fontSize: 13, fontWeight: 700, color: '#b91c1c' }}>{err}</p> : null}
        <button type="submit" disabled={busy || !pin} style={{ ...btnDark, width: '100%', marginTop: 12, opacity: busy || !pin ? 0.6 : 1 }}>{busy ? 'Checking...' : 'Login'}</button>
      </form>
    </main>
  );
}

function RateRow({ row, onSaved, onAuth }) {
  const [rate, setRate] = useState(row.rate_inr === null || row.rate_inr === undefined ? '' : String(row.rate_inr));
  const [stock, setStock] = useState(row.in_stock !== false);
  const [note, setNote] = useState(row.note || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  const baseRate = row.rate_inr === null || row.rate_inr === undefined ? '' : String(row.rate_inr);
  const dirty = rate !== baseRate || stock !== (row.in_stock !== false) || note !== (row.note || '');

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { action: 'save_rate', item_key: row.item_key, rate_inr: rate, in_stock: stock, note } });
      onSaved(d.row);
      setBad(false);
      setMsg('Saved');
      setTimeout(() => setMsg(''), 2500);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusy(false);
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
        <b style={{ fontSize: 15 }}>{row.name_en}</b>
        <span style={{ fontSize: 12, color: '#64748B' }}>per {row.unit}</span>
      </div>
      <div style={{ fontSize: 11.5, color: '#94A3B8', marginBottom: 8 }}>{row.updated_at ? 'Updated ' + fmtTime(row.updated_at) : 'Never updated'}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end' }}>
        <div>
          <label style={lbl}>Rate (INR)</label>
          <input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" placeholder="Not set" style={inp} />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 42, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
          <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} style={{ width: 22, height: 22 }} />
          In stock
        </label>
      </div>
      <label style={{ ...lbl, marginTop: 8 }}>Note (English only)</label>
      <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Optional" style={inp} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={save} disabled={busy || !dirty} style={{ ...btnDark, opacity: busy || !dirty ? 0.5 : 1 }}>
          <Icon name="check" size={16} />{busy ? 'Saving...' : 'Save Rate'}
        </button>
        {msg ? <span style={{ fontSize: 13, fontWeight: 700, color: bad ? '#b91c1c' : '#166534' }}>{msg}</span> : null}
      </div>
    </div>
  );
}

function RatesTab({ onAuth }) {
  const [cat, setCat] = useState('civil');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin?view=rates&category=' + cat);
      setRows(arr(d.rows));
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setErr(x.message);
      setRows([]);
    }
    setLoading(false);
  }, [cat, onAuth]);

  useEffect(() => { load(); }, [load]);

  const merge = (saved) => setRows((rs) => arr(rs).map((r) => (r.item_key === saved.item_key ? { ...r, ...saved } : r)));

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {arr(CATS).map((c) => <button key={c[0]} type="button" style={chip(cat === c[0])} onClick={() => setCat(c[0])}>{c[1]}</button>)}
      </div>
      {loading ? <div style={{ ...card, fontSize: 13 }}>Loading...</div> : null}
      {err ? <div style={{ ...card, fontSize: 13, color: '#b91c1c' }}>{err}</div> : null}
      {!loading && !err && arr(rows).length === 0 ? <div style={{ ...card, fontSize: 13 }}>No items in this category yet.</div> : null}
      {!loading ? arr(rows).map((r) => <RateRow key={r.item_key} row={r} onSaved={merge} onAuth={onAuth} />) : null}
    </div>
  );
}

function Badge({ status, live }) {
  const s = String(status || 'PENDING').toUpperCase();
  const map = { VERIFIED: ['#dcfce7', '#166534'], PENDING: ['#fef3c7', '#92400e'], REJECTED: ['#fee2e2', '#991b1b'] };
  const m = map[s] || map.PENDING;
  return (
    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 12, background: m[0], color: m[1], fontSize: 11.5, fontWeight: 900 }}>
      {s}{s === 'VERIFIED' ? (live ? ' | LIVE' : ' | OFFLINE') : ''}
    </span>
  );
}

function ShopCard({ shop, plans, onChanged, onAuth }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [creditOpen, setCreditOpen] = useState(false);
  const [credit, setCredit] = useState('');

  async function act(body) {
    setBusy(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { ...body, id: shop.id } });
      onChanged(d.row);
      setRejecting(false);
      setReason('');
      setCreditOpen(false);
      setCredit('');
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setErr(x.message);
    }
    setBusy(false);
  }

  const phone = shop.owner_phone || '';
  const hasGeo = shop.lat !== null && shop.lat !== undefined && shop.lon !== null && shop.lon !== undefined;
  const rent = rentInfo(shop, plans);
  const subs = arr(shop.sub_items);
  const labelOf = (k) => { const r = arr(plans && plans.rows).find((x) => x.item_key === k); return r ? r.label_en : k; };
  const expired = shop.plan_expires_at ? new Date(shop.plan_expires_at).getTime() < Date.now() : false;
  const wa = waUrl(phone, ['Hello from Govind.', 'Regarding your registration: ' + shop.business_name].join(NL));

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
        <b style={{ fontSize: 15.5 }}>{shop.business_name}</b>
        <Badge status={shop.verify_status} live={shop.is_live} />
      </div>
      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
        {(CAT_LABEL[shop.category_focus] || shop.category_focus || '-')}{shop.kind ? ' | ' + shop.kind : ''} | {CLUSTER_LABEL[shop.cluster] || shop.cluster || '-'}
      </div>
      <div style={{ fontSize: 13, marginTop: 6 }}>{shop.address || '-'}</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>Phone: <b>{phone || '-'}</b></div>
      <div style={{ fontSize: 13, marginTop: 2 }}>GSTIN: <b>{shop.gstin || 'Not given'}</b></div>
      <div style={{ fontSize: 13, marginTop: 2 }}>
        GPS: {hasGeo ? (
          <a href={'https://google.com' + shop.lat + ',' + shop.lon} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: 700 }}>
            {Number(shop.lat).toFixed(5)}, {Number(shop.lon).toFixed(5)}
          </a>
        ) : <b>Not captured</b>}
      </div>
      <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>Registered {fmtTime(shop.created_at)}</div>
      <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e5e5ea' }}>
        {subs.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
            {subs.map((k) => <span key={k} style={{ padding: '3px 9px', borderRadius: 12, background: '#e0e7ff', color: '#3730a3', fontSize: 11.5, fontWeight: 800 }}>{labelOf(k)}</span>)}
          </div>
        ) : null}
        <div style={{ fontSize: 13 }}>Rent: <b>{inr(rent.amount)} / {rent.per}</b> <span style={{ color: '#64748B' }}>({rent.label})</span></div>
        <div style={{ fontSize: 13, marginTop: 3, color: expired ? '#b91c1c' : '#111' }}>
          Plan valid till: <b>{shop.plan_expires_at ? fmtDate(shop.plan_expires_at) : 'Not started (starts on approval)'}</b>{expired ? ' - EXPIRED' : ''}
        </div>
        <div style={{ fontSize: 13, marginTop: 3 }}>Wallet: <b>{inr(shop.wallet_balance)}</b></div>
        {shop.owner_email ? <div style={{ fontSize: 12.5, marginTop: 3, color: '#475569' }}>Email: {shop.owner_email}</div> : null}
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          <button type="button" disabled={busy} onClick={() => act({ action: 'extend_plan', days: 30 })} style={{ ...btnLight, minHeight: 38, opacity: busy ? 0.6 : 1 }}>+ Extend 30 Days</button>
          <button type="button" disabled={busy} onClick={() => setCreditOpen((o) => !o)} style={{ ...btnLight, minHeight: 38 }}><Icon name="wallet" size={16} />+ Credit Wallet</button>
        </div>
        {creditOpen ? (
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input value={credit} onChange={(e) => setCredit(e.target.value)} inputMode="decimal" placeholder="Amount in INR" style={inp} />
            <button type="button" disabled={busy || !(Number(credit) > 0)} onClick={() => act({ action: 'credit_wallet', amount: credit })} style={{ ...btnGreen, opacity: busy || !(Number(credit) > 0) ? 0.5 : 1 }}>Add</button>
          </div>
        ) : null}
      </div>
      {shop.verify_status === 'REJECTED' && shop.reject_reason ? <div style={{ fontSize: 13, color: '#991b1b', marginTop: 6 }}>Reason: {shop.reject_reason}</div> : null}
      <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
        {shop.photo_url ? (
          <a href={shop.photo_url} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
            <img src={shop.photo_url} alt="Shop board" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 10, border: '1px solid #CBD5E1', display: 'block' }} />
          </a>
        ) : <div style={{ fontSize: 12.5, color: '#94A3B8', alignSelf: 'center' }}>No shop photo</div>}
        {shop.gst_url ? <a href={shop.gst_url} target="_blank" rel="noopener noreferrer" style={{ ...btnLight, alignSelf: 'center' }}>View GST document</a> : <div style={{ fontSize: 12.5, color: '#94A3B8', alignSelf: 'center' }}>No GST document</div>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        {phoneDigits(phone) ? <a href={'tel:+91' + phoneDigits(phone)} style={btnLight}><Icon name="phone" size={16} />Call</a> : null}
        {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" style={btnLight}><Icon name="chat" size={16} />WhatsApp</a> : null}
        {shop.gstin ? <a href={GST_PORTAL} target="_blank" rel="noopener noreferrer" style={btnLight}><Icon name="ext" size={16} />Check on Govt GST Portal</a> : null}
        {shop.gstin ? <button type="button" style={btnLight} onClick={() => { try { navigator.clipboard.writeText(shop.gstin); } catch (e) {} }}>Copy GSTIN</button> : null}
      </div>

      {rejecting ? (
        <div style={{ marginTop: 10 }}>
          <label style={lbl}>Reason for rejection</label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="Example: GST number does not match" style={inp} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" disabled={busy || reason.trim().length < 3} onClick={() => act({ action: 'reject', reason })} style={{ ...btnRed, opacity: busy || reason.trim().length < 3 ? 0.5 : 1 }}>Confirm Reject</button>
            <button type="button" onClick={() => { setRejecting(false); setReason(''); }} style={btnLight}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {shop.verify_status !== 'VERIFIED' ? (
            <button type="button" disabled={busy} onClick={() => act({ action: 'approve' })} style={{ ...btnGreen, opacity: busy ? 0.6 : 1 }}><Icon name="check" size={16} />Approve and Go Live</button>
          ) : (
            <button type="button" disabled={busy} onClick={() => act({ action: 'set_live', is_live: !shop.is_live })} style={{ ...btnLight, opacity: busy ? 0.6 : 1 }}>{shop.is_live ? 'Take Offline' : 'Go Live'}</button>
          )}
          {shop.verify_status !== 'REJECTED' ? (
            <button type="button" disabled={busy} onClick={() => setRejecting(true)} style={btnRed}><Icon name="x" size={16} />Reject</button>
          ) : null}
        </div>
      )}
      {err ? <div style={{ fontSize: 13, fontWeight: 700, color: '#b91c1c', marginTop: 8 }}>{err}</div> : null}
    </div>
  );
}

function ShopsTab({ onAuth, plans }) {
  const [status, setStatus] = useState('pending');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin?view=shops&status=' + status);
      setRows(arr(d.rows));
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setErr(x.message);
      setRows([]);
    }
    setLoading(false);
  }, [status, onAuth]);

  useEffect(() => { load(); }, [load]);

  const merge = (changed) => setRows((rs) => arr(rs).map((r) => (r.id === changed.id ? { ...r, ...changed } : r)));

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {arr(STATUSES).map((s) => <button key={s[0]} type="button" style={chip(status === s[0])} onClick={() => setStatus(s[0])}>{s[1]}</button>)}
        <button type="button" onClick={load} style={{ ...btnLight, minHeight: 38, padding: '7px 12px' }}><Icon name="refresh" size={16} />Refresh</button>
      </div>
      {loading ? <div style={{ ...card, fontSize: 13 }}>Loading...</div> : null}
      {err ? <div style={{ ...card, fontSize: 13, color: '#b91c1c' }}>{err}</div> : null}
      {!loading && !err && arr(rows).length === 0 ? <div style={{ ...card, fontSize: 13 }}>No shops in this list.</div> : null}
      {!loading ? arr(rows).map((s) => <ShopCard key={s.id} shop={s} plans={plans} onChanged={merge} onAuth={onAuth} />) : null}
    </div>
  );
}

function EnquiriesTab({ onAuth }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin?view=enquiries');
      setRows(arr(d.rows));
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setErr(x.message);
      setRows([]);
    }
    setLoading(false);
  }, [onAuth]);

  useEffect(() => { load(); }, [load]);

  const tone = { Tiles: '#7c3aed', Civil: '#b45309', Colour: '#0e7490', Furniture: '#15803d' };

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <button type="button" onClick={load} style={btnLight}><Icon name="refresh" size={16} />Refresh</button>
      </div>
      {loading ? <div style={{ ...card, fontSize: 13 }}>Loading...</div> : null}
      {err ? <div style={{ ...card, fontSize: 13, color: '#b91c1c' }}>{err}</div> : null}
      {!loading && !err && arr(rows).length === 0 ? <div style={{ ...card, fontSize: 13 }}>No enquiries yet.</div> : null}
      {!loading ? arr(rows).map((e) => {
        const ph = phoneDigits(e.buyer_phone);
        return (
          <div key={e.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 11.5, fontWeight: 900, color: '#fff', background: tone[e.category] || INK, padding: '3px 10px', borderRadius: 12 }}>{e.category}</span>
              <span style={{ fontSize: 12, color: '#94A3B8' }}>{fmtTime(e.when)}</span>
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 6 }}>{e.buyer_name || 'Customer'}</div>
            {e.item ? <div style={{ fontSize: 13, color: '#334155', marginTop: 2 }}>{e.item}</div> : null}
            <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
              {[e.shop, e.qty, e.total ? 'INR ' + Number(e.total).toLocaleString('en-IN') : '', e.status].filter(Boolean).join(' | ')}
            </div>
            {ph ? (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <a href={'tel:+91' + ph} style={btnDark}><Icon name="phone" size={16} />Call {ph}</a>
                <a href={waUrl(ph, 'Hello from Govind.')} target="_blank" rel="noopener noreferrer" style={btnLight}><Icon name="chat" size={16} />WhatsApp</a>
              </div>
            ) : <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>No phone number saved</div>}
          </div>
        );
      }) : null}
    </div>
  );
}

function PlanRow({ row, onSaved, onAuth }) {
  const base = row.monthly_rent_inr === null || row.monthly_rent_inr === undefined ? '' : String(row.monthly_rent_inr);
  const [rent, setRent] = useState(base);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);
  const dirty = rent !== base;

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { action: 'save_plan', item_key: row.item_key, monthly_rent_inr: rent } });
      onSaved(d.row);
      setBad(false);
      setMsg('Saved');
      setTimeout(() => setMsg(''), 2000);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusy(false);
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 104px auto', gap: 8, alignItems: 'center', padding: '8px 0', borderTop: '1px solid #eef0f3' }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{row.label_en}</div>
        <div style={{ fontSize: 11, color: '#94A3B8' }}>{row.item_key}{row.item_key === 'TILES_3D_YEARLY' ? ' | per year' : ' | per month'}{msg ? ' | ' : ''}<span style={{ color: bad ? '#b91c1c' : '#166534', fontWeight: 700 }}>{msg}</span></div>
      </div>
      <input value={rent} onChange={(e) => setRent(e.target.value)} inputMode="decimal" style={{ ...inp, minHeight: 38, padding: 8 }} aria-label={row.label_en} />
      <button type="button" onClick={save} disabled={busy || !dirty} style={{ ...btnDark, minHeight: 38, padding: '6px 12px', opacity: busy || !dirty ? 0.5 : 1 }}>{busy ? '...' : 'Save'}</button>
    </div>
  );
}

function PlatformFeeCard({ onAuth }) {
  const [fee, setFee] = useState('0');
  const [advance, setAdvance] = useState('20');
  const [gst, setGst] = useState('18');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api('/api/tiles/admin?view=tile_settings');
      const s = d.settings || {};
      setFee(String(s.platform_fee_inr === undefined || s.platform_fee_inr === null ? 0 : s.platform_fee_inr));
      setAdvance(String(s.safepay_advance_pct === undefined || s.safepay_advance_pct === null ? 20 : s.safepay_advance_pct));
      setGst(String(s.gst_percent === undefined || s.gst_percent === null ? 18 : s.gst_percent));
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setLoading(false);
  }, [onAuth]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', {
        method: 'POST',
        body: { action: 'save_tile_settings', platform_fee_inr: fee, safepay_advance_pct: advance, gst_percent: gst },
      });
      const s = d.settings || {};
      if (s.platform_fee_inr !== undefined) setFee(String(s.platform_fee_inr));
      if (s.safepay_advance_pct !== undefined) setAdvance(String(s.safepay_advance_pct));
      if (s.gst_percent !== undefined) setGst(String(s.gst_percent));
      setBad(false);
      setMsg('Saved');
      setTimeout(() => setMsg(''), 2500);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusy(false);
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Icon name="wallet" size={20} color={INK} />
        <b style={{ fontSize: 15.5 }}>Platform Fee</b>
      </div>
      <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748B' }}>
        Buyer app and Safe-Pay use these values. Keep Platform Fee at 0 to hide the fee line.
      </p>
      {loading ? <div style={{ fontSize: 13, color: '#64748B' }}>Loading...</div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div>
          <label style={lbl}>Platform Fee (INR)</label>
          <input value={fee} onChange={(e) => setFee(e.target.value)} inputMode="decimal" style={inp} />
        </div>
        <div>
          <label style={lbl}>Safe-Pay Advance (%)</label>
          <input value={advance} onChange={(e) => setAdvance(e.target.value)} inputMode="decimal" style={inp} />
        </div>
        <div>
          <label style={lbl}>GST (%)</label>
          <input value={gst} onChange={(e) => setGst(e.target.value)} inputMode="decimal" style={inp} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={save} disabled={busy || loading} style={{ ...btnDark, opacity: busy || loading ? 0.6 : 1 }}>
          <Icon name="check" size={16} />{busy ? 'Saving...' : 'Save Platform Fee'}
        </button>
        {msg ? <span style={{ fontSize: 13, fontWeight: 700, color: bad ? '#b91c1c' : '#166534' }}>{msg}</span> : null}
      </div>
    </div>
  );
}

function EscrowPayoutsCard({ onAuth }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin?view=escrow_payouts');
      setRows(arr(d.rows));
      setBad(false);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
      setRows([]);
    }
    setLoading(false);
  }, [onAuth]);

  useEffect(() => { load(); }, [load]);

  async function release(row) {
    const ok = typeof window === 'undefined' ? true : window.confirm('Release escrow payout of ' + inr(row.payout_inr || row.amount_inr) + ' for order ' + (row.order_code || row.id) + '?');
    if (!ok) return;
    setBusyId(String(row.id));
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { action: 'release_payout', id: row.id } });
      const updated = d.row || { ...row, status: 'RELEASED' };
      setRows((rs) => arr(rs).map((r) => (r.id === row.id ? { ...r, ...updated } : r)));
      setBad(false);
      setMsg('Payout released');
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusyId('');
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="shield" size={20} color={INK} />
          <b style={{ fontSize: 15.5 }}>Govind Safe-Pay Escrow Payouts</b>
        </div>
        <button type="button" onClick={load} style={{ ...btnLight, minHeight: 34, padding: '5px 10px', fontSize: 12 }}><Icon name="refresh" size={14} />Refresh</button>
      </div>
      <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748B' }}>
        Buyer advance is held by Govind. Release the balance to the factory after delivery is confirmed.
      </p>
      {loading ? <div style={{ fontSize: 13, color: '#64748B' }}>Loading...</div> : null}
      {msg ? <div style={{ fontSize: 13, fontWeight: 700, color: bad ? '#b91c1c' : '#166534', marginBottom: 8 }}>{msg}</div> : null}
      {!loading && !bad && arr(rows).length === 0 ? <div style={{ fontSize: 13, color: '#64748B' }}>No escrow payouts pending.</div> : null}
      {arr(rows).map((r) => (
        <div key={r.id} style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e5e5ea', marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
            <b style={{ fontSize: 14 }}>{r.order_code || r.order_id || ('Order ' + r.id)}</b>
            <span style={{ fontSize: 11.5, fontWeight: 900, color: r.status === 'RELEASED' ? '#166534' : '#92400e' }}>{r.status || 'PENDING'}</span>
          </div>
          <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
            {[r.factory_name || r.shop_name, r.buyer_name ? 'Buyer: ' + r.buyer_name : '', r.created_at ? fmtTime(r.created_at) : ''].filter(Boolean).join(' | ')}
          </div>
          <div style={{ fontSize: 13, marginTop: 5 }}>
            Payout: <b>{inr(r.payout_inr || r.amount_inr)}</b>
            {r.advance_inr ? <span style={{ color: '#64748B' }}> | Advance held: {inr(r.advance_inr)}</span> : null}
          </div>
          {r.status !== 'RELEASED' ? (
            <button type="button" onClick={() => release(r)} disabled={busyId === String(r.id)} style={{ ...btnGreen, marginTop: 8, opacity: busyId === String(r.id) ? 0.6 : 1 }}>
              <Icon name="check" size={16} />{busyId === String(r.id) ? 'Releasing...' : 'Release Payout'}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function DisputesCard({ onAuth }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);
  const [notes, setNotes] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin?view=disputes');
      setRows(arr(d.rows));
      setBad(false);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
      setRows([]);
    }
    setLoading(false);
  }, [onAuth]);

  useEffect(() => { load(); }, [load]);

  async function resolve(row, decision) {
    const ok = typeof window === 'undefined' ? true : window.confirm('Mark this dispute as ' + decision + '?');
    if (!ok) return;
    setBusyId(String(row.id));
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', {
        method: 'POST',
        body: { action: 'resolve_dispute', id: row.id, decision, note: notes[row.id] || '' },
      });
      const updated = d.row || { ...row, dispute_status: decision };
      setRows((rs) => arr(rs).map((r) => (r.id === row.id ? { ...r, ...updated } : r)));
      setBad(false);
      setMsg('Dispute updated');
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusyId('');
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="video" size={20} color={INK} />
          <b style={{ fontSize: 15.5 }}>Unloading Video Dispute / Replacement Review</b>
        </div>
        <button type="button" onClick={load} style={{ ...btnLight, minHeight: 34, padding: '5px 10px', fontSize: 12 }}><Icon name="refresh" size={14} />Refresh</button>
      </div>
      <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748B' }}>
        Buyer uploads an unloading video with the claim. Review the video, then approve replacement, approve refund, or reject.
      </p>
      {loading ? <div style={{ fontSize: 13, color: '#64748B' }}>Loading...</div> : null}
      {msg ? <div style={{ fontSize: 13, fontWeight: 700, color: bad ? '#b91c1c' : '#166534', marginBottom: 8 }}>{msg}</div> : null}
      {!loading && !bad && arr(rows).length === 0 ? <div style={{ fontSize: 13, color: '#64748B' }}>No disputes pending review.</div> : null}
      {arr(rows).map((r) => {
        const video = r.video_url || r.dispute_video_url || '';
        const status = r.dispute_status || r.status || 'OPEN';
        return (
          <div key={r.id} style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e5e5ea', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
              <b style={{ fontSize: 14 }}>{r.order_code || r.order_id || ('Order ' + r.id)}</b>
              <span style={{ fontSize: 11.5, fontWeight: 900, color: status === 'OPEN' ? '#92400e' : '#166534' }}>{status}</span>
            </div>
            <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
              {[r.buyer_name, r.factory_name || r.shop_name, r.created_at ? fmtTime(r.created_at) : ''].filter(Boolean).join(' | ')}
            </div>
            {r.reason || r.dispute_reason ? <div style={{ fontSize: 13, marginTop: 5 }}>Reason: {r.reason || r.dispute_reason}</div> : null}
            {video ? (
              <div style={{ marginTop: 8 }}>
                <video src={video} controls playsInline style={{ width: '100%', maxHeight: 220, borderRadius: 10, background: '#000', display: 'block' }} />
                <a href={video} target="_blank" rel="noopener noreferrer" style={{ ...btnLight, marginTop: 6, minHeight: 36 }}><Icon name="ext" size={14} />Open Video</a>
              </div>
            ) : <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 6 }}>No video uploaded</div>}
            {status === 'OPEN' ? (
              <div style={{ marginTop: 8 }}>
                <label style={lbl}>Admin note (optional)</label>
                <input
                  value={notes[r.id] || ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                  maxLength={250}
                  placeholder="Example: Video shows 4 broken tiles"
                  style={inp}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => resolve(r, 'REPLACEMENT')} disabled={busyId === String(r.id)} style={{ ...btnGreen, opacity: busyId === String(r.id) ? 0.6 : 1 }}>Approve Replacement</button>
                  <button type="button" onClick={() => resolve(r, 'REFUND')} disabled={busyId === String(r.id)} style={{ ...btnDark, opacity: busyId === String(r.id) ? 0.6 : 1 }}>Approve Refund</button>
                  <button type="button" onClick={() => resolve(r, 'REJECTED')} disabled={busyId === String(r.id)} style={{ ...btnRed, opacity: busyId === String(r.id) ? 0.6 : 1 }}>Reject Claim</button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function PlansTab({ plans, onReload, onSettings, onRow, onAuth }) {
  const st = plans.settings || {};
  const [days, setDays] = useState('30');
  const [commOn, setCommOn] = useState(true);
  const [pct, setPct] = useState('15');
  const [packs, setPacks] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  useEffect(() => {
    setDays(String(st.free_trial_days === undefined || st.free_trial_days === null ? 30 : st.free_trial_days));
    setCommOn(st.commission_enabled !== false);
    setPct(String(st.commission_percent === undefined || st.commission_percent === null ? 15 : st.commission_percent));
    setPacks(String(st.recharge_packs || ''));
  }, [st.free_trial_days, st.commission_enabled, st.commission_percent, st.recharge_packs]);

  async function saveSettings() {
    setBusy(true);
    setMsg('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { action: 'save_settings', free_trial_days: days, commission_enabled: commOn, commission_percent: pct, recharge_packs: packs } });
      onSettings(d.settings);
      setBad(false);
      setMsg('Settings saved');
      setTimeout(() => setMsg(''), 2500);
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setBad(true);
      setMsg(x.message);
    }
    setBusy(false);
  }

  const groups = ['tiles', 'civil', 'colour', 'furniture'];

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <button type="button" onClick={onReload} style={btnLight}><Icon name="refresh" size={16} />Refresh</button>
      </div>
      {plans.loading ? <div style={{ ...card, fontSize: 13 }}>Loading...</div> : null}
      {plans.err ? <div style={{ ...card, fontSize: 13, color: '#b91c1c' }}>{plans.err} Run stepB_migration.sql in Supabase first.</div> : null}

      <PlatformFeeCard onAuth={onAuth} />
      <EscrowPayoutsCard onAuth={onAuth} />
      <DisputesCard onAuth={onAuth} />

      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 8 }}>Platform settings</div>
        <label style={lbl}>Free trial days (starts when a shop is approved)</label>
        <input value={days} onChange={(e) => setDays(e.target.value)} inputMode="numeric" style={inp} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 6 }}>
          <input type="checkbox" checked={commOn} onChange={(e) => setCommOn(e.target.checked)} style={{ width: 22, height: 22 }} />
          Commission on confirmed orders
        </label>
        <label style={lbl}>Commission percent</label>
        <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" style={inp} />
        <label style={{ ...lbl, marginTop: 8 }}>Recharge packs (INR, separated by commas)</label>
        <input value={packs} onChange={(e) => setPacks(e.target.value)} placeholder="500,1000,2500,5000,10000" style={inp} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <button type="button" onClick={saveSettings} disabled={busy} style={{ ...btnDark, opacity: busy ? 0.6 : 1 }}><Icon name="check" size={16} />{busy ? 'Saving...' : 'Save Settings'}</button>
          {msg ? <span style={{ fontSize: 13, fontWeight: 700, color: bad ? '#b91c1c' : '#166534' }}>{msg}</span> : null}
        </div>
      </div>

      {arr(groups).map((g) => {
        const list = arr(plans.rows).filter((r) => r.group_cat === g);
        if (!list.length) return null;
        return (
          <div key={g} style={card}>
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 4 }}>{GROUP_TITLE[g]}</div>
            {list.map((r) => <PlanRow key={r.item_key + String(r.monthly_rent_inr)} row={r} onSaved={onRow} onAuth={onAuth} />)}
          </div>
        );
      })}
    </div>
  );
}

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState('rates');
  const [plans, setPlans] = useState({ settings: null, rows: [], loading: false, err: '' });

  useEffect(() => {
    setAuthed(Boolean(sessionStorage.getItem(TOKEN_KEY)));
    setReady(true);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAuthed(false);
  }, []);

  const loadPlans = useCallback(async () => {
    setPlans((p) => ({ ...p, loading: true, err: '' }));
    try {
      const d = await api('/api/tiles/admin?view=plans');
      setPlans({ settings: d.settings || null, rows: arr(d.rows || d.plans), loading: false, err: '' });
    } catch (x) {
      if (x.status === 401) { logout(); return; }
      setPlans((p) => ({ ...p, loading: false, err: x.message }));
    }
  }, [logout]);

  useEffect(() => {
    if (authed) loadPlans();
  }, [authed, loadPlans]);

  if (!ready) return null;
  if (!authed) return <LoginView onLogin={() => setAuthed(true)} />;

  const TABS = [['rates', 'Daily Rates', 'rate'], ['shops', 'Shops', 'shop'], ['enquiries', 'Enquiries', 'list'], ['plans', 'Plans & Rates', 'plans']];

  return (
    <main style={{ minHeight: '100dvh', background: '#f4f4f6', fontFamily: 'system-ui, sans-serif', color: '#111', paddingBottom: 24 }}>
      <header style={{ background: INK, color: '#fff', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, position: 'sticky', top: 0, zIndex: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: GOLD, fontWeight: 900, fontSize: 15.5 }}>
          <Icon name="lock" size={18} />Govind Admin
        </div>
        <button type="button" onClick={logout} style={{ ...btnBase, minHeight: 36, padding: '6px 12px', background: '#2a2418', color: '#fff' }}><Icon name="out" size={16} />Logout</button>
      </header>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, marginBottom: 14 }}>
          {arr(TABS).map((t) => (
            <button key={t[0]} type="button" onClick={() => setTab(t[0])}
              style={{ ...btnBase, flexDirection: 'column', gap: 3, minHeight: 58, padding: '8px 2px', textAlign: 'center', lineHeight: 1.15, background: tab === t[0] ? INK : '#fff', color: tab === t[0] ? GOLD : '#111', border: '1.5px solid ' + (tab === t[0] ? INK : '#CBD5E1'), fontSize: 11.5 }}>
              <Icon name={t[2]} size={20} />{t[1]}
            </button>
          ))}
        </div>
        {tab === 'rates' ? <RatesTab onAuth={logout} /> : null}
        {tab === 'shops' ? <ShopsTab onAuth={logout} plans={plans} /> : null}
        {tab === 'enquiries' ? <EnquiriesTab onAuth={logout} /> : null}
        {tab === 'plans' ? (
          <PlansTab plans={plans} onReload={loadPlans} onAuth={logout}
            onSettings={(s) => setPlans((p) => ({ ...p, settings: s }))}
            onRow={(r) => setPlans((p) => ({ ...p, rows: arr(p.rows).map((x) => (x.item_key === r.item_key ? { ...x, ...r } : x)) }))} />
        ) : null}
      </div>
    </main>
  );
}
