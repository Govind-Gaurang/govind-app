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
};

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
  return String(p || '').replace(/\D/g, '').slice(-10);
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

function ShopCard({ shop, onChanged, onAuth }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');

  async function act(body) {
    setBusy(true);
    setErr('');
    try {
      const d = await api('/api/tiles/admin', { method: 'POST', body: { ...body, id: shop.id } });
      onChanged(d.row);
      setRejecting(false);
      setReason('');
    } catch (x) {
      if (x.status === 401) { onAuth(); return; }
      setErr(x.message);
    }
    setBusy(false);
  }

  const phone = shop.owner_phone || '';
  const hasGeo = shop.lat !== null && shop.lat !== undefined && shop.lon !== null && shop.lon !== undefined;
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

function ShopsTab({ onAuth }) {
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
      {!loading ? arr(rows).map((s) => <ShopCard key={s.id} shop={s} onChanged={merge} onAuth={onAuth} />) : null}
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

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState('rates');

  useEffect(() => {
    setAuthed(Boolean(sessionStorage.getItem(TOKEN_KEY)));
    setReady(true);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAuthed(false);
  }, []);

  if (!ready) return null;
  if (!authed) return <LoginView onLogin={() => setAuthed(true)} />;

  const TABS = [['rates', 'Daily Rates', 'rate'], ['shops', 'Shops', 'shop'], ['enquiries', 'Enquiries', 'list']];

  return (
    <main style={{ minHeight: '100dvh', background: '#f4f4f6', fontFamily: 'system-ui, sans-serif', color: '#111', paddingBottom: 24 }}>
      <header style={{ background: INK, color: '#fff', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, position: 'sticky', top: 0, zIndex: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: GOLD, fontWeight: 900, fontSize: 15.5 }}>
          <Icon name="lock" size={18} />Govind Admin
        </div>
        <button type="button" onClick={logout} style={{ ...btnBase, minHeight: 36, padding: '6px 12px', background: '#2a2418', color: '#fff' }}><Icon name="out" size={16} />Logout</button>
      </header>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 14 }}>
          {arr(TABS).map((t) => (
            <button key={t[0]} type="button" onClick={() => setTab(t[0])}
              style={{ ...btnBase, flexDirection: 'column', gap: 3, minHeight: 56, background: tab === t[0] ? INK : '#fff', color: tab === t[0] ? GOLD : '#111', border: '1.5px solid ' + (tab === t[0] ? INK : '#CBD5E1'), fontSize: 12.5 }}>
              <Icon name={t[2]} size={20} />{t[1]}
            </button>
          ))}
        </div>

        {tab === 'rates' ? <RatesTab onAuth={logout} /> : null}
        {tab === 'shops' ? <ShopsTab onAuth={logout} /> : null}
        {tab === 'enquiries' ? <EnquiriesTab onAuth={logout} /> : null}
      </div>
    </main>
  );
}
