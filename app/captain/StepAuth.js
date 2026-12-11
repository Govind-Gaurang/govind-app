'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/captain/browser';
import { btn, inputStyle, linkBtn, cardStyle, ErrorText, H1, GREY, INK, Y } from './ui';

const TEST_OWNER = '8401426326';

export function AuthStep({ t, wa, setWa, referral, setReferral, onDone, onTestSkip }) {
  const [mode, setMode] = useState('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState('input');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cool, setCool] = useState(0);
  const [showRef, setShowRef] = useState(!!referral);

  const phoneValid = /^[6-9][0-9]{9}$/.test(phone);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isOwnerTest = phone === TEST_OWNER;

  useEffect(() => {
    if (cool <= 0) return;
    const id = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cool]);

  async function sendOtp() {
    if (busy) return;
    setBusy(true);
    setErr('');
    const res = mode === 'email'
      ? await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase() })
      : await supabase.auth.signInWithOtp({ phone: `+91${phone}` });
    setBusy(false);
    if (res.error) return setErr(res.error.message || 'Could not send OTP.');
    setStage('otp');
    setOtp('');
    setCool(30);
  }

  async function verifyOtp() {
    if (otp.length < 6 || busy) return;
    setBusy(true);
    setErr('');
    const res = mode === 'email'
      ? await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: otp, type: 'email' })
      : await supabase.auth.verifyOtp({ phone: `+91${phone}`, token: otp, type: 'sms' });
    setBusy(false);
    if (res.error) return setErr(res.error.message || 'Invalid OTP.');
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

  const canSend = mode === 'email' ? emailValid : phoneValid;

  return (
    <>
      <H1>{stage === 'input' ? (mode === 'email' ? 'Login with Email OTP (Free)' : t('ph_t')) : t('otp_t')}</H1>

      {stage === 'input' ? (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button type="button" onClick={() => { setMode('email'); setErr(''); }} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1.5px solid ${mode === 'email' ? INK : '#CBD5E1'}`, background: mode === 'email' ? Y : '#fff', fontWeight: 800, fontSize: 13 }}>✉️ Email OTP (Free)</button>
            <button type="button" onClick={() => { setMode('phone'); setErr(''); }} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1.5px solid ${mode === 'phone' ? INK : '#CBD5E1'}`, background: mode === 'phone' ? Y : '#fff', fontWeight: 800, fontSize: 13 }}>📱 Mobile +91</button>
          </div>

          {mode === 'email' ? (
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="captain@gmail.com" style={inputStyle} />
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ ...inputStyle, width: 70, textAlign: 'center', fontWeight: 700 }}>+91</div>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="9876543210" style={inputStyle} />
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 6px', fontSize: 14 }}>
            <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} style={{ width: 20, height: 20 }} />
            {t('wa')}
          </label>
          <button type="button" onClick={() => setShowRef((v) => !v)} style={linkBtn}>{t('ref_q')}</button>
          {showRef && <input value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12))} placeholder={t('ref_ph')} style={{ ...inputStyle, marginTop: 6 }} />}
          <ErrorText>{err}</ErrorText>
          <div style={{ flex: 1, minHeight: 16 }} />
          <button type="button" onClick={sendOtp} disabled={!canSend || busy} style={btn(canSend && !busy)}>{t('otp_send')}</button>

          <button type="button" onClick={googleLogin} disabled={busy} style={{ ...cardStyle, marginTop: 10, width: '100%', padding: 14, fontWeight: 800, fontSize: 15, color: INK, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span>🔵</span> {t('google_btn')}
          </button>

          {mode === 'phone' && isOwnerTest && (
            <button type="button" onClick={() => onTestSkip(phone)} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
              ⚡ Skip & Continue →
            </button>
          )}
        </>
      ) : (
        <>
          <p style={{ color: GREY, fontSize: 14 }}>{mode === 'email' ? email : `+91 ${phone}`}</p>
          <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))} inputMode="numeric" placeholder="••••••" style={{ ...inputStyle, textAlign: 'center', fontSize: 24, letterSpacing: 8, fontWeight: 800 }} />
          <ErrorText>{err}</ErrorText>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <button type="button" onClick={() => setStage('input')} style={linkBtn}>← Change</button>
            <button type="button" onClick={sendOtp} disabled={cool > 0 || busy} style={{ ...linkBtn, opacity: cool > 0 ? 0.5 : 1 }}>{t('otp_resend')}{cool > 0 ? ` (${cool})` : ''}</button>
          </div>
          <div style={{ flex: 1, minHeight: 16 }} />
          <button type="button" onClick={verifyOtp} disabled={otp.length < 6 || busy} style={btn(otp.length >= 6 && !busy)}>{t('otp_verify')}</button>
        </>
      )}
    </>
  );
}
