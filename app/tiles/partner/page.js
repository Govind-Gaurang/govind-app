// app/tiles/partner/page.js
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

function fmtINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

function loadRazorpay() {
  if (typeof window === 'undefined') return Promise.reject(new Error('NO_WINDOW'));
  if (window.Razorpay) return Promise.resolve(true);

  const existing = document.querySelector('script[data-govind-razorpay]');
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => reject(new Error('RAZORPAY_LOAD_FAILED')), { once: true });
    });
  }

  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.dataset.govindRazorpay = '1';
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error('RAZORPAY_LOAD_FAILED'));
    document.body.appendChild(s);
  });
}

function resolvePlan(factory, plans) {
  const tier = String(factory?.plan_tier || '').trim();
  const list = Array.isArray(plans) ? plans : [];
  const t = tier.toLowerCase();

  const match = list.find((p) => {
    const values = [p.id, p.code, p.slug, p.tier, p.plan_tier, p.name, p.title]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return t && values.includes(t);
  });

  const name =
    match?.name ||
    match?.title ||
    (tier ? tier.replace(/_/g, ' ').replace(/\bw/g, (c) => c.toUpperCase()) : 'No Plan Selected');

  let amount = Number(
    match?.price_inr ??
    match?.amount_inr ??
    match?.monthly_inr ??
    match?.yearly_inr ??
    match?.price ??
    match?.amount ??
    0
  );

  let period = String(
    match?.period ||
    match?.billing ||
    match?.cycle ||
    match?.interval ||
    ''
  ).toLowerCase();

  if (!amount) {
    if (/9999/.test(t)) amount = 9999;
    else if (/5999/.test(t)) amount = 5999;
    else if (/100000|100,000|year|annual/.test(t)) amount = 100000;
    else if (/civil|colour|color|furniture/.test(t)) amount = 0;
  }

  if (!period) period = amount >= 100000 ? 'year' : 'month';
  const isYear = period.includes('year') || period.includes('annual');
  const days = isYear ? 365 : 30;

  return { tier, name, amount, period, days, isYear, raw: match || null };
}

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

