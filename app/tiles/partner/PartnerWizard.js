'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { INDIA_STATES } from '../../../lib/captain/india';
import { LANGS, CATS, SUBS_MAP, HUBS, KIND_IDS, KIND_LABEL, TERMS, say, gstValid } from './partnerDict';

const Y = '#FFC400';
const INK = '#111827';
const TEST_OWNER = '8401426326';
const SEGS = ['BOTH', 'TILES', 'SANITARYWARE'];

export const card = { background: '#fff', borderRadius: 16, padding: 14, border: '1.5px solid #E5E7EB', marginBottom: 10 };
export const inp = { width: '100%', padding: 13, minHeight: 46, borderRadius: 12, border: '1.5px solid #D1D5DB', fontSize: 15, boxSizing: 'border-box', marginTop: 4, background: '#fff', color: INK };
export const btn = { width: '100%', padding: 14, minHeight: 48, borderRadius: 14, border: 0, background: Y, color: INK, fontWeight: 900, fontSize: 15.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box', textDecoration: 'none' };
export const btnDark = { ...btn, background: INK, color: Y };
export const btnLight = { ...btn, background: '#fff', color: INK, border: '1.5px solid #D1D5DB' };
export const miniLb = { fontSize: 11, color: '#6B7280', display: 'block', fontWeight: 700 };

function GoogleGIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function TermsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560, maxHeight: '88vh', overflow: 'auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <b style={{ fontSize: 16 }}>Govind Partner Agreement & Terms (PDF)</b>
          <button type="button" onClick={onClose} style={{ border: 0, background: '#F1F5F9', borderRadius: 8, padding: '6px 10px', fontWeight: 800, cursor: 'pointer' }}>Close</button>
        </div>
        {TERMS.map((t) => <p key={t} style={{ fontSize: 12.5, lineHeight: 1.55, color: '#334155' }}>{t}</p>)}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" onClick={() => window.print()} style={btnDark}>Print / Save PDF</button>
          <button type="button" onClick={onClose} style={btn}>I Accept</button>
        </div>
      </div>
    </div>
  );
}
function CityStep({ lang, stateName, setStateName, city, setCity, address, setAddress }) {
  const [query, setQuery] = useState('');
  const states = Object.keys(INDIA_STATES);
  const cities = (INDIA_STATES[stateName] || []).filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
      <div>
        <span style={miniLb}>{say(lang, 'state')}</span>
        <select value={stateName} onChange={(e) => { setStateName(e.target.value); setQuery(''); }} style={inp}>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <span style={miniLb}>{say(lang, 'city')}</span>
        <input value={query} onChange={(e) => { setQuery(e.target.value); setCity(e.target.value); }} placeholder="Search city..." style={inp} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, maxHeight: 140, overflowY: 'auto' }}>
          {cities.map((c) => (
            <button key={c} type="button" onClick={() => { setCity(c); setQuery(''); }} style={{ padding: '8px 14px', borderRadius: 99, border: '1.5px solid ' + (city === c ? INK : '#CBD5E1'), background: city === c ? Y : '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>{c}</button>
          ))}
        </div>
      </div>
      <div>
        <span style={miniLb}>{say(lang, 'address')}</span>
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Plot / road / shop address" style={inp} />
      </div>
    </div>
  );
}

