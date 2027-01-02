'use client';

import { useState } from 'react';
import { C } from '../../../lib/tiles/theme';
import { INDIA_STATES } from '../../../lib/captain/india';
import { LANGS, CATS, SUBS_MAP, HUBS, KIND_IDS, KIND_LABEL, TERMS, say, gstValid, EMAIL_RE } from './partnerDict';

export const card = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid ' + C.line, marginBottom: 10 };
export const inp = { width: '100%', padding: 11, minHeight: 44, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4, background: '#fff' };
export const btn = { width: '100%', padding: 14, minHeight: 46, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box', textDecoration: 'none' };
export const btnDark = { ...btn, background: C.ink, color: '#FACC15' };
export const btnLight = { ...btn, background: '#fff', color: C.ink, border: '1.5px solid #CBD5E1' };
export const miniLb = { fontSize: 10.5, color: C.sub, display: 'block', fontWeight: 700 };

export function TermsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560, maxHeight: '88vh', overflow: 'auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <b style={{ fontSize: 16 }}>Govind Partner Terms & Conditions</b>
          <button type="button" onClick={onClose} style={{ border: 0, background: '#F1F5F9', borderRadius: 8, padding: '6px 10px', fontWeight: 800, cursor: 'pointer' }}>Close</button>
        </div>
        {TERMS.map((t) => <p key={t} style={{ fontSize: 12.5, lineHeight: 1.55, color: '#334155' }}>{t}</p>)}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" onClick={() => window.print()} style={btnDark}>Print / Save PDF</button>
          <button type="button" onClick={onClose} style={btnLight}>I Accept</button>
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
    <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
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
            <button key={c} type="button" onClick={() => { setCity(c); setQuery(''); }} style={{ padding: '7px 12px', borderRadius: 99, border: '1.5px solid ' + (city === c ? C.ink : '#CBD5E1'), background: city === c ? '#FACC15' : '#fff', fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}>{c}</button>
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
      <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: file ? '#15803D' : C.sub, marginBottom: 6 }}>{busy ? 'Uploading...' : file ? say(lang, 'done') : say(lang, 'photo')}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          Camera
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: '#E2E8F0', color: C.ink, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          Gallery
          <input type="file" accept="image/*" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
      </div>
    </div>
  );
}

