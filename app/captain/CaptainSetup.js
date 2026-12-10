'use client';

import { useState } from 'react';
import { getSupa, capApi } from '../../lib/partner/client';

const box = { background: '#fff', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', marginBottom: 12 };
const inp = { width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 15, marginTop: 6 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 14, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 15, marginTop: 10 });

export default function CaptainSetup({ step, setStep, gps, onDetectGps, driver, docs, onRefresh }) {
  const [lang, setLang] = useState(driver?.lang || 'gu');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [city, setCity] = useState(driver?.city || gps.city || 'Bhavnagar');
  const [veh, setVeh] = useState(driver?.vehicle_type || 'bike');
  const [fuel, setFuel] = useState(driver?.fuel_type || 'petrol');
  const [vehNo, setVehNo] = useState(driver?.vehicle_number || '');
  const [fullName, setFullName] = useState(driver?.full_name || '');
  const [dlNo, setDlNo] = useState('');
  const [panNo, setPanNo] = useState('');
  const [upi, setUpi] = useState(driver?.upi_id || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const docSet = new Set((docs || []).map((d) => d.doc_type));

  async function sendOtp() {
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) return setErr('Enter valid 10-digit mobile number.');
    setBusy(true); setErr('');
    try {
      const { error } = await getSupa().auth.signInWithOtp({ phone: '+91' + clean });
      if (error) throw error;
      setOtpSent(true);
      setMsg('OTP sent to +91 ' + clean);
    } catch (e) {
      setErr(e.message || 'Could not send OTP.');
    } finally { setBusy(false); }
  }

  async function verifyOtp() {
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (otp.trim().length < 4) return setErr('Enter OTP.');
    setBusy(true); setErr('');
    try {
      const { error } = await getSupa().auth.verifyOtp({ phone: '+91' + clean, token: otp.trim(), type: 'sms' });
      if (error) throw error;
      await capApi('/api/partner/profile', { method: 'POST', body: JSON.stringify({ lang, referral_code: refCode }) });
      await onRefresh();
      setStep(5);
    } catch (e) {
      setErr(e.message || 'Invalid OTP.');
    } finally { setBusy(false); }
  }

  async function saveCity() {
    setBusy(true); setErr('');
    try {
      await capApi('/api/partner/profile', { method: 'POST', body: JSON.stringify({ city }) });
      await onRefresh();
      setStep(6);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function saveVehicle() {
    setBusy(true); setErr('');
    try {
      await capApi('/api/partner/profile', { method: 'POST', body: JSON.stringify({ vehicle_type: veh, fuel_type: fuel, vehicle_number: vehNo }) });
      await onRefresh();
      setStep(8);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function uploadDoc(docType, file, extra = {}) {
    if (!file) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      const s = await capApi('/api/partner/docs/sign', { method: 'POST', body: JSON.stringify({ docType }) });
      const up = await getSupa().storage.from('driver-docs').uploadToSignedUrl(s.path, s.token, file);
      if (up.error) throw up.error;
      await capApi('/api/partner/docs/submit', { method: 'POST', body: JSON.stringify({ docType, path: s.path, ...extra }) });
      await onRefresh();
      setMsg(docType.toUpperCase() + ' uploaded!');
    } catch (e) { setErr(e.message || 'Upload failed.'); } finally { setBusy(false); }
  }

  async function saveNameAndUpi() {
    setBusy(true); setErr(''); setMsg('');
    try {
      if (fullName.trim().length >= 3) {
        await capApi('/api/partner/profile', { method: 'POST', body: JSON.stringify({ full_name: fullName }) });
      }
      await capApi('/api/partner/upi', { method: 'POST', body: JSON.stringify({ upi }) });
      await onRefresh();
      setMsg('UPI ID & Name verified!');
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div style={{ padding: 14 }}>
      {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err}</p>}
      {msg && <p style={{ background: '#F0FDF4', color: '#15803D', padding: 10, borderRadius: 12, fontSize: 13 }}>{msg}</p>}

      {step === 1 && (
        <div style={box}>
          <b style={{ fontSize: 18 }}>1. Enable Live Location</b>
          <p style={{ fontSize: 13, color: '#475569', margin: '6px 0' }}>We detect your city to show nearby high-earning rides.</p>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#15803D' }}>Detected: {gps.city || 'Detecting…'}</p>
          <button type="button" onClick={onDetectGps} style={btn('#F1F5F9', '#0F172A')}>Refresh GPS</button>
          <button type="button" onClick={() => setStep(2)} style={btn()}>Allow & Continue →</button>
        </div>
      )}

      {step === 2 && (
        <div style={box}>
          <b style={{ fontSize: 18 }}>2. Select Language / ભાષા પસંદ કરો</b>
          <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
            {new Array({ id: 'gu', label: 'ગુજરાતી (Gujarati)' }, { id: 'hi', label: 'हिन्दी (Hindi)' }, { id: 'en', label: 'English' }).map((l) => (
              <button key={l.id} type="button" onClick={() => setLang(l.id)} style={{ padding: 14, borderRadius: 12, border: lang === l.id ? '2px solid #0F172A' : '1px solid #CBD5E1', background: lang === l.id ? '#FEFCE8' : '#fff', fontWeight: 800, textAlign: 'left' }}>{l.label}</button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(3)} style={btn()}>Continue →</button>
        </div>
      )}

      {step === 3 && (
        <div style={box}>
          <b style={{ fontSize: 20 }}>Welcome to Govind Captain</b>
          <p style={{ fontSize: 13.5, color: '#475569', margin: '8px 0' }}>Keep 100% of your fare with ₹25/day or ₹499/month 0% commission pass — or work on 7% pay-per-ride.</p>
          <button type="button" onClick={() => setStep(4)} style={btn()}>Start Driving / ડ્રાઇવિંગ શરૂ કરો →</button>
          <a href="/rider" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: 13, fontWeight: 700, color: '#2563EB' }}>Customer? Book a Ride →</a>
        </div>
      )}

      {step === 4 && (
        <div style={box}>
          <b style={{ fontSize: 18 }}>4. Mobile Number & OTP</b>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" inputMode="numeric" style={inp} />
          <input value={refCode} onChange={(e) => setRefCode(e.target.value)} placeholder="Referral Code (Optional)" style={inp} />
          {!otpSent ? (
            <button type="button" disabled={busy} onClick={sendOtp} style={btn()}>{busy ? 'Sending…' : 'Send OTP'}</button>
          ) : (
            <>
              <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" inputMode="numeric" style={inp} />
              <button type="button" disabled={busy} onClick={verifyOtp} style={btn()}>{busy ? 'Verifying…' : 'Verify & Continue →'}</button>
            </>
          )}
        </div>
      )}

      {step === 5 && (
        <div style={box}>
          <b style={{ fontSize: 18 }}>5. Confirm Your City</b>
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Your City (e.g. Bhavnagar)" style={inp} />
          <button type="button" disabled={busy} onClick={saveCity} style={btn()}>{busy ? 'Saving…' : 'Confirm City →'}</button>
        </div>
      )}

      {step === 6 && (
        <div style={box}>
          <b style={{ fontSize: 18 }}>6. Choose Vehicle & Details</b>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            {new Array({ id: 'bike', label: '🏍️ Bike' }, { id: 'auto', label: '🛺 Auto' }, { id: 'cab', label: '🚕 Cab' }).map((v) => (
              <button key={v.id} type="button" onClick={() => setVeh(v.id)} style={{ flex: 1, padding: 12, borderRadius: 12, border: veh === v.id ? '2px solid #0F172A' : '1px solid #CBD5E1', background: veh === v.id ? '#FACC15' : '#fff', fontWeight: 800 }}>{v.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {new Array('petrol', 'cng', 'diesel', 'electric').map((f) => (
              <button key={f} type="button" onClick={() => setFuel(f)} style={{ flex: 1, padding: 8, borderRadius: 10, border: fuel === f ? '2px solid #0F172A' : '1px solid #CBD5E1', background: fuel === f ? '#E2E8F0' : '#fff', fontSize: 12, fontWeight: 700 }}>{f.toUpperCase()}</button>
            ))}
          </div>
          <input value={vehNo} onChange={(e) => setVehNo(e.target.value)} placeholder="Vehicle No (e.g. GJ04AB1234)" style={inp} />
          <button type="button" disabled={busy} onClick={saveVehicle} style={btn()}>{busy ? 'Saving…' : 'Save Vehicle →'}</button>
        </div>
      )}

      {step === 8 && (
        <div>
          <div style={box}>
            <b style={{ fontSize: 17 }}>8. KYC Documents & Mandatory UPI ID</b>
            <p style={{ fontSize: 12.5, color: '#B45309', margin: '4px 0 10px' }}>All documents & your UPI ID are mandatory before going online.</p>

            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginTop: 8 }}>Full Name & Mandatory UPI ID (for direct customer payments)</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your Full Name" style={inp} />
            <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="Your UPI ID (e.g. name@ybl)" style={inp} />
            <button type="button" disabled={busy} onClick={saveNameAndUpi} style={btn('#16A34A', '#fff')}>{driver?.upi_verified ? '✅ UPI Verified (' + driver.upi_id + ')' : 'Verify & Save UPI ID'}</button>
          </div>

          <div style={box}>
            <b style={{ fontSize: 14 }}>Upload Required Photos</b>
            <div style={{ display: 'grid', gap: 10, marginTop: 10, fontSize: 13 }}>
              <div>
                <b>{docSet.has('rc_front') ? '✅' : '⬜'} RC Book Front (or Road Tax)</b>
                <input type="file" accept="image/*" onChange={(e) => uploadDoc('rc_front', e.target.files?.[0])} />
              </div>
              <div>
                <b>{docSet.has('rc_back') ? '✅' : '⬜'} RC Book Back</b>
                <input type="file" accept="image/*" onChange={(e) => uploadDoc('rc_back', e.target.files?.[0])} />
              </div>
              <div>
                <b>{docSet.has('dl') ? '✅' : '⬜'} Driving Licence</b>
                <input value={dlNo} onChange={(e) => setDlNo(e.target.value)} placeholder="DL Number (e.g. GJ0420150012345)" style={{ ...inp, marginBottom: 4 }} />
                <input type="file" accept="image/*" onChange={(e) => uploadDoc('dl', e.target.files?.[0], { number: dlNo })} />
              </div>
              <div>
                <b>{docSet.has('id_proof') ? '✅' : '⬜'} PAN Card</b>
                <input value={panNo} onChange={(e) => setPanNo(e.target.value)} placeholder="PAN Number (e.g. ABCDE1234F)" style={{ ...inp, marginBottom: 4 }} />
                <input type="file" accept="image/*" onChange={(e) => uploadDoc('id_proof', e.target.files?.[0], { idKind: 'pan', number: panNo })} />
              </div>
              <div>
                <b>{docSet.has('selfie') ? '✅' : '⬜'} Captain Selfie Photo</b>
                <input type="file" accept="image/*" capture="user" onChange={(e) => uploadDoc('selfie', e.target.files?.[0])} />
              </div>
            </div>
          </div>

          <div style={box}>
            <b style={{ fontSize: 14 }}>App Permissions Checklist</b>
            <p style={{ fontSize: 12, color: '#475569', margin: '4px 0' }}>• Battery: Unrestricted • Display over other apps: Allowed • GPS: Always Allow</p>
            <button type="button" onClick={() => setStep(9)} style={btn()}>Go to Captain Dashboard →</button>
          </div>
        </div>
      )}
    </div>
  );
}
