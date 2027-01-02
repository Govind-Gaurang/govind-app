'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { SIZES, FINISHES, shortSize, packingFor } from '../../../lib/tiles/specs';
import { jitsiUrl } from '../LiveVideoHelpModal';
import { waLink } from '../itemUtils';
import PdfImporter from './PdfImporter';
import DesignStudio, { matchSizeLabel } from './DesignStudio';
import { say, EMAIL_RE } from './partnerDict';
import PartnerWizard, { TermsModal, card, inp, btn, btnDark, btnLight, miniLb } from './PartnerWizard';

const API = '/api/tiles/partner/factory';
const GOVIND_WA = process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || '';
const RZP_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
const NL = String.fromCharCode(10);
const mini = { padding: 6, marginTop: 1, width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 };

const RATE_PRESETS = [
  ['CEMENT_OPC', 'Cement (OPC / PPC)'], ['TMT_STEEL', 'TMT Steel Bars'],
  ['RIVER_SAND', 'Sand / Kapchi'], ['AAC_BLOCKS', 'Bricks / AAC Blocks'],
  ['PVC_PIPES', 'Plumbing Pipes & Fittings'], ['WIRES_SWITCH', 'Electrical Wires & Switches'],
  ['WALL_PAINT', 'Interior / Exterior Paint'], ['WALL_PUTTY', 'Wall Putty & Primer'],
  ['FLUSH_DOOR', 'Doors & Plywood'], ['CUSTOM_ITEM', 'Custom Material Item'],
];

