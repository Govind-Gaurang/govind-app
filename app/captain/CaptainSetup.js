'use client';

import { useCallback, useEffect, useState } from 'react';
import { tr } from '../../lib/captain/i18n';
import { supabase, api, uploadDoc } from '../../lib/captain/browser';
import { Shell, btn, ErrorText, H1, Sub, cardStyle, RED } from './ui';
import { LanguageStep, WelcomeStep } from './StepsIntro';
import { AuthStep } from './StepAuth';
import { CityStep, VehicleStep, VehicleInfoStep } from './StepsVehicle';
import { DocsStep } from './StepDocs';
import CaptainDashboard from './CaptainDashboard';

const STORE = 'captain_setup_v1';
const TEST_OWNER = '8401426326';

export default function CaptainSetup() {
  const [step, setStep] = useState(2);
  const [lang, setLang] = useState('gu');
  const [city, setCity] = useState('');
  const [gps, setGps] = useState({ lat: 21.7565, lon: 72.1445 });
  const [referral, setReferral] = useState('');
  const [wa, setWa] = useState(true);
  const [form, setForm] = useState({ kind: 'rc', number: '', fuel: '' });
  const [authed, setAuthed] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [driver, setDriver] = useState(null);
  const [docs, setDocs] = useState({});
  const [uploading, setUploading] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ready, setReady] = useState(false);

  const t = useCallback((k) => tr(lang, k), [lang]);
  const isOwner = testPhone === TEST_OWNER || String(driver?.phone || '').endsWith(TEST_OWNER);

  const loadDriver = useCallback(async (jump) => {
    const { driver: d } = await api('/api/partner/profile', null, 'GET');
    setDriver(d || null);
    const map = {};
    if (d) {
      const { data } = await supabase.from('driver_documents').select('doc_type,status,reject_reason');
      (data || []).forEach((x) => { map[x.doc_type] = x; });
      setDocs(map);
      if (d.city) setCity(d.city);
      if (d.lang) setLang(d.lang);
      setForm((f) => ({ ...f, number: d.vehicle_number || f.number, fuel: d.fuel_type || f.fuel, kind: !map.rc_front && map.road_tax ? 'tax' : f.kind }));
    }
    if (jump) {
      if (!d) setStep(5);
      else if (['pending', 'approved'].includes(d.kyc_status)) setStep(9);
      else setStep(d.vehicle_number ? 8 : d.vehicle_type ? 7 : d.city ? 6 : 5);
    }
    return d;
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setGps({ lat, lon });
        try {
          const res = await fetch(`/api/geo/city?lat=${lat}&lon=${lon}`);
          const d = await res.json();
          if (res.ok && d.city) setCity((prev) => prev || d.city);
        } catch {}
      }, () => {});
    }
    (async () => {
      try {
        const s = JSON.parse(localStorage.getItem(STORE) || '{}');
        if (s.lang) setLang(s.lang);
        if (s.city) setCity(s.city);
        if (s.step && s.step >= 2 && s.step <= 4) setStep(s.step);
        if (typeof s.wa === 'boolean') setWa(s.wa);
        if (s.referral) setReferral(s.referral);
        if (s.testPhone) setTestPhone(s.testPhone);
      } catch {}
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          setAuthed(true);
          await loadDriver(true);
        }
      } catch {}
      setReady(true);
    })();
  }, [loadDriver]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORE, JSON.stringify({ lang, city, step, wa, referral, testPhone }));
    document.documentElement.lang = lang;
  }, [ready, lang, city, step, wa, referral, testPhone]);

  const back = () => setStep((s) => (s === 5 && authed ? 3 : Math.max(2, s - 1)));

  async function save(patch, next) {
    setBusy(true);
    setErr('');
    try {
      await api('/api/partner/profile', { ...patch, ...(testPhone ? { phone: '+91' + testPhone } : {}) });
      await loadDriver(false);
      setStep(next);
    } catch (e) {
      if (isOwner) {
        setDriver((d) => ({ ...(d || {}), ...patch }));
        setStep(next);
      } else {
        setErr(e.message || t('err'));
      }
    }
    setBusy(false);
  }

  async function onUpload(type, file) {
    setUploading(type);
    setErr('');
    try {
      await uploadDoc(type, file);
      await loadDriver(false);
    } catch (e) {
      setErr(e.message || t('err'));
    }
    setUploading('');
  }

  function handleTestSkipAuth(ph) {
    setTestPhone(ph);
    setAuthed(true);
    setStep(5);
  }

  async function handleTestApprove() {
    setBusy(true);
    setErr('');
    try {
      await api('/api/partner/profile', { test_approve: true, phone: '+91' + TEST_OWNER });
      await loadDriver(false);
    } catch {}
    setDriver((d) => ({
      id: d?.id || 'test-owner',
      full_name: d?.full_name || 'Gaurang Captain',
      phone: '+91' + TEST_OWNER,
      city: city || 'Bhavnagar',
      vehicle_type: d?.vehicle_type || 'bike',
      vehicle_number: d?.vehicle_number || form.number || 'GJ04AB1234',
      upi_id: d?.upi_id || 'govind@ybl',
      upi_verified: true,
      kyc_status: 'approved',
      plan_mode: d?.plan_mode || 'pass',
      wallet_paise: d?.wallet_paise ?? 10000,
      online: d?.online || false,
      referral_code: d?.referral_code || 'GOVIND49'
    }));
    setBusy(false);
    setStep(9);
  }

  if (!ready) return <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>…</div>;

  let body = null;
  if (step === 2) body = <LanguageStep t={t} lang={lang} onPick={setLang} onNext={() => setStep(3)} />;
  else if (step === 3) body = <WelcomeStep t={t} onStart={() => setStep(authed ? 5 : 4)} />;
  else if (step === 4) body = <AuthStep t={t} wa={wa} setWa={setWa} referral={referral} setReferral={setReferral} onDone={async () => { setAuthed(true); await loadDriver(true); }} onTestSkip={handleTestSkipAuth} />;
  else if (step === 5) body = <CityStep t={t} city={city} setCity={setCity} busy={busy} err={err} onNext={() => save({ city: city.trim(), lang, referral_code: referral || undefined, whatsapp_updates: wa }, 6)} onSkip={isOwner ? () => setStep(6) : null} />;
  else if (step === 6) body = <VehicleStep t={t} value={driver?.vehicle_type} busy={busy} err={err} onPick={(v) => save({ vehicle_type: v }, 7)} onSkip={isOwner ? () => setStep(7) : null} />;
  else if (step === 7) body = <VehicleInfoStep t={t} form={form} setForm={setForm} docs={docs} uploading={uploading} onUpload={onUpload} busy={busy} err={err} onNext={() => save({ fuel_type: form.fuel, vehicle_number: form.number }, 8)} onSkip={isOwner ? () => setStep(8) : null} />;
  else if (step === 8) body = <DocsStep t={t} driver={driver} docs={docs} reload={() => loadDriver(false)} isTestOwner={isOwner} onTestApprove={handleTestApprove} onSubmit={async () => { const d = await loadDriver(false); if (d && ['pending', 'approved'].includes(d.kyc_status)) setStep(9); else setErr(t('err')); }} />;
  else if (driver?.kyc_status === 'approved') body = <CaptainDashboard driver={driver} gps={gps} onRefresh={() => loadDriver(false)} onEditSetup={() => setStep(8)} />;
  else body = <FinalStep t={t} docs={docs} onFix={() => setStep(8)} isTestOwner={isOwner} onTestApprove={handleTestApprove} />;

  return (
    <Shell t={t} lang={lang} step={step} onBack={back}>
      {body}
      {step === 8 && <ErrorText>{err}</ErrorText>}
    </Shell>
  );
}

function FinalStep({ t, docs, onFix, isTestOwner, onTestApprove }) {
  const rejected = Object.entries(docs).filter(([, d]) => d.status === 'rejected');
  return (
    <>
      <div style={{ fontSize: 64, textAlign: 'center', margin: '24px 0 8px' }}>{rejected.length ? '⚠️' : '✅'}</div>
      <H1>{rejected.length ? 'Action needed' : t('fin_t')}</H1>
      {!rejected.length && <Sub>{t('fin_s')}</Sub>}
      {rejected.map(([type, d]) => (
        <div key={type} style={{ ...cardStyle, borderColor: RED, marginBottom: 8 }}><b>{type}</b><p style={{ margin: '4px 0 0', color: RED, fontSize: 14 }}>{d.reject_reason}</p></div>
      ))}
      <div style={{ flex: 1 }} />
      {rejected.length > 0 && <button type="button" onClick={onFix} style={btn()}>{t('cont')}</button>}
      {isTestOwner && (
        <button type="button" onClick={onTestApprove} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
          ⚡ Skip →
        </button>
      )}
    </>
  );
}
