'use client';

import { useState } from 'react';
import { RX, norm } from '../../lib/partner/validators';
import { INDIA_STATES } from '../../lib/captain/india';
import { verifyDocumentOcr } from '../../lib/captain/ocr';
import { btn, inputStyle, cardStyle, linkBtn, ErrorText, H1, Sub, Y, INK, GREY } from './ui';

const STATE_NAMES = Object.keys(INDIA_STATES);

export function CityStep({ t, city, setCity, onNext, busy, err, onSkip }) {
  const detectedState = STATE_NAMES.find((st) => INDIA_STATES[st].some((c) => c.toLowerCase() === String(city || '').trim().toLowerCase())) || 'Gujarat';
  const [stateName, setStateName] = useState(detectedState);
  const [edit, setEdit] = useState(!city);
  const [query, setQuery] = useState('');
  const ok = city.trim().length >= 2;

  const citiesInState = (INDIA_STATES[stateName] || []).filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <H1>{t('city_t')}</H1>
      <Sub>{t('city_s')}</Sub>
      {!edit && city ? (
        <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <b style={{ fontSize: 20 }}>📍 {city}</b>
            <br /><small style={{ color: GREY }}>{stateName}, India</small>
          </div>
          <button type="button" onClick={() => setEdit(true)} style={linkBtn}>{t('change')}</button>
        </div>
      ) : (
        <div>
          <label style={{ fontSize: 12.5, color: GREY, fontWeight: 700 }}>Select State / રાજ્ય પસંદ કરો</label>
          <select value={stateName} onChange={(e) => { setStateName(e.target.value); setQuery(''); }} style={{ ...inputStyle, marginTop: 4, marginBottom: 10, fontWeight: 700 }}>
            {STATE_NAMES.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>

          <input value={query} onChange={(e) => { setQuery(e.target.value); setCity(e.target.value); }} placeholder={`Search city in ${stateName}…`} style={inputStyle} />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, maxHeight: 190, overflowY: 'auto' }}>
            {citiesInState.map((c) => (
              <button key={c} type="button" onClick={() => { setCity(c); setQuery(''); setEdit(false); }} style={{ padding: '8px 14px', borderRadius: 99, border: '1.5px solid #CBD5E1', background: city === c ? Y : '#F8FAFC', fontWeight: 700, fontSize: 13, color: INK }}>{c}</button>
            ))}
          </div>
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
  const isLogisticsInit = ['eeco', 'chhota_hathi', 'bolero', 'medium_truck', 'heavy_truck', 'container'].includes(value);
  const [cat, setCat] = useState(isLogisticsInit ? 'logistics' : 'ride');

  const rideItems = new Array(
    { id: 'bike', icon: '🏍️', label: t('bike') + ' (Ride & Parcel)', sub: '₹15/shift • ₹25/day • ₹499/mo (0% Commission)' },
    { id: 'auto', icon: '🛺', label: t('auto'), sub: '₹22/shift • ₹39/day • ₹799/mo (0% Commission)' },
    { id: 'cab', icon: '🚕', label: t('cab'), sub: '₹39/shift • ₹69/day • ₹1,199/mo (0% Commission)' }
  );

  const logisticsItems = new Array(
    { id: 'eeco', icon: '🚐', label: 'Maruti Eeco (500 kg / 5 Seats)', sub: 'Only Monthly Pass: ₹999/mo (0% Commission)' },
    { id: 'chhota_hathi', icon: '🛻', label: 'Chhota Hathi / Tata Ace (750 kg–1T)', sub: 'Only Monthly Pass: ₹1,199/mo (0% Commission)' },
    { id: 'bolero', icon: '🚚', label: 'Bolero Pickup (1.5–2 Ton)', sub: 'Only Monthly Pass: ₹1,699/mo (0% Commission)' },
    { id: 'medium_truck', icon: '🚛', label: 'Eicher / Medium Truck (14–22ft • 4–9T)', sub: 'Only Monthly Pass: ₹2,199/mo (0% Commission)' },
    { id: 'heavy_truck', icon: '🚛', label: 'Heavy Truck (10–16 Chakka • 16–42T)', sub: 'Only Monthly Pass: ₹2,999/mo (0% Commission)' },
    { id: 'container', icon: '🚢', label: 'Export Container (20ft/40ft • 26–28T)', sub: 'Only Monthly Pass: ₹3,499/mo (0% Commission)' }
  );

  const list = cat === 'ride' ? rideItems : logisticsItems;

  return (
    <>
      <H1>{t('veh_t')}</H1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: '#F1F5F9', padding: 5, borderRadius: 14, marginTop: 8 }}>
        <button type="button" onClick={() => setCat('ride')} style={{ padding: '11px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 13.5, background: cat === 'ride' ? '#0F172A' : 'transparent', color: cat === 'ride' ? Y : INK }}>
          🏍️ Passenger Ride
        </button>
        <button type="button" onClick={() => setCat('logistics')} style={{ padding: '11px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 13.5, background: cat === 'logistics' ? '#0F172A' : 'transparent', color: cat === 'logistics' ? Y : INK }}>
          🚚 Logistics &amp; Truck
        </button>
      </div>

      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
        {list.map((v) => (
          <button key={v.id} type="button" disabled={busy} onClick={() => onPick(v.id)} aria-pressed={value === v.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 14, padding: 13, cursor: 'pointer', borderColor: value === v.id ? INK : '#E5E7EB', background: value === v.id ? '#FFF8DB' : '#fff', color: INK, textAlign: 'left' }}>
            <span style={{ fontSize: 34 }}>{v.icon}</span>
            <div>
              <b style={{ fontSize: 16.5, display: 'block' }}>{v.label}</b>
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

function PlateGuide({ value }) {
  const text = fmtPlate(value);
  return (
    <div style={{ background: '#EFF6FF', borderRadius: 12, padding: 10, margin: '6px 0 10px', border: '1px solid #BFDBFE' }}>
      <div style={{ display: 'flex', alignItems: 'stretch', border: '3px solid #111', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
        <div style={{ background: '#1D4ED8', color: '#fff', fontSize: 10, fontWeight: 800, padding: '6px 7px', display: 'flex', alignItems: 'flex-end' }}>IND</div>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 24, fontWeight: 900, letterSpacing: 3, padding: '6px 4px', color: text ? '#111' : '#94A3B8' }}>{text || 'GJ 04 AB 1234'}</div>
      </div>
      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E40AF', marginTop: 6, textAlign: 'right' }}>↖ Enter exact RC Number shown on your plate</div>
    </div>
  );
}

export function UploadBox({ label, doneLabel, upLabel, done, busy, onFile, preview }) {
  const handle = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onFile(f);
  };
  return (
    <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 104, textAlign: 'center', borderStyle: 'dashed', borderColor: done ? '#16A34A' : '#9CA3AF', background: done ? '#F0FDF4' : '#fff', flex: 1, overflow: 'hidden' }}>
      {preview ? <img src={preview} alt={label} style={{ width: '100%', maxHeight: 90, objectFit: 'cover', borderRadius: 8 }} /> : <span style={{ fontSize: 22 }}>{done ? '✅' : '📄'}</span>}
      <span style={{ fontSize: 13, fontWeight: 700 }}>{label}</span>
      <span style={{ fontSize: 11.5, color: done ? '#15803D' : GREY }}>{busy ? 'Scanning OCR…' : done ? doneLabel : upLabel}</span>
      <div style={{ display: 'flex', gap: 6, width: '100%', marginTop: 2 }}>
        <label style={{ flex: 1, padding: '7px 4px', borderRadius: 8, background: '#0F172A', color: '#FACC15', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          📷 Camera
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
        <label style={{ flex: 1, padding: '7px 4px', borderRadius: 8, background: '#E2E8F0', color: INK, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          🖼️ Gallery
          <input type="file" accept="image/*" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
      </div>
    </div>
  );
}

export function VehicleInfoStep({ t, form, setForm, docs, uploading, onUpload, onNext, busy, err, onSkip }) {
  const [platePreview, setPlatePreview] = useState('');
  const [ocrErr, setOcrErr] = useState('');
  const [scanning, setScanning] = useState(false);

  const number = norm(form.number);
  const numberOk = RX.vehicle.test(number);
  const photosOk = form.kind === 'rc' ? !!(docs.rc_front && docs.rc_back) : !!docs.road_tax;
  const ok = numberOk && !!form.fuel && photosOk;
  const fuels = new Array('petrol', 'diesel', 'cng', 'electric');

  async function handlePlateFile(f) {
    setOcrErr('');
    if (!numberOk) {
      setOcrErr('First type your valid Vehicle Number above (e.g. GJ04AB1234).');
      return;
    }
    setScanning(true);
    try {
      await verifyDocumentOcr(f, number, 'Vehicle Number Plate');
      try { setPlatePreview(URL.createObjectURL(f)); } catch {}
      await onUpload('rc_front', f);
    } catch (e) {
      setOcrErr(e.message);
    }
    setScanning(false);
  }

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
      <PlateGuide value={form.number} />
      <input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value.toUpperCase().slice(0, 14) })} placeholder="GJ 04 AB 1234" aria-label={t('vnum')} autoCapitalize="characters" style={{ ...inputStyle, letterSpacing: 2, fontWeight: 700, borderColor: form.number && !numberOk ? '#B91C1C' : '#D1D5DB' }} />

      <div style={{ marginTop: 12 }}>
        <UploadBox
          label="Vehicle Number Plate Photo (OCR Verified)"
          upLabel="Camera or Gallery"
          doneLabel="Plate Number Matched ✓"
          done={!!platePreview}
          busy={scanning}
          preview={platePreview}
          onFile={handlePlateFile}
        />
      </div>

      <label style={{ fontSize: 13, color: GREY, display: 'block', margin: '14px 0 6px' }}>{t('fuel')}</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {fuels.map((f) => (
          <button key={f} type="button" onClick={() => setForm({ ...form, fuel: f })} aria-pressed={form.fuel === f} style={{ padding: '10px 16px', borderRadius: 99, border: `1.5px solid ${form.fuel === f ? INK : '#D1D5DB'}`, background: form.fuel === f ? Y : '#fff', fontWeight: 700, color: INK }}>{t(f)}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, margin: '14px 0 0' }}>
        {form.kind === 'rc' ? new Array(box('rc_front', t('front')), box('rc_back', t('backp'))) : box('road_tax', t('taxp'))}
      </div>
      <ErrorText>{ocrErr || err}</ErrorText>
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