function PlanWalletCard({ factory, lang, settings, phone, plans, onFactory }) {
  const st = settings || {};
  const plan = resolvePlan(factory, plans);
  const exp = factory.plan_expires_at ? new Date(factory.plan_expires_at) : null;
  const expired = exp && exp.getTime() < Date.now();
  const trialDays = Number(st.free_trial_days || 30);
  const created = factory.created_at ? new Date(factory.created_at) : null;
  const trialEnd = created ? new Date(created.getTime() + trialDays * 24 * 60 * 60 * 1000) : null;
  const trialActive = !exp && trialEnd && trialEnd.getTime() > Date.now();
  const subItems = Array.isArray(factory.sub_items) ? factory.sub_items : [];

  const [payMsg, setPayMsg] = useState('');
  const [paying, setPaying] = useState('');

  const packs = String(st.recharge_packs || '500,1000,2500,5000,10000')
    .split(',')
    .map((x) => Number(String(x).trim()))
    .filter((n) => n > 0);

  const wa = (amount, text) =>
    GOVIND_WA
      ? waLink(
          GOVIND_WA,
          [
            'Govind Partner ' + text,
            'Shop: ' + factory.business_name,
            'Phone: +91' + phone,
            'Plan: ' + plan.name,
            'Amount: INR ' + amount,
          ].join(NL)
        )
      : '';

  useEffect(() => {
    loadRazorpay().catch(() => {});
  }, []);

  async function savePayment({ amount, purpose, days, paymentResponse }) {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'record_payment',
        phone,
        email: factory.owner_email || '',
        amount,
        purpose,
        days,
        period: plan.isYear ? 'year' : 'month',
        plan_tier: plan.tier || factory.plan_tier || '',
        razorpay_payment_id: paymentResponse?.razorpay_payment_id || '',
        razorpay_order_id: paymentResponse?.razorpay_order_id || '',
        razorpay_signature: paymentResponse?.razorpay_signature || '',
      }),
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.code || 'PAYMENT_SAVE_FAILED');

    if (d.factory && onFactory) onFactory(d.factory);
    return d;
  }

  async function payRazorpay(amount, label, purpose, days) {
    if (!RZP_KEY) {
      if (GOVIND_WA) window.open(wa(amount, label), '_blank');
      else setPayMsg('Razorpay key is not configured.');
      return;
    }

    setPayMsg('');
    setPaying(label);

    try {
      await loadRazorpay();

      if (!window.Razorpay) throw new Error('Razorpay checkout could not load.');

      const rzp = new window.Razorpay({
        key: RZP_KEY,
        amount: Math.round(Number(amount) * 100),
        currency: 'INR',
        name: 'GOVIND ENTERPRISE',
        description: label + ' — ' + factory.business_name,
        prefill: {
          contact: '+91' + phone,
          email: factory.owner_email || '',
        },
        notes: {
          factory_id: String(factory.id || ''),
          purpose,
          plan_tier: plan.tier || '',
        },
        theme: { color: '#111827' },
        handler: async (response) => {
          try {
            setPayMsg('Payment received. Verifying and updating account...');
            await savePayment({ amount, purpose, days, paymentResponse: response });
            setPayMsg(
              purpose === 'wallet'
                ? `Wallet credited with ${fmtINR(amount)}.`
                : `Plan activated/extended by ${days} days.`
            );
          } catch (e) {
            setPayMsg('Payment succeeded but account update failed: ' + (e?.message || e));
          } finally {
            setPaying('');
          }
        },
        modal: {
          ondismiss: () => setPaying(''),
        },
      });

      rzp.open();
    } catch (e) {
      setPaying('');
      setPayMsg(String(e?.message || e));
      if (GOVIND_WA) {
        // Keep WhatsApp as a manual fallback without blocking Razorpay.
      }
    }
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <b style={{ fontSize: 15 }}>{say(lang, 'plan')}</b>
        <span style={{ fontSize: 13, fontWeight: 900 }}>
          {say(lang, 'wallet')}: {fmtINR(factory.wallet_balance)}
        </span>
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: '#F8FAFC', border: '1.5px solid #E5E7EB', marginBottom: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 900, color: '#6B7280', letterSpacing: 0.4 }}>ACTIVE PLAN</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
          <div style={{ fontSize: 16, fontWeight: 900, color: '#111827' }}>{plan.name}</div>
          <div style={{ fontSize: 15, fontWeight: 900, color: '#B91C1C', whiteSpace: 'nowrap' }}>
            {plan.amount > 0 ? fmtINR(plan.amount) : 'Custom'}
            {plan.amount > 0 ? (plan.isYear ? '/yr' : '/mo') : ''}
          </div>
        </div>

        {subItems.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {subItems.map((it) => (
              <span key={String(it)} style={{ padding: '4px 9px', borderRadius: 999, background: '#FEF3C7', border: '1px solid #F59E0B', fontSize: 11, fontWeight: 800, color: '#92400E' }}>
                {String(it).replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}

        <div style={{ marginTop: 9, fontSize: 12.5, fontWeight: 800, color: expired ? '#991B1B' : '#166534' }}>
          {exp
            ? (expired ? 'Plan expired on ' : 'Valid till ') +
              exp.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
            : trialActive
              ? `Free trial till ${trialEnd.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
              : 'Plan not activated yet'}
        </div>
      </div>

      {plan.amount > 0 ? (
        <button
          type="button"
          disabled={!!paying}
          onClick={() => payRazorpay(plan.amount, 'Plan Fee', 'plan', plan.days)}
          style={{ ...btn, width: '100%', marginBottom: 10, background: '#111827', color: '#FACC15' }}
        >
          {paying === 'Plan Fee' ? 'Opening Razorpay...' : `Pay Plan Fee via Razorpay — ${fmtINR(plan.amount)}`}
        </button>
      ) : (
        <div style={{ padding: 10, borderRadius: 10, background: '#FEF9C3', border: '1px solid #FDE047', fontSize: 12, fontWeight: 800, color: '#854D0E', marginBottom: 10 }}>
          Custom Civil / Colour / Furniture plan. Pay via WhatsApp or admin-set amount.
        </div>
      )}

      <div style={{ fontSize: 12, fontWeight: 900, color: '#374151', marginBottom: 6 }}>Wallet Recharge</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {packs.map((amt) => (
          <button
            key={amt}
            type="button"
            disabled={!!paying}
            onClick={() => payRazorpay(amt, 'Wallet Recharge', 'wallet', 0)}
            style={{ ...btnDark, width: 'auto', padding: '9px 14px' }}
          >
            {paying === 'Wallet Recharge' ? '...' : `Pay ${fmtINR(amt)}`}
          </button>
        ))}

        {GOVIND_WA ? (
          <a href={wa(plan.amount || 0, 'Plan Renewal')} target="_blank" rel="noreferrer" style={{ ...btnLight, width: 'auto', padding: '9px 14px' }}>
            {say(lang, 'renew')}
          </a>
        ) : null}
      </div>

      {payMsg ? (
        <div style={{ marginTop: 9, padding: 9, borderRadius: 9, background: '#F0FDF4', border: '1px solid #86EFAC', color: '#166534', fontSize: 12, fontWeight: 800 }}>
          {payMsg}
        </div>
      ) : null}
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
      const ph = (u?.phone || '').replace(/D/g, '').slice(-10);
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
    const clean = String(ph).replace(/D/g, '').slice(-10);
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
    const clean = String(phone).replace(/D/g, '').slice(-10);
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
          {activeTab === 'plan' ? (
            <PlanWalletCard
              factory={factory}
              lang={lang}
              settings={settings}
              phone={phone}
              plans={plans}
              onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))}
            />
          ) : null}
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
                const ph = String(l.buyer_phone || '').replace(/D/g, '').slice(-10);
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