export default function PartnerWizard({
  lang, pickLang, step, setStep, phone, setPhone, email, setEmail,
  onLogin, onGoogle, allFactories, onAdminPick, busy, msg, setMsg, bad, setBad,
  onComplete, termsOpen, setTermsOpen,
}) {
  const [category, setCategory] = useState('TILES');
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

  const subList = SUBS_MAP[category] || [];
  const needsCity = category !== 'TILES' || hubRoad === 'OTHER';
  const gstState = gstin ? (gstValid(gstin) ? 'ok' : 'bad') : '';
  const canStep2 = String(phone).replace(/\D/g, '').length === 10 && (!email || EMAIL_RE.test(email));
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
            <div key={n} style={{ textAlign: 'center', padding: '7px 3px', borderRadius: 9, background: on ? C.ink : done ? '#dcfce7' : '#fff', color: on ? '#FACC15' : done ? '#166534' : C.sub, border: '1px solid ' + (on ? C.ink : done ? '#86efac' : C.line), fontSize: 10.5, fontWeight: 800 }}>
              {n}. {label}
            </div>
          );
        })}
      </div>

      {step === 1 ? (
        <div style={card}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'chooseLang')}</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {LANGS.map((l) => (
              <button key={l[0]} type="button" onClick={() => pickLang(l[0])}
                style={{ padding: 13, borderRadius: 12, border: '2px solid ' + (lang === l[0] ? C.ink : C.line), background: lang === l[0] ? '#fffbeb' : '#fff', fontSize: 15.5, fontWeight: 900, textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
                <span>{l[1]}</span><span>{lang === l[0] ? '✓' : ''}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(2)} style={{ ...btn, marginTop: 12 }}>{say(lang, 'cont')}</button>
        </div>
      ) : null}

      {step === 2 ? (
        <div style={card}>
          <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{say(lang, 'loginTitle')}</h3>
          <p style={{ margin: '0 0 10px', fontSize: 12.5, color: C.sub }}>{say(lang, 'loginSub')}</p>
          <input type="tel" inputMode="numeric" placeholder={say(lang, 'mobile')} value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
          <input type="email" placeholder={say(lang, 'email')} value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
          {msg ? <p style={{ margin: '8px 0 0', color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p> : null}
          <button type="button" disabled={busy || !canStep2} onClick={onLogin} style={{ ...btn, marginTop: 12, opacity: busy || !canStep2 ? 0.55 : 1 }}>{busy ? '...' : say(lang, 'cont')}</button>
          <button type="button" onClick={onGoogle} style={{ ...btnLight, marginTop: 8 }}>{say(lang, 'google')}</button>
          <button type="button" onClick={() => setStep(1)} style={{ ...btnLight, marginTop: 8 }}>{say(lang, 'back')}</button>
          {allFactories.length > 0 ? (
            <div style={{ marginTop: 12, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px dashed #94a3b8' }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>{say(lang, 'adminPick')}</div>
              <select style={{ ...inp, marginTop: 0 }} defaultValue="" onChange={(e) => onAdminPick(e.target.value)}>
                <option value="" disabled>Choose unit...</option>
                {allFactories.map((f) => <option key={f.id} value={f.id}>{f.business_name}</option>)}
              </select>
            </div>
          ) : null}
        </div>
      ) : null}
      {step === 3 ? (
        <div style={card}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'catTitle')}</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {CATS.map((c) => (
              <button key={c[0]} type="button" onClick={() => { setCategory(c[0]); setSubCategory(''); }}
                style={{ padding: 13, borderRadius: 12, border: '2px solid ' + (category === c[0] ? C.ink : C.line), background: category === c[0] ? '#fffbeb' : '#fff', fontSize: 14.5, fontWeight: 800, textAlign: 'left', cursor: 'pointer' }}>
                {c[1]}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(2)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" onClick={() => setStep(4)} style={btn}>{say(lang, 'cont')}</button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div style={card}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'step4')}</h3>
          {category === 'TILES' ? (
            <>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'tilesKind')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                {KIND_IDS.map((k) => (
                  <button key={k} type="button" onClick={() => setBizKind(k)}
                    style={{ padding: '10px 6px', borderRadius: 10, border: '1.5px solid ' + (bizKind === k ? C.ink : C.line), background: bizKind === k ? C.ink : '#fff', color: bizKind === k ? '#FACC15' : C.ink, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
                    {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'hub')}</div>
              <div style={{ display: 'grid', gap: 6 }}>
                {HUBS.map((h) => (
                  <button key={h[0]} type="button" onClick={() => setHubRoad(h[0])}
                    style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (hubRoad === h[0] ? C.ink : C.line), background: hubRoad === h[0] ? '#fffbeb' : '#fff', fontSize: 12.5, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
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
                  style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (subCategory === s[0] ? C.ink : C.line), background: subCategory === s[0] ? '#fffbeb' : '#fff', fontSize: 12.5, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
                  {s[1]}
                </button>
              ))}
            </div>
          )}
          {needsCity ? <CityStep lang={lang} stateName={stateName} setStateName={setStateName} city={city} setCity={setCity} address={address} setAddress={setAddress} /> : null}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(3)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" disabled={!canStep4} onClick={() => setStep(5)} style={{ ...btn, opacity: canStep4 ? 1 : 0.5 }}>{say(lang, 'cont')}</button>
          </div>
        </div>
      ) : null}

      {step === 5 ? (
        <div style={card}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'kycTitle')}</h3>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <b style={{ fontSize: 13.5 }}>{say(lang, 'card1')}</b>
            <input placeholder={say(lang, 'gst')} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} maxLength={15} style={inp} />
            {gstState ? <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: gstState === 'ok' ? '#166534' : C.red }}>{say(lang, gstState === 'ok' ? 'gstOk' : 'gstBad')}</div> : null}
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'gstDoc')} file={gstDoc} onFile={setGstDoc} preview={gstDoc ? URL.createObjectURL(gstDoc) : ''} busy={busy} /></div>
          </div>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <b style={{ fontSize: 13.5 }}>{say(lang, 'card2')}</b>
            <input placeholder={say(lang, 'firm')} value={bizName} onChange={(e) => setBizName(e.target.value)} style={inp} />
            <input placeholder={say(lang, 'fullAddress')} value={address} onChange={(e) => setAddress(e.target.value)} style={inp} />
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'shopPhoto')} file={shopPhoto} onFile={setShopPhoto} preview={shopPhoto ? URL.createObjectURL(shopPhoto) : ''} busy={busy} /></div>
          </div>
          <div style={{ border: '1.5px solid #E5E7EB', borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <b style={{ fontSize: 13.5 }}>{say(lang, 'card3')}</b>
            <input placeholder={say(lang, 'ownerName')} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} style={inp} />
            <input placeholder={say(lang, 'upi')} value={upiId} onChange={(e) => setUpiId(e.target.value)} style={inp} />
            <div style={{ marginTop: 8 }}><UploadBox lang={lang} label={say(lang, 'ownerKyc')} file={ownerKyc} onFile={setOwnerKyc} preview={ownerKyc ? URL.createObjectURL(ownerKyc) : ''} busy={busy} /></div>
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, fontWeight: 700, marginTop: 6 }}>
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2 }} />
            <button type="button" onClick={() => setTermsOpen(true)} style={{ border: 0, background: 'none', padding: 0, color: '#2563EB', fontWeight: 800, textDecoration: 'underline', cursor: 'pointer' }}>{say(lang, 'terms')}</button>
          </label>
          {msg ? <p style={{ margin: '8px 0 0', color: bad ? C.red : '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</p> : null}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setStep(4)} style={btnLight}>{say(lang, 'back')}</button>
            <button type="button" disabled={busy} onClick={handleSubmit} style={{ ...btn, opacity: busy ? 0.6 : 1 }}>{busy ? say(lang, 'submitting') : say(lang, 'submit')}</button>
          </div>
        </div>
      ) : null}
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}