function VerifyBadge({ factory, lang }) {
  const s = String((factory && factory.verify_status) || 'PENDING').toUpperCase();
  const map = {
    VERIFIED: ['#dcfce7', '#16a34a', '#166534', say(lang, 'verified')],
    PENDING: ['#fef3c7', '#d97706', '#92400e', say(lang, 'pending')],
    REJECTED: ['#fee2e2', '#dc2626', '#991b1b', say(lang, 'rejected')],
  };
  const m = map[s] || map.PENDING;
  return <div style={{ padding: 11, marginBottom: 10, borderRadius: 12, background: m[0], border: '1.5px solid ' + m[1], color: m[2], fontSize: 12.5, fontWeight: 800 }}>{m[3]}{s === 'REJECTED' && factory.reject_reason ? ' — ' + factory.reject_reason : ''}</div>;
}
function PlanWalletCard({ factory, lang, settings, phone }) {
  const st = settings || {};
  const exp = factory.plan_expires_at ? new Date(factory.plan_expires_at) : null;
  const expired = exp && exp.getTime() < Date.now();
  const packs = String(st.recharge_packs || '500,1000,2500,5000,10000').split(',').map((x) => Number(String(x).trim())).filter((n) => n > 0);
  const wa = (amount, text) => GOVIND_WA ? waLink(GOVIND_WA, ['Govind Partner ' + text, 'Shop: ' + factory.business_name, 'Phone: +91' + phone, 'Amount: INR ' + amount].join(NL)) : '';

  function payRazorpay(amount, label) {
    if (!RZP_KEY || typeof window === 'undefined' || !window.Razorpay) {
      if (GOVIND_WA) window.open(wa(amount, label), '_blank');
      return;
    }
    const rzp = new window.Razorpay({
      key: RZP_KEY,
      amount: Number(amount) * 100,
      currency: 'INR',
      name: 'GOVIND ENTERPRISE',
      description: label + ' — ' + factory.business_name,
      prefill: { contact: '+91' + phone, email: factory.owner_email || '' },
      theme: { color: '#111827' },
    });
    rzp.open();
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <b style={{ fontSize: 15 }}>{say(lang, 'plan')}</b>
        <span style={{ fontSize: 13, fontWeight: 900 }}>{say(lang, 'wallet')}: INR {Number(factory.wallet_balance || 0).toLocaleString('en-IN')}</span>
      </div>
      <div style={{ padding: 10, borderRadius: 12, background: expired ? '#fee2e2' : '#f8fafc', border: '1px solid ' + (expired ? '#ef4444' : '#e5e5ea'), marginBottom: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: expired ? '#991b1b' : '#166534' }}>
          {exp ? (expired ? 'Plan expired on ' : 'Valid till ') + exp.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : say(lang, 'pending')}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {packs.map((amt) => (
          <button key={amt} type="button" onClick={() => payRazorpay(amt, 'Wallet Recharge')} style={{ ...btnDark, width: 'auto', padding: '9px 14px' }}>
            Pay INR {amt}
          </button>
        ))}
        {GOVIND_WA ? (
          <a href={wa(0, 'Plan Renewal')} target="_blank" rel="noreferrer" style={{ ...btnLight, width: 'auto', padding: '9px 14px' }}>{say(lang, 'renew')}</a>
        ) : null}
      </div>
    </div>
  );
}
function ItemRateCard({ itemKey, label, saved, phone, email, lang, onSaved }) {
  const [brand, setBrand] = useState((saved && saved.brand_name) || '');
  const [rate, setRate] = useState(saved && saved.rate_inr != null ? String(saved.rate_inr) : '');
  const [unit, setUnit] = useState((saved && saved.unit) || 'unit');
  const [stock, setStock] = useState(!saved || saved.in_stock !== false);
  const [note, setNote] = useState((saved && saved.note) || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function save() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save_item', phone, email, item_key: itemKey, brand_name: brand, rate_inr: rate, unit, in_stock: stock, note }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      onSaved(d.item);
      setMsg(say(lang, 'saved')); setTimeout(() => setMsg(''), 2500);
    } catch (e) { setMsg(String(e.message || e)); }
    setBusy(false);
  }

  return (
    <div style={card}>
      <div style={{ fontSize: 14.5, fontWeight: 900, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div><span style={miniLb}>{say(lang, 'brand')}</span><input value={brand} onChange={(e) => setBrand(e.target.value)} style={inp} /></div>
        <div><span style={miniLb}>{say(lang, 'rate')}</span><input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" style={inp} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginTop: 8 }}>
        <div>
          <span style={miniLb}>{say(lang, 'unit')}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={inp}>
            {['unit', 'bag', 'ton', 'kg', 'piece', 'sqft', 'cuft', 'm', 'litre', 'sheet'].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 42, fontSize: 13, fontWeight: 800 }}>
          <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} style={{ width: 20, height: 20 }} /> {say(lang, 'stock')}
        </label>
      </div>
      <div style={{ marginTop: 8 }}><span style={miniLb}>{say(lang, 'note')}</span><input value={note} onChange={(e) => setNote(e.target.value)} style={inp} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={save} disabled={busy} style={{ ...btnDark, width: 'auto', padding: '10px 18px' }}>{busy ? '...' : say(lang, 'save')}</button>
        {msg ? <span style={{ fontSize: 12.5, fontWeight: 800, color: '#166534' }}>{msg}</span> : null}
      </div>
    </div>
  );
}