function UploadBox({ lang, label, file, onFile, preview, busy }) {
  const handle = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onFile(f);
  };
  return (
    <div style={{ border: '1.5px dashed ' + (file ? '#16A34A' : '#9CA3AF'), borderRadius: 12, padding: 10, background: file ? '#F0FDF4' : '#fff', textAlign: 'center' }}>
      {preview ? <img src={preview} alt={label} style={{ width: '100%', maxHeight: 96, objectFit: 'cover', borderRadius: 8, marginBottom: 6 }} /> : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={file ? '#16A34A' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 4 }}>
          {file ? <path d="M20 6L9 17l-5-5" /> : <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>}
        </svg>
      )}
      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: file ? '#15803D' : '#6B7280', marginBottom: 6 }}>{busy ? 'Uploading...' : file ? say(lang, 'done') : say(lang, 'photo')}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: INK, color: Y, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
          Camera
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: '#E2E8F0', color: INK, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
          Gallery
          <input type="file" accept="image/*" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
      </div>
    </div>
  );
}
function planText(r, lang) {
  if (!r) return '';
  return (lang === 'gu' ? r.label_gu : lang === 'hi' ? r.label_hi : r.label_en) || r.label_en || r.item_key;
}

export default function PartnerWizard({
  lang, pickLang, step, setStep, phone, setPhone, email, setEmail,
  onLogin, onGoogle, allFactories, onAdminPick, plans, settings, busy, msg, setMsg, bad, setBad,
  onComplete, termsOpen, setTermsOpen,
}) {
  const [authMode, setAuthMode] = useState('phone');
  const [otpStage, setOtpStage] = useState('input');
  const [otp, setOtp] = useState('');
  const [waOpt, setWaOpt] = useState(true);
  const [cool, setCool] = useState(0);

  const [category, setCategory] = useState('TILES');
  const [segment, setSegment] = useState('BOTH');
  const [tier, setTier] = useState('TILES_3D_STUDIO');
  const [subs, setSubs] = useState([]);
  const [subCategory, setSubCategory] = useState('');
  const [hubRoad, setHubRoad] = useState('NH_8A');
  const [bizKind, setBizKind] = useState('FACTORY');
  const [stateName, setStateName] = useState('Gujarat');
  const [city, setCity] = useState('');
  const [bizName, setBizName] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [gstDoc, setGstDoc] = useState(null);
  const [shopPhoto, setShopPhoto] = useState(null);
  const [ownerName, setOwnerName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [ownerKyc, setOwnerKyc] = useState(null);
  const [terms, setTerms] = useState(false);

  useEffect(() => {
    if (cool <= 0) return;
    const id = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cool]);

  const cleanPh = String(phone).replace(/\D/g, '').slice(-10);
  const phoneOk = /^[6-9][0-9]{9}$/.test(cleanPh);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const isOwnerTest = cleanPh === TEST_OWNER;

  async function sendOtp() {
    setBad(false); setMsg('');
    const res = authMode === 'email'
      ? await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase() })
      : await supabase.auth.signInWithOtp({ phone: '+91' + cleanPh });
    if (res.error) { setBad(true); setMsg(res.error.message || 'Could not send OTP.'); return; }
    setOtpStage('otp'); setOtp(''); setCool(30);
  }

  async function verifyOtp() {
    if (otp.length < 6) return;
    setBad(false); setMsg('');
    const res = authMode === 'email'
      ? await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: otp, type: 'email' })
      : await supabase.auth.verifyOtp({ phone: '+91' + cleanPh, token: otp, type: 'sms' });
    if (res.error) { setBad(true); setMsg(res.error.message || 'Invalid OTP.'); return; }
    onLogin();
  }

  const rows = Array.isArray(plans) ? plans : [];
  const tilesPlans = rows.filter((r) => r.group_cat === 'tiles');
  const groupItems = rows.filter((r) => r.group_cat === category.toLowerCase());
  const days = Number(settings?.free_trial_days) || 30;
  const activePlan = tilesPlans.find((x) => x.item_key === tier);
  const pickedSubs = subs.map((k) => rows.find((x) => x.item_key === k)).filter(Boolean);
  const totalRent = category === 'TILES'
    ? (Number(activePlan?.monthly_rent_inr) || 0)
    : pickedSubs.reduce((s, r) => s + (Number(r.monthly_rent_inr) || 0), 0);

  const subList = SUBS_MAP[category] || [];
  const needsCity = category !== 'TILES' || hubRoad === 'OTHER';
  const gstState = gstin ? (gstValid(gstin) ? 'ok' : 'bad') : '';
  const canStep3 = category === 'TILES' ? Boolean(tier) : (subs.length > 0 || rows.length === 0);
  const canStep4 = category === 'TILES' ? Boolean(bizKind && hubRoad) : Boolean(subCategory && stateName && city && address);
  const steps = [say(lang, 'step1'), say(lang, 'step2'), say(lang, 'step3'), say(lang, 'step4'), say(lang, 'step5')];
  function handleSubmit() {
    if (!terms) { setBad(true); setMsg(say(lang, 'termsRequired')); return; }
    if (!bizName.trim() || !address.trim() || (!gstDoc && !ownerKyc) || !shopPhoto) {
      setBad(true); setMsg(say(lang, 'required')); return;
    }
    onComplete({
      business_name: bizName.trim(), kind: bizKind, cluster: hubRoad,
      address: address.trim(), full_address: address.trim(), gstin,
      category_focus: category === 'TILES' ? segment : category,
      plan_tier: category === 'TILES' ? tier : null,
      sub_items: category === 'TILES' ? [] : subs,
      business_category: category, sub_category: subCategory, hub_road: hubRoad,
      city, state: stateName, owner_name: ownerName, upi_id: upiId, terms_accepted: terms,
      gstDoc, shopPhoto, ownerKyc,
    });
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5, marginBottom: 12 }}>
        {steps.map((label, i) => {
          const n = i + 1;
          const on = step === n;
          const done = step > n;
          return (
            <div key={n} style={{ textAlign: 'center', padding: '7px 3px', borderRadius: 9, background: on ? INK : done ? '#dcfce7' : '#fff', color: on ? Y : done ? '#166534' : '#6B7280', border: '1px solid ' + (on ? INK : done ? '#86efac' : '#E5E7EB'), fontSize: 10.5, fontWeight: 800 }}>
              {n}. {label}
            </div>
          );
        })}
      </div>

      {step === 1 ? (
        <div style={card}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 900 }}>{say(lang, 'chooseLang')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {LANGS.map((l) => (
              <button key={l[0]} type="button" onClick={() => pickLang(l[0])}
                style={{ padding: '15px 10px', borderRadius: 14, border: '2px solid ' + (lang === l[0] ? INK : '#E5E7EB'), background: lang === l[0] ? '#FFF8DB' : '#fff', fontSize: 16.5, fontWeight: 800, textAlign: 'center', cursor: 'pointer', color: INK }}>
                {l[1]} {lang === l[0] ? '✓' : ''}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(2)} style={{ ...btn, marginTop: 14 }}>{say(lang, 'cont')}</button>
        </div>
      ) : null}
      {step === 2 ? (
        <div style={card}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20, fontWeight: 900 }}>{say(lang, 'loginTitle')}</h2>
          {otpStage === 'input' ? (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button type="button" onClick={() => { setAuthMode('email'); setMsg(''); }} style={{ flex: 1, padding: 11, borderRadius: 12, border: '1.5px solid ' + (authMode === 'email' ? INK : '#CBD5E1'), background: authMode === 'email' ? Y : '#fff', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>Email OTP (Free)</button>
                <button type="button" onClick={() => { setAuthMode('phone'); setMsg(''); }} style={{ flex: 1, padding: 11, borderRadius: 12, border: '1.5px solid ' + (authMode === 'phone' ? INK : '#CBD5E1'), background: authMode === 'phone' ? Y : '#fff', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>Mobile +91</button>
              </div>
              {authMode === 'email' ? (
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="partner@gmail.com" style={inp} />
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ ...inp, width: 70, textAlign: 'center', fontWeight: 800 }}>+91</div>
                  <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="9876543210" style={inp} />
                </div>
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '12px 0 6px', fontSize: 13.5, fontWeight: 700 }}>
                <input type="checkbox" checked={waOpt} onChange={(e) => setWaOpt(e.target.checked)} style={{ width: 18, height: 18 }} />
                Send updates on WhatsApp
              </label>
              {msg ? <p style={{ margin: '8px 0 0', color: '#B91C1C', fontSize: 13, fontWeight: 700 }}>{msg}</p> : null}
              <button type="button" onClick={sendOtp} disabled={busy || (authMode === 'email' ? !emailOk : !phoneOk)} style={{ ...btn, marginTop: 12, opacity: (authMode === 'email' ? emailOk : phoneOk) ? 1 : 0.45 }}>OTP મોકલો / Send OTP</button>
              <button type="button" onClick={onGoogle} disabled={busy} style={{ ...btnLight, marginTop: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <GoogleGIcon />
                <span>{say(lang, 'google')} (1-Tap Free)</span>
              </button>
              {authMode === 'phone' && isOwnerTest ? (
                <button type="button" onClick={onLogin} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
                  ⚡ Skip &amp; Continue →
                </button>
              ) : null}
              <button type="button" onClick={() => setStep(1)} style={{ ...btnLight, marginTop: 10 }}>{say(lang, 'back')}</button>
              {allFactories.length > 0 ? (
                <div style={{ marginTop: 12, padding: 10, background: '#f8fafc', borderRadius: 12, border: '1px dashed #94a3b8' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>{say(lang, 'adminPick')}</div>
                  <select style={{ ...inp, marginTop: 0 }} defaultValue="" onChange={(e) => onAdminPick(e.target.value)}>
                    <option value="" disabled>Choose unit...</option>
                    {allFactories.map((f) => <option key={f.id} value={f.id}>{f.business_name}</option>)}
                  </select>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p style={{ color: '#6B7280', fontSize: 14 }}>{authMode === 'email' ? email : '+91 ' + cleanPh}</p>
              <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))} inputMode="numeric" placeholder="••••••" style={{ ...inp, textAlign: 'center', fontSize: 24, letterSpacing: 8, fontWeight: 800 }} />
              {msg ? <p style={{ margin: '8px 0 0', color: '#B91C1C', fontSize: 13, fontWeight: 700 }}>{msg}</p> : null}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <button type="button" onClick={() => setOtpStage('input')} style={{ border: 0, background: 'none', color: '#1D4ED8', fontWeight: 700, cursor: 'pointer' }}>← Change</button>
                <button type="button" onClick={sendOtp} disabled={cool > 0} style={{ border: 0, background: 'none', color: '#1D4ED8', fontWeight: 700, opacity: cool > 0 ? 0.5 : 1 }}>Resend OTP {cool > 0 ? '(' + cool + ')' : ''}</button>
              </div>
              <button type="button" onClick={verifyOtp} disabled={otp.length < 6 || busy} style={{ ...btn, marginTop: 12, opacity: otp.length >= 6 ? 1 : 0.45 }}>Verify &amp; Continue</button>
            </>
          )}
        </div>
      ) : null}
      {step === 3 ? (
        <div style={card}>
          <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 900 }}>{say(lang, 'catTitle')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {CATS.map((c) => (
              <button key={c[0]} type="button" onClick={() => { setCategory(c[0]); setSubCategory(''); }}
                style={{ padding: 13, borderRadius: 14, border: '2px solid ' + (category === c[0] ? INK : '#E5E7EB'), background: category === c[0] ? '#FFF8DB' : '#fff', fontSize: 14, fontWeight: 800, textAlign: 'left', cursor: 'pointer' }}>
                {c[1]}
              </button>
            ))}
          </div>

          {category === 'TILES' ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
                {SEGS.map((s) => (
                  <button key={s} type="button" onClick={() => setSegment(s)}
                    style={{ padding: '9px 6px', borderRadius: 10, border: '1.5px solid ' + (segment === s ? INK : '#E5E7EB'), background: segment === s ? INK : '#fff', color: segment === s ? Y : INK, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
                    {s === 'BOTH' ? 'Tiles + Sanitary' : s === 'TILES' ? 'Tiles Only' : 'Sanitary Only'}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {tilesPlans.map((r) => {
                  const on = tier === r.item_key;
                  const per = r.item_key === 'TILES_3D_YEARLY' ? '/year' : '/month';
                  return (
                    <button key={r.item_key} type="button" onClick={() => setTier(r.item_key)}
                      style={{ textAlign: 'left', padding: 12, borderRadius: 12, border: '2px solid ' + (on ? INK : '#E5E7EB'), background: on ? '#FFF8DB' : '#fff', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 900 }}>{planText(r, lang)}</div>
                        <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700 }}>{days}-day free trial</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 15, fontWeight: 900 }}>INR {Number(r.monthly_rent_inr || 0).toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: 11, color: '#6B7280' }}>{per}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : groupItems.length > 0 ? (
            <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
              {groupItems.map((r) => {
                const on = subs.includes(r.item_key);
                return (
                  <label key={r.item_key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 12, border: '1.5px solid ' + (on ? INK : '#E5E7EB'), background: on ? '#FFF8DB' : '#fff', cursor: 'pointer' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, fontWeight: 800 }}>
                      <input type="checkbox" checked={on} onChange={() => setSubs((a) => a.includes(r.item_key) ? a.filter((x) => x !== r.item_key) : a.concat([r.item_key]))} style={{ width: 18, height: 18 }} />
                      {planText(r, lang)}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 900 }}>INR {Number(r.monthly_rent_inr || 0).toLocaleString('en-IN')}/mo</span>
                  </label>
                );
              })}
            </div>
          ) : null}

          {totalRent > 0 ? (
            <div style={{ marginTop: 10, padding: 11, borderRadius: 12, background: INK, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5 }}>First {days} days FREE! Then</span>
              <b style={{ fontSize: 15, color: Y }}>INR {totalRent.toLocaleString('en-IN')}{tier === 'TILES_3D_YEARLY' && category === 'TILES' ? '/yr' : '/mo'}</b>
            </div>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(2)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" disabled={!canStep3} onClick={() => setStep(4)} style={{ ...btn, opacity: canStep3 ? 1 : 0.45 }}>{say(lang, 'cont')}</button>
          </div>
        </div>
      ) : null}
      {step === 4 ? (
        <div style={card}>
          <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 900 }}>{say(lang, 'step4')}</h2>
          {category === 'TILES' ? (
            <>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'tilesKind')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                {KIND_IDS.map((k) => (
                  <button key={k} type="button" onClick={() => setBizKind(k)}
                    style={{ padding: '10px 6px', borderRadius: 10, border: '1.5px solid ' + (bizKind === k ? INK : '#E5E7EB'), background: bizKind === k ? INK : '#fff', color: bizKind === k ? Y : INK, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
                    {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'hub')}</div>
              <div style={{ display: 'grid', gap: 6 }}>
                {HUBS.map((h) => (
                  <button key={h[0]} type="button" onClick={() => setHubRoad(h[0])}
                    style={{ padding: 11, borderRadius: 12, border: '1.5px solid ' + (hubRoad === h[0] ? INK : '#E5E7EB'), background: hubRoad === h[0] ? '#FFF8DB' : '#fff', fontSize: 13, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
                    {h[1]}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800 }}>{say(lang, 'sub')}</div>
              {subList.map((s) => (
                <button key={s[0]} type="button" onClick={() => setSubCategory(s[0])}
                  style={{ padding: 11, borderRadius: 12, border: '1.5px solid ' + (subCategory === s[0] ? INK : '#E5E7EB'), background: subCategory === s[0] ? '#FFF8DB' : '#fff', fontSize: 13, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
                  {s[1]}
                </button>
              ))}
            </div>
          )}
          {needsCity ? <CityStep lang={lang} stateName={stateName} setStateName={setStateName} city={city} setCity={setCity} address={address} setAddress={setAddress} /> : null}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(3)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" disabled={!canStep4} onClick={() => setStep(5)} style={{ ...btn, opacity: canStep4 ? 1 : 0.45 }}>{say(lang, 'cont')}</button>
          </div>
        </div>
      ) : null}

      {step === 5 ? (
        <div style={card}>
          <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 900 }}>{say(lang, 'kycTitle')}</h2>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 14, padding: 12, marginBottom: 10 }}>
            <b style={{ fontSize: 14 }}>1. {say(lang, 'card1')}</b>
            <input placeholder={say(lang, 'gst')} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} maxLength={15} style={inp} />
            {gstState ? <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: gstState === 'ok' ? '#166534' : '#B91C1C' }}>{say(lang, gstState === 'ok' ? 'gstOk' : 'gstBad')}</div> : null}
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'gstDoc')} file={gstDoc} onFile={setGstDoc} preview={gstDoc ? URL.createObjectURL(gstDoc) : ''} busy={busy} /></div>
          </div>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 14, padding: 12, marginBottom: 10 }}>
            <b style={{ fontSize: 14 }}>2. {say(lang, 'card2')}</b>
            <input placeholder={say(lang, 'firm')} value={bizName} onChange={(e) => setBizName(e.target.value)} style={inp} />
            <input placeholder={say(lang, 'fullAddress')} value={address} onChange={(e) => setAddress(e.target.value)} style={inp} />
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'shopPhoto')} file={shopPhoto} onFile={setShopPhoto} preview={shopPhoto ? URL.createObjectURL(shopPhoto) : ''} busy={busy} /></div>
          </div>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 14, padding: 12, marginBottom: 10 }}>
            <b style={{ fontSize: 14 }}>3. {say(lang, 'card3')}</b>
            <input placeholder={say(lang, 'ownerName')} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} style={inp} />
            <input placeholder={say(lang, 'upi')} value={upiId} onChange={(e) => setUpiId(e.target.value)} style={inp} />
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'ownerKyc')} file={ownerKyc} onFile={setOwnerKyc} preview={ownerKyc ? URL.createObjectURL(ownerKyc) : ''} busy={busy} /></div>
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, fontWeight: 700, marginTop: 6 }}>
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2 }} />
            <button type="button" onClick={() => setTermsOpen(true)} style={{ border: 0, background: 'none', padding: 0, color: '#2563EB', fontWeight: 800, textDecoration: 'underline', cursor: 'pointer', textAlign: 'left' }}>{say(lang, 'terms')}</button>
          </label>
          {msg ? <p style={{ margin: '8px 0 0', color: bad ? '#B91C1C' : '#166534', fontSize: 13, fontWeight: 700 }}>{msg}</p> : null}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(4)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" onClick={handleSubmit} style={btn}>{say(lang, 'submit')}</button>
          </div>
          {isOwnerTest ? (
            <button type="button" onClick={() => onComplete({
              business_name: bizName.trim() || 'Govind Demo Studio', kind: bizKind, cluster: hubRoad,
              address: address.trim() || '8A National Highway, Morbi', full_address: address.trim() || '8A National Highway, Morbi',
              gstin: gstin || '24AABCU9603R1ZM', category_focus: category === 'TILES' ? segment : category,
              plan_tier: category === 'TILES' ? tier : null, sub_items: category === 'TILES' ? [] : subs,
              business_category: category, sub_category: subCategory, hub_road: hubRoad,
              city: city || 'Morbi', state: stateName, owner_name: ownerName || 'Gaurang Chavda',
              upi_id: upiId, terms_accepted: true,
            })} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
              ⚡ Skip &amp; Open Dashboard →
            </button>
          ) : null}
             </div>
      ) : null}
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
