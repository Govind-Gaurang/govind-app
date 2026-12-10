'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/captain/browser';
import { btn, inputStyle, linkBtn, cardStyle, ErrorText, H1, GREY, INK } from './ui';

const TEST_OWNER = '8401426326';

function friendly(error) {
  const m = String(error?.message || '');
  if (/unsupported phone provider/i.test(m)) return 'SMS OTP is not active yet. Use "Continue with Google" below (Free) or Test Skip for 8401426326.';
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a few minutes.';
  return m || 'Something went wrong. Please try again.';
}

export function AuthStep({ t, wa, setWa, referral, setReferral, onDone, onTestSkip }) {
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState('phone');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cool, setCool] = useState(0);
  const [showRef, setShowRef] = useState(!!referral);

  const valid = /^[6-9][0-9]{9}$/.test(phone);
  const isOwnerTest = phone === TEST_OWNER;

  useEffect(() => {
    if (cool <= 0) return;
    const id = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cool]);

  async function send() {
    if (!valid || busy) return;
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone}` });
    setBusy(false);
    if (error) return setErr(friendly(error));
    setStage('otp');
    setOtp('');
    setCool(30);
  }

  async function verify() {
    if (otp.length !== 6 || busy) return;
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.verifyOtp({ phone: `+91${phone}`, token: otp, type: 'sms' });
    setBusy(false);
    if (error) return setErr(friendly(error));
    onDone();
  }

  async function googleLogin() {
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: typeof window !== 'undefined' ? window.location.origin + '/captain' : undefined }
    });
    if (error) {
      setBusy(false);
      setErr(error.message || 'Google login failed.');
    }
  }

  return (
    <>
      <H1>{stage === 'phone' ? t('ph_t') : t('otp_t')}</H1>
      {stage === 'phone' ? (
        <>
          <label style={{ fontSize: 13, color: GREY }}>{t('ph_l')}</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <div style={{ ...inputStyle, width: 70, textAlign: 'center', fontWeight: 700 }}>+91</div>
            <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel-national" placeholder="9876543210" aria-label={t('ph_l')} style={inputStyle} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0 6px', fontSize: 14 }}>
            <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} style={{ width: 20, height: 20 }} />
            {t('wa')}
          </label>
          <button type="button" onClick={() => setShowRef((v) => !v)} style={linkBtn}>{t('ref_q')}</button>
          {showRef && <input value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12))} placeholder={t('ref_ph')} aria-label={t('ref_ph')} style={{ ...inputStyle, marginTop: 6 }} />}
          <ErrorText>{err}</ErrorText>
          <div style={{ flex: 1, minHeight: 16 }} />
          <button type="button" onClick={send} disabled={!valid || busy} style={btn(valid && !busy)}>{t('otp_send')}</button>

          <button type="button" onClick={googleLogin} disabled={busy} style={{ ...cardStyle, marginTop: 10, width: '100%', padding: 14, fontWeight: 800, fontSize: 15, color: INK, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span>🔵</span> {t('google_btn')}
          </button>

          {isOwnerTest && (
            <button type="button" onClick={() => onTestSkip(phone)} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
              ⚡ Test Skip OTP (8401426326 Only) →
            </button>
          )}
        </>
      ) : (
        <>
          <p style={{ color: GREY, fontSize: 14 }}>+91 {phone}</p>
          <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" aria-label={t('otp_t')} style={{ ...inputStyle, textAlign: 'center', fontSize: 26, letterSpacing: 10, fontWeight: 800 }} />
          <ErrorText>{err}</ErrorText>
          <button type="button" onClick={send} disabled={cool > 0 || busy} style={{ ...linkBtn, marginTop: 10, opacity: cool > 0 ? 0.5 : 1 }}>{t('otp_resend')}{cool > 0 ? ` (${cool})` : ''}</button>
          <div style={{ flex: 1, minHeight: 16 }} />
          <button type="button" onClick={verify} disabled={otp.length !== 6 || busy} style={btn(otp.length === 6 && !busy)}>{t('otp_verify')}</button>
        </>
      )}
    </>
  );
}