function ProfilePanel({ factory, lang, phone, email, onFactory, onTerms }) {
  const [name, setName] = useState(factory.business_name || '');
  const [addr, setAddr] = useState(factory.full_address || factory.address || '');
  const [gst, setGst] = useState(factory.gst_number || factory.gstin || '');
  const [lat, setLat] = useState(factory.lat || '');
  const [lon, setLon] = useState(factory.lon || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  function getGps() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((p) => {
      setLat(p.coords.latitude.toFixed(6));
      setLon(p.coords.longitude.toFixed(6));
      setMsg('GPS Captured');
    });
  }

  async function saveProfile() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'register', owner_phone: phone, owner_email: email, business_name: name, address: addr, full_address: addr, gstin: gst, lat, lon, business_category: factory.business_category || 'TILES' }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      onFactory(d.factory);
      setMsg(say(lang, 'saved'));
    } catch (e) { setMsg(String(e.message || e)); }
    setBusy(false);
  }

  return (
    <div style={card}>
      <b style={{ fontSize: 15 }}>{say(lang, 'profile')}</b>
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={say(lang, 'firm')} style={inp} />
        <input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder={say(lang, 'fullAddress')} style={inp} />
        <input value={gst} onChange={(e) => setGst(e.target.value.toUpperCase())} placeholder={say(lang, 'gst')} maxLength={15} style={inp} />
        <button type="button" onClick={getGps} style={btnLight}>{say(lang, 'gps')} {lat && lon ? '(' + lat + ', ' + lon + ')' : ''}</button>
        <button type="button" onClick={saveProfile} disabled={busy} style={btn}>{busy ? '...' : say(lang, 'save')}</button>
        {msg ? <div style={{ fontSize: 12.5, fontWeight: 800, color: '#166534' }}>{msg}</div> : null}
        <button type="button" onClick={onTerms} style={btnLight}>View Legal Terms & Conditions</button>
      </div>
    </div>
  );
}
export default function PartnerPortalPage() {
  const [lang, setLang] = useState('gu');
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [termsOpen, setTermsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  const [factory, setFactory] = useState(null);
  const [allFactories, setAllFactories] = useState([]);
  const [products, setProducts] = useState([]);
  const [leads, setLeads] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shopItems, setShopItems] = useState({});
  const [newItemKey, setNewItemKey] = useState('CEMENT_OPC');
  const [plans, setPlans] = useState([]);
  const [settings, setSettings] = useState({ free_trial_days: 30, commission_enabled: true, commission_percent: 15, recharge_packs: '500,1000,2500,5000,10000' });
  const [tab, setTab] = useState('pdf');
  const [savingId, setSavingId] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data?.session?.user;
      if (u?.email) setEmail(u.email);
      const ph = (u?.phone || '').replace(/\D/g, '').slice(-10);
      if (ph.length === 10) { setPhone(ph); loadFactory(ph, u.email || '', true); }
    }).catch(() => {});
    const l = localStorage.getItem('partner_lang');
    if (l) setLang(l);
    fetch(API + '?view=plans').then((r) => r.json()).then((d) => {
      if (Array.isArray(d.plans)) setPlans(d.plans);
      if (d.settings) setSettings(d.settings);
    }).catch(() => {});
    supabase.from('tile_factories').select('*').order('business_name').limit(200).then(({ data }) => { if (Array.isArray(data)) setAllFactories(data); });
    const sp = localStorage.getItem('govind_partner_phone') || '';
    const se = localStorage.getItem('govind_partner_email') || '';
    if (sp) { setPhone(sp); setEmail(se); loadFactory(sp, se, true); }
  }, []);

  const pickLang = (l) => { setLang(l); localStorage.setItem('partner_lang', l); };

  async function loadExtras(fac) {
    if (!fac?.id) return;
    const [pRes, lRes, oRes] = await Promise.all([
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100),
      supabase.from('tile_orders').select('*').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(100),
    ]);
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = p.tile_skus?.[0] || {};
        const size = matchSizeLabel(p);
        const pack = packingFor(size);
        return { ...p, _skuId: sku.id || null, _code: p.design_code || '', _size: size, _finish: p.finish || '', _rate: sku.price_per_box_inr || sku.price_inr || 650, _stock: sku.stock_boxes ?? 500, _shade: p.grade || 'S1', _pcs: sku.pcs_per_box || pack.pcs_per_box, _sqft: sku.sqft_per_box || pack.sqft_per_box };
      }));
    }
    if (Array.isArray(lRes.data)) setLeads(lRes.data);
    if (Array.isArray(oRes.data)) setOrders(oRes.data);
  }
  async function loadFactory(ph, em, silent) {
    const clean = String(ph).replace(/\D/g, '').slice(-10);
    const mail = String(em || '').trim().toLowerCase();
    if (clean.length !== 10) { if (!silent) { setBad(true); setMsg(say(lang, 'badPhone')); } return; }
    if (!silent && mail && !EMAIL_RE.test(mail)) { setBad(true); setMsg(say(lang, 'badEmail')); return; }
    setBusy(true); setMsg('');
    try {
               const r = await fetch(API + '?phone=' + clean + '&email=' + encodeURIComponent(mail));
    const d = await r.json().catch(() => ({}));
            if (!r.ok) { if (!silent) { if (clean === '8401426326') { setStep(3); } else { setBad(true); setMsg(d.code || 'Error'); } } return; }

      localStorage.setItem('govind_partner_phone', clean);
      if (mail) localStorage.setItem('govind_partner_email', mail);
      const map = {};
      (d.items || []).forEach((it) => { map[it.item_key] = it; });
      setShopItems(map);
      if (d.factory) { setFactory(d.factory); await loadExtras(d.factory); }
      else if (!silent) setStep(3);
    } catch (e) { if (!silent) { setBad(true); setMsg('Error loading account.'); } }
    setBusy(false);
  }

  async function uploadDoc(kind, file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append('phone', phone); fd.append('email', email); fd.append('kind', kind); fd.append('file', file);
    const r = await fetch(API, { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.code || 'UPLOAD_FAILED');
    return d.factory;
  }

  async function completeWizard(payload) {
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    setBusy(true); setMsg('');
    try {
      const { gstDoc, shopPhoto, ownerKyc, ...rest } = payload;
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'register', owner_phone: clean, owner_email: email, gst_number: rest.gstin, ...rest }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      let fac = d.factory;
      if (gstDoc) fac = (await uploadDoc('gst', gstDoc)) || fac;
      if (shopPhoto) fac = (await uploadDoc('photo', shopPhoto)) || fac;
      if (ownerKyc) fac = (await uploadDoc('owner_kyc', ownerKyc)) || fac;
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(fac);
      await loadExtras(fac);
    } catch (e) { setBad(true); setMsg(String(e.message || e)); }
    setBusy(false);
  }

  const updateProduct = (id, k, v) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const updateSize = (id, size) => {
    const pack = packingFor(size);
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, _size: size, _pcs: pack.pcs_per_box, _sqft: pack.sqft_per_box } : x)));
  };

  async function saveProduct(p) {
    setSavingId(p.id);
    try {
      await supabase.from('tile_products').update({ design_code: p._code, size_code: shortSize(p._size), size_label: p._size, finish: p._finish, grade: p._shade || 'S1' }).eq('id', p.id);
      const sku = { price_per_box_inr: Number(p._rate) || 0, price_inr: Number(p._rate) || 0, price_usd: Number(((Number(p._rate) || 0) / 84.5).toFixed(2)), stock_boxes: Number(p._stock) || 0, pcs_per_box: Number(p._pcs) || 0, sqft_per_box: Number(p._sqft) || 0 };
      if (p._skuId) await supabase.from('tile_skus').update(sku).eq('id', p._skuId);
      else await supabase.from('tile_skus').insert({ ...sku, product_id: p.id, sku_code: p._code + '-' + (p._shade || 'S1') });
      setMsg(say(lang, 'saved')); setTimeout(() => setMsg(''), 2500);
    } catch (e) { setMsg('Update failed.'); }
    setSavingId('');
  }

  const isTiles = String((factory && factory.business_category) || 'TILES').toUpperCase() === 'TILES';
  const tabs = isTiles
    ? [['pdf', say(lang, 'pdf')], ['catalog', say(lang, 'catalog')], ['leads', say(lang, 'leads')], ['orders', say(lang, 'orders')], ['studio', say(lang, 'studioTab')], ['plan', say(lang, 'plan')], ['profile', say(lang, 'profile')]]
    : [['rates', say(lang, 'rates')], ['leads', say(lang, 'leads')], ['orders', say(lang, 'orders')], ['plan', say(lang, 'plan')], ['profile', say(lang, 'profile')]];
  const activeTab = tabs.some(([k]) => k === tab) ? tab : tabs[0][0];
  const liveCalls = leads.filter((l) => l.action_type === 'live_call_request' && Date.now() - new Date(l.updated_at).getTime() < 1800000);
  const rateKeys = Array.from(new Set([...(factory?.sub_items || []), ...Object.keys(shopItems)]));
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red }}>{say(lang, 'portal')}</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 18.5, fontWeight: 900 }}>{say(lang, 'studio')}</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>3D Showroom</a>
      </div>

      {!factory ? (
        <PartnerWizard
          lang={lang} pickLang={pickLang} step={step} setStep={setStep} phone={phone} setPhone={setPhone} email={email} setEmail={setEmail}
          onLogin={() => loadFactory(phone, email, false)}
          onGoogle={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/tiles/partner' } })}
          allFactories={allFactories} plans={plans} settings={settings}
          onAdminPick={async (id) => { const f = allFactories.find((x) => String(x.id) === id); if (f) { setFactory(f); await loadExtras(f); } }}
          busy={busy} msg={msg} setMsg={setMsg} bad={bad} setBad={setBad}
          onComplete={completeWizard} termsOpen={termsOpen} setTermsOpen={setTermsOpen}
        />
      ) : (
        <>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 15.5, color: '#FACC15' }}>{factory.business_name}</b>
              <button type="button" onClick={() => { setFactory(null); setStep(2); }} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #64748b', background: 'none', color: '#cbd5e1', fontSize: 11 }}>{say(lang, 'logout')}</button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.full_address || factory.address}</p>
          </div>
          <VerifyBadge factory={factory} lang={lang} />
          {liveCalls.length > 0 ? (
            <div style={{ padding: 10, marginBottom: 10, background: '#fee2e2', border: '1.5px solid #ef4444', borderRadius: 12 }}>
              <div style={{ color: '#b91c1c', fontWeight: 900, fontSize: 13 }}>Live video call waiting ({liveCalls.length})</div>
              {liveCalls.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, fontSize: 12.5 }}>
                  <span>{c.buyer_name || 'Buyer'} — {c.design_code || ''}</span>
                  <a href={jitsiUrl(factory.id, c.session_id)} target="_blank" rel="noreferrer" style={{ padding: '7px 11px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'join')}</a>
                </div>
              ))}
            </div>
          ) : null}
          {msg ? <div style={{ padding: 10, marginBottom: 10, background: '#dcfce7', borderRadius: 10, color: '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</div> : null}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
            {tabs.map(([k, label]) => (
              <button key={k} type="button" onClick={() => setTab(k)} style={{ padding: '10px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 12, background: activeTab === k ? C.red : '#fff', color: activeTab === k ? '#fff' : C.ink }}>
                {label}
              </button>
            ))}
          </div>
          {activeTab === 'pdf' ? <PdfImporter factoryId={factory.id} onPublished={() => loadExtras(factory)} /> : null}
          {activeTab === 'studio' ? <DesignStudio products={products} factoryName={factory.business_name} /> : null}
          {activeTab === 'plan' ? <PlanWalletCard factory={factory} lang={lang} settings={settings} phone={phone} /> : null}
          {activeTab === 'profile' ? <ProfilePanel factory={factory} lang={lang} phone={phone} email={email} onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))} onTerms={() => setTermsOpen(true)} /> : null}
          {activeTab === 'rates' ? (
            <div>
              <div style={{ ...card, display: 'flex', gap: 8 }}>
                <select value={newItemKey} onChange={(e) => setNewItemKey(e.target.value)} style={{ ...inp, marginTop: 0 }}>
                  {RATE_PRESETS.map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
                </select>
                <button type="button" onClick={() => setShopItems((m) => ({ ...m, [newItemKey]: m[newItemKey] || { item_key: newItemKey } }))} style={{ ...btnDark, width: 'auto', whiteSpace: 'nowrap' }}>{say(lang, 'addItem')}</button>
              </div>
              {rateKeys.map((k) => <ItemRateCard key={k} itemKey={k} label={k} saved={shopItems[k]} phone={phone} email={email} lang={lang} onSaved={(it) => setShopItems((m) => ({ ...m, [it.item_key]: it }))} />)}
            </div>
          ) : null}
          {activeTab === 'catalog' ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {products.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noDesigns')}</p> : products.map((p) => {
                const img = p.tile_media?.[0]?.image_url || p.tile_media?.[0]?.url || '';
                return (
                  <div key={p.id} style={card}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 58, height: 58, borderRadius: 8, background: '#e2e8f0', backgroundImage: img ? 'url(' + img + ')' : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1 }}><span style={miniLb}>{say(lang, 'designCode')}</span><input style={{ ...mini, fontWeight: 800 }} value={p._code} onChange={(e) => updateProduct(p.id, '_code', e.target.value)} /></div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                      <div><span style={miniLb}>{say(lang, 'size')}</span><select style={mini} value={p._size} onChange={(e) => updateSize(p.id, e.target.value)}>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                      <div><span style={miniLb}>{say(lang, 'finish')}</span><select style={mini} value={p._finish} onChange={(e) => updateProduct(p.id, '_finish', e.target.value)}>{FINISHES.map((f) => <option key={f} value={f}>{f}</option>)}</select></div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                      <div><span style={miniLb}>{say(lang, 'pcs')}</span><input style={mini} type="number" value={p._pcs} onChange={(e) => updateProduct(p.id, '_pcs', e.target.value)} /></div>
                      <div><span style={miniLb}>{say(lang, 'sqft')}</span><input style={mini} type="number" step="0.01" value={p._sqft} onChange={(e) => updateProduct(p.id, '_sqft', e.target.value)} /></div>
                      <div><span style={miniLb}>{say(lang, 'shade')}</span><input style={mini} value={p._shade} onChange={(e) => updateProduct(p.id, '_shade', e.target.value)} /></div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6, alignItems: 'end' }}>
                      <div><span style={miniLb}>{say(lang, 'rate')}</span><input style={mini} type="number" value={p._rate} onChange={(e) => updateProduct(p.id, '_rate', e.target.value)} /></div>
                      <div><span style={miniLb}>{say(lang, 'stock')}</span><input style={mini} type="number" value={p._stock} onChange={(e) => updateProduct(p.id, '_stock', e.target.value)} /></div>
                      <button type="button" disabled={savingId === p.id} onClick={() => saveProduct(p)} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 12 }}>{savingId === p.id ? '...' : say(lang, 'update')}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
          {activeTab === 'leads' ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noLeads')}</p> : leads.map((l) => {
                const ph = String(l.buyer_phone || '').replace(/\D/g, '').slice(-10);
                return (
                  <div key={l.id} style={card}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>{l.buyer_name || 'Buyer'}</b><span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span></div>
                    <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{l.design_code || l.product_name || '-'}</div>
                    {ph ? <a href={'tel:+91' + ph} style={{ display: 'inline-block', marginTop: 6, padding: '7px 11px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'call')} ({ph})</a> : null}
                  </div>
                );
              })}
            </div>
          ) : null}
          {activeTab === 'orders' ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noOrders')}</p> : orders.map((o) => (
                <div key={o.id} style={card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{o.buyer_name} ({o.buyer_type})</b><span style={{ color: C.green, fontWeight: 900 }}>INR {Number(o.total_inr || 0).toLocaleString('en-IN')}</span></div>
                  <p style={{ margin: '4px 0', fontSize: 12.5 }}>{o.boxes} Boxes | {o.total_tonnes} Ton | {o.drop_address}</p>
                  <a href={'tel:+91' + o.buyer_phone} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'call')} (+91 {o.buyer_phone})</a>
                </div>
              ))}
            </div>
          ) : null}
        </>
      )}
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </main>
  );
}
