'use client';

import { useState } from 'react';
import { RX, norm } from '../../lib/partner/validators';
import { btn, inputStyle, cardStyle, linkBtn, ErrorText, H1, Sub, Y, INK, GREY } from './ui';

const CITIES = new Array('Bhavnagar', 'Ahmedabad', 'Surat', 'Rajkot', 'Vadodara', 'Jamnagar', 'Junagadh', 'Gandhinagar');

export function CityStep({ t, city, setCity, onNext, busy, err, onSkip }) {
  const [edit, setEdit] = useState(!city);
  const ok = city.trim().length >= 2;
  return (
    <>
      <H1>{t('city_t')}</H1>
      <Sub>{t('city_s')}</Sub>
      {edit ? (
        <div>
          <input autoFocus value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('city_ph')} aria-label={t('city_ph')} style={inputStyle} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {CITIES.map((c) => (
              <button key={c} type="button" onClick={() => { setCity(c); setEdit(false); }} style={{ padding: '8px 14px', borderRadius: 99, border: '1.5px solid #CBD5E1', background: city === c ? Y : '#F8FAFC', fontWeight: 700, fontSize: 13, color: INK }}>{c}</button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <b style={{ fontSize: 20 }}>📍 {city}</b>
          <button type="button" onClick={() => setEdit(true)} style={linkBtn}>{t('change')}</button>
        </div>
      )}
      <ErrorText>{err}</ErrorText>
      <div style={{ flex: 1, minHeight: 16 }} />
      <button type="button" onClick={onNext} disabled={!ok || busy} style={btn(ok && !busy)}>{t('cont')}</button>
      {onSkip && (
        <button type="button" onClick={onSkip} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
          ⚡ Skip →
        </button>
      )}
    </>
  );
}

export function VehicleStep({ t, value, onPick, busy, err, onSkip }) {
  const items = new Array(
    { id: 'bike', icon: '🏍️', label: t('bike'), sub: '₹25/day • ₹499/mo or 7%' },
    { id: 'auto', icon: '🛺', label: t('auto'), sub: '₹39/day • ₹799/mo or 7%' },
    { id: 'cab', icon: '🚕', label: t('cab'), sub: '₹69/day • ₹1,199/mo or 7%' }
  );
  return (
    <>
      <H1>{t('veh_t')}</H1>
      <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
        {items.map((v) => (
          <button key={v.id} type="button" disabled={busy} onClick={() => onPick(v.id)} aria-pressed={value === v.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 16, padding: 16, cursor: 'pointer', borderColor: value === v.id ? INK : '#E5E7EB', background: value === v.id ? '#FFF8DB' : '#fff', color: INK, textAlign: 'left' }}>
            <span style={{ fontSize: 42 }}>{v.icon}</span>
            <div>
              <b style={{ fontSize: 19, display: 'block' }}>{v.label}</b>
              <small style={{ color: '#15803D', fontWeight: 700 }}>{v.sub}</small>
            </div>
          </button>
        ))}
      </div>
      <ErrorText>{err}</ErrorText>
      {onSkip && (
        <button type="button" onClick={onSkip} style={{ marginTop: 14, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
          ⚡ Skip →
        </button>
      )}
    </>
  );
}

function fmtPlate(v) {
  const n = norm(v);
  const m = n.match(/^([A-Z]{2})([0-9]{1,2})([A-Z]{0,3})([0-9]{0,4})$/);
  return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : n;
}

function Plate({ value }) {
  const text = fmtPlate(value);
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', border: '3px solid #111', borderRadius: 10, overflow: 'hidden', background: '#fff', margin: '4px 0 10px' }}>
      <div style={{ background: '#1D4ED8', color: '#fff', fontSize: 10, fontWeight: 800, padding: '6px 7px', display: 'flex', alignItems: 'flex-end' }}>IND</div>
      <div style={{ flex: 1, textAlign: 'center', fontSize: 26, fontWeight: 900, letterSpacing: 3, padding: '8px 4px', color: text ? '#111' : '#D1D5DB' }}>{text || 'GJ 04 AB 1234'}</div>
    </div>
  );
}

export function UploadBox({ label, doneLabel, upLabel, done, busy, onFile, capture, preview }) {
  return (
    <label style={{ ...cardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 96, textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed', borderColor: done ? '#16A34A' : '#9CA3AF', background: done ? '#F0FDF4' : '#fff', flex: 1, overflow: 'hidden' }}>
      {preview ? <img src={preview} alt={label} style={{ width: '100%', maxHeight: 90, objectFit: 'cover', borderRadius: 8 }} /> : <span style={{ fontSize: 24 }}>{done ? '✅' : '📷'}</span>}
      <span style={{ fontSize: 13, fontWeight: 700 }}>{label}</span>
      <span style={{ fontSize: 12, color: done ? '#15803D' : GREY }}>{busy ? 'Verifying…' : done ? doneLabel : upLabel}</span>
      <input type="file" accept="image/*" {...(capture ? { capture } : {})} style={{ display: 'none' }} disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
    </label>
  );
}

export function VehicleInfoStep({ t, form, setForm, docs, uploading, onUpload, onNext, busy, err, onSkip }) {
  const number = norm(form.number);
  const numberOk = RX.vehicle.test(number);
  const photosOk = form.kind === 'rc' ? !!(docs.rc_front && docs.rc_back) : !!docs.road_tax;
  const ok = numberOk && !!form.fuel && photosOk;
  const fuels = new Array('petrol', 'diesel', 'cng', 'electric');
  const radio = (id, label) => (
    <button type="button" onClick={() => setForm({ ...form, kind: id })} role="radio" aria-checked={form.kind === id} style={{ flex: 1, ...cardStyle, padding: 12, fontWeight: 700, cursor: 'pointer', borderColor: form.kind === id ? INK : '#E5E7EB', background: form.kind === id ? '#FFF8DB' : '#fff', color: INK }}>
      {form.kind === id ? '◉' : '○'} {label}
    </button>
  );
  const box = (type, label) => (
    <UploadBox key={type} label={label} upLabel={t('up')} doneLabel="Verified ✓" done={!!docs[type]} busy={uploading === type} onFile={(f) => onUpload(type, f)} />
  );
  return (
    <>
      <H1>{t('vi_t')}</H1>
      <div role="radiogroup" style={{ display: 'flex', gap: 10, margin: '6px 0 12px' }}>
        {radio('rc', t('rc'))}
        {radio('tax', t('tax'))}
      </div>
      <label style={{ fontSize: 13, color: GREY }}>{t('vnum')}</label>
      <Plate value={form.number} />
      <input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value.toUpperCase().slice(0, 14) })} placeholder="GJ 04 AB 1234" aria-label={t('vnum')} autoCapitalize="characters" style={{ ...inputStyle, letterSpacing: 2, fontWeight: 700, borderColor: form.number && !numberOk ? '#B91C1C' : '#D1D5DB' }} />
      <label style={{ fontSize: 13, color: GREY, display: 'block', margin: '14px 0 6px' }}>{t('fuel')}</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {fuels.map((f) => (
          <button key={f} type="button" onClick={() => setForm({ ...form, fuel: f })} aria-pressed={form.fuel === f} style={{ padding: '10px 16px', borderRadius: 99, border: `1.5px solid ${form.fuel === f ? INK : '#D1D5DB'}`, background: form.fuel === f ? Y : '#fff', fontWeight: 700, color: INK }}>{t(f)}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, margin: '16px 0 0' }}>
        {form.kind === 'rc' ? new Array(box('rc_front', t('front')), box('rc_back', t('backp'))) : box('road_tax', t('taxp'))}
      </div>
      <ErrorText>{err}</ErrorText>
      <div style={{ flex: 1, minHeight: 16 }} />
      <button type="button" onClick={onNext} disabled={!ok || busy} style={btn(ok && !busy)}>{t('cont')}</button>
      {onSkip && (
        <button type="button" onClick={onSkip} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
          ⚡ Skip →
        </button>
      )}
    </>
  );
}
