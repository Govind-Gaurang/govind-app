'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/captain/browser';
import { btn, inputStyle, linkBtn, cardStyle, ErrorText, H1, GREY, INK, Y } from './ui';

const TEST_OWNER = '8401426326';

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

export function AuthStep({ t, wa, setWa, onDone, onTestSkip }) {
  const [mode, setMode] = useState('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState('input');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cool, setCool] = useState(0);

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

          <ErrorText>{err}</ErrorText>
          <div style={{ flex: 1, minHeight: 16 }} />
          <button type="button" onClick={sendOtp} disabled={!canSend || busy} style={btn(canSend && !busy)}>{t('otp_send')}</button>

          <button type="button" onClick={googleLogin} disabled={busy} style={{ ...cardStyle, marginTop: 10, width: '100%', padding: '13px 16px', fontWeight: 800, fontSize: 15, color: INK, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, borderColor: '#CBD5E1', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <GoogleGIcon />
            <span>{t('google_btn')}</span>
          </button>

          {mode === 'phone' && isOwnerTest && (
            <button type="button" onClick={() => onTestSkip(phone)} style={{ marginTop: 10, width: '100%', padding: 12, borderRadius: 12, border: '1.5px dashed #16A34A', background: '#F0FDF4', color: '#15803D', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}>
              ⚡ Skip &amp; Continue →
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
