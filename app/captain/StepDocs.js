'use client';

import { useEffect, useState } from 'react';
import { RX, norm } from '../../lib/partner/validators';
import { api, uploadDoc } from '../../lib/captain/browser';
import { verifyDocumentOcr } from '../../lib/captain/ocr';
import { UploadBox } from './StepsVehicle';
import { btn, inputStyle, cardStyle, linkBtn, ErrorText, H1, Sub, Y, INK, GREY } from './ui';

const okDoc = (d) => !!d && d.status !== 'rejected';
const TEST_OWNER = '8401426326';
const LOGISTICS_VEHS = ['eeco', 'chhota_hathi', 'bolero', 'medium_truck', 'heavy_truck', 'container'];

function Card({ i, title, done, active, unlockAll, children }) {
  const locked = !unlockAll && active !== -1 && i > active;
  const open = unlockAll || i === active;
  return (
    <div style={{ ...cardStyle, opacity: locked ? 0.55 : 1, borderColor: done[i] ? '#16A34A' : open ? INK : '#E5E7EB', background: done[i] ? '#F0FDF4' : '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 28, height: 28, borderRadius: 99, display: 'grid', placeItems: 'center', background: done[i] ? '#16A34A' : locked ? '#E5E7EB' : Y, color: done[i] ? '#fff' : INK, fontWeight: 800, fontSize: 14 }}>{done[i] ? '✓' : locked ? '🔒' : i + 1}</span>
        <b style={{ fontSize: 15, color: done[i] ? '#15803D' : INK }}>{title} {done[i] ? '• Verified' : ''}</b>
      </div>
      {open && <div style={{ marginTop: 12 }}>{children}</div>}
    </div>
  );
}

export function DocsStep({ t, driver, docs, reload, onSubmit, isTestOwner, onTestApprove }) {
  const isLogistics = LOGISTICS_VEHS.includes(driver?.vehicle_type);
  const [files, setFiles] = useState({});
  const [previews, setPreviews] = useState({});
  const [verifiedMap, setVerifiedMap] = useState({});
  const [scanning, setScanning] = useState('');
  const [dl, setDl] = useState('');
  const [name, setName] = useState(driver?.full_name || '');
  const [callPhone, setCallPhone] = useState(String(driver?.phone || '').replace(/\D/g, '').slice(-10));
  const [idKind, setIdKind] = useState('pan');
  const [idNum, setIdNum] = useState('');
  const [geo, setGeo] = useState(false);
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [cTerms, setCTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('captain_perm') || '{}');
      setC1(!!s.c1);
      setC2(!!s.c2);
      setCTerms(!!s.cTerms);
    } catch {}
    if (navigator.permissions?.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((p) => {
        setGeo(p.state === 'granted');
        p.onchange = () => setGeo(p.state === 'granted');
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('captain_perm', JSON.stringify({ c1, c2, cTerms }));
  }, [c1, c2, cTerms]);

  const cleanCallPhone = callPhone.replace(/\D/g, '').slice(-10);
  const step3Ok = !!driver?.full_name && okDoc(docs.selfie) && (!isLogistics || cleanCallPhone.length === 10);
  const step4Ok = okDoc(docs.id_proof) && (!isLogistics || okDoc(docs.permit));

  const done = new Array(
    !!driver?.vehicle_number,
    okDoc(docs.dl),
    step3Ok,
    step4Ok,
    geo && c1 && c2 && cTerms
  );
  const active = done.findIndex((d) => !d);
  const allDone = active === -1;
  const showSkip = isTestOwner || String(driver?.phone || '').endsWith(TEST_OWNER);

  const pickWithOcr = (type, expectedNum, label) => async (f) => {
    setErr('');
    if (expectedNum !== null) {
      const clean = norm(expectedNum);
      if (!clean || clean.length < 4) {
        setErr(`First enter a valid ${label} number above!`);
        return;
      }
      setScanning(type);
      try {
        await verifyDocumentOcr(f, clean, label);
      } catch (e) {
        setScanning('');
        setErr(e.message);
        return;
      }
      setScanning('');
    }
    setFiles((x) => ({ ...x, [type]: f }));
    setVerifiedMap((v) => ({ ...v, [type]: true }));
    try { setPreviews((p) => ({ ...p, [type]: URL.createObjectURL(f) })); } catch {}
  };

  async function run(fn) {
    setBusy(true);
    setErr('');
    try {
      await fn();
      await reload();
    } catch (e) {
      setErr(e.message || t('err'));
    }
    setBusy(false);
  }

  const dlOk = RX.dl.test(norm(dl)) && verifiedMap.dl;
  const nameOk = name.trim().length >= 3 && verifiedMap.selfie && (!isLogistics || cleanCallPhone.length === 10);
  const idOk = (idKind === 'pan' ? RX.pan.test(norm(idNum)) : RX.last4.test(idNum)) && verifiedMap.id_proof && (!isLogistics || !!files.permit || okDoc(docs.permit));
  const rejected = (type) => docs[type]?.status === 'rejected' && <ErrorText>{docs[type].reject_reason || 'Rejected'}</ErrorText>;
  return (
    <>
      <H1>{t('dc_t')}</H1>
      <Sub>{isLogistics ? 'Commercial Logistics & Truck Verification (0% Commission SaaS)' : 'Complete steps in order — 0% Ride Commission SaaS'}</Sub>
      <div style={{ display: 'grid', gap: 10 }}>
        <Card i={0} done={done} active={active} unlockAll={showSkip} title={`${t('d1')}: ${driver?.vehicle_number || ''}`} />

        <Card i={1} done={done} active={active} unlockAll={showSkip} title={isLogistics ? 'Heavy / Commercial Driving Licence (HMV)' : t('d2')}>
          <input value={dl} onChange={(e) => { setDl(e.target.value.toUpperCase().slice(0, 20)); setVerifiedMap((v) => ({ ...v, dl: false })); }} placeholder="GJ0520110012345" aria-label={t('dl')} style={inputStyle} />
          <div style={{ display: 'flex', marginTop: 10 }}><UploadBox label={isLogistics ? 'HMV / Transport Licence' : t('d2')} upLabel={t('up')} doneLabel="OCR Number Matched ✓" done={!!verifiedMap.dl} busy={scanning === 'dl'} preview={previews.dl} onFile={pickWithOcr('dl', dl, 'Driving Licence')} /></div>
          {rejected('dl')}
          <button type="button" disabled={!dlOk || busy} onClick={() => run(() => uploadDoc('dl', files.dl, { number: dl }))} style={{ ...btn(!!dlOk && !busy), marginTop: 10 }}>{busy ? 'Saving…' : t('save')}</button>
        </Card>

        <Card i={2} done={done} active={active} unlockAll={showSkip} title={isLogistics ? 'Owner / Driver Name, Direct Call Number & Selfie' : t('d3')}>
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder={t('name')} aria-label={t('name')} style={inputStyle} />
          {isLogistics && (
            <input value={callPhone} onChange={(e) => setCallPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="tel" maxLength={10} placeholder="10-Digit Direct Call Mobile Number *" style={{ ...inputStyle, marginTop: 10 }} />
          )}
          <div style={{ display: 'flex', marginTop: 10 }}><UploadBox label={t('selfie')} upLabel={t('up')} doneLabel="Selfie Ready ✓" done={!!verifiedMap.selfie} preview={previews.selfie} onFile={pickWithOcr('selfie', null, 'Selfie')} /></div>
          {rejected('selfie')}
          <button type="button" disabled={!nameOk || busy} onClick={() => run(async () => {
            await api('/api/partner/profile', { full_name: name, ...(isLogistics ? { phone: '+91' + cleanCallPhone } : {}) });
            await uploadDoc('selfie', files.selfie);
          })} style={{ ...btn(!!nameOk && !busy), marginTop: 10 }}>{busy ? 'Saving…' : t('save')}</button>
        </Card>

        <Card i={3} done={done} active={active} unlockAll={showSkip} title={isLogistics ? 'PAN / Aadhaar + Goods Permit & Insurance' : t('d4')}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            {new Array(new Array('pan', 'PAN'), new Array('aadhaar_masked', t('masked'))).map(([k, l]) => (
              <button key={k} type="button" onClick={() => { setIdKind(k); setIdNum(''); setVerifiedMap((v) => ({ ...v, id_proof: false })); }} aria-pressed={idKind === k} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1.5px solid ${idKind === k ? INK : '#D1D5DB'}`, background: idKind === k ? Y : '#fff', fontWeight: 700, color: INK }}>{l}</button>
            ))}
          </div>
          <input value={idNum} onChange={(e) => { setIdNum(idKind === 'pan' ? e.target.value.toUpperCase().slice(0, 10) : e.target.value.replace(/\D/g, '').slice(0, 4)); setVerifiedMap((v) => ({ ...v, id_proof: false })); }} inputMode={idKind === 'pan' ? 'text' : 'numeric'} placeholder={idKind === 'pan' ? 'ABCDE1234F' : t('aad4')} style={inputStyle} />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <UploadBox label={idKind === 'pan' ? 'PAN Card' : t('masked')} upLabel={t('up')} doneLabel="Matched ✓" done={!!verifiedMap.id_proof} busy={scanning === 'id_proof'} preview={previews.id_proof} onFile={pickWithOcr('id_proof', idNum, idKind === 'pan' ? 'PAN Card' : 'Aadhaar')} />
            {isLogistics && (
              <UploadBox label="Goods Permit / Insurance" upLabel={t('up')} doneLabel="Uploaded ✓" done={!!files.permit || okDoc(docs.permit)} preview={previews.permit} onFile={pickWithOcr('permit', null, 'Goods Permit')} />
            )}
          </div>
          {rejected('id_proof')}
          <button type="button" disabled={!idOk || busy} onClick={() => run(async () => {
            await uploadDoc('id_proof', files.id_proof, { idKind, number: idNum });
            if (isLogistics && files.permit) await uploadDoc('permit', files.permit);
          })} style={{ ...btn(!!idOk && !busy), marginTop: 10 }}>{busy ? 'Saving…' : t('save')}</button>
        </Card>

        <Card i={4} done={done} active={active} unlockAll={showSkip} title={t('d6')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 14 }}>{geo ? '✅' : '⬜'} {t('p1')}</span>
            {!geo && <button type="button" onClick={() => navigator.geolocation?.getCurrentPosition(() => setGeo(true), () => {})} style={linkBtn}>{t('p_allow')}</button>}
          </div>
          <label style={{ display: 'flex', gap: 10, fontSize: 14, margin: '8px 0' }}><input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} style={{ width: 20, height: 20 }} />{t('p2')}</label>
          <label style={{ display: 'flex', gap: 10, fontSize: 14, margin: '8px 0' }}><input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} style={{ width: 20, height: 20 }} />{t('p3')}</label>
          <div style={{ marginTop: 10, padding: 10, borderRadius: 12, background: '#FEFCE8', border: '1px solid #FDE047' }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', lineHeight: 1.4 }}>
              <input type="checkbox" checked={cTerms} onChange={(e) => setCTerms(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2 }} />
              <span>
                I accept the{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: 900, textDecoration: 'underline' }}>
                  Master Partner Agreement &amp; Terms (PDF)
                </a>
                {' '}— Govind is a 0% Commission IT SaaS platform; vehicle safety, cargo &amp; accident liability is 100% mine.
              </span>
            </label>
          </div>
        </Card>
      </div>
      <ErrorText>{err}</ErrorText>
      <div style={{ flex: 1, minHeight: 16 }} />
      <button type="button" disabled={!allDone || busy} onClick={onSubmit} style={btn(allDone && !busy)}>{t('submit')}</button>

      {showSkip && (
        <button type="button" onClick={onTestApprove} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
          ⚡ Skip →
        </button>
      )}
    </>
  );
}
