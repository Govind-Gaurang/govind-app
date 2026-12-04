'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GovindLogo from '../../components/GovindLogo';
import { HEALTH_LANG } from '../../components/HealthLang';

export default function GovindHealth108Page() {
  const [st, setSt] = useState('GJ');
  const [tab, setTab] = useState('108');
  const [vType, setVType] = useState('amb');
  const [hospMode, setHospMode] = useState('nearest');
  const [hospName, setHospName] = useState('');
  const [symp, setSymp] = useState('fev');
  const [pType, setPType] = useState('Type 1: Individual Doctor / Nurse / Ambulance');
  const [payMode, setPayMode] = useState('upi199');
  const [utr, setUtr] = useState('');
  const [loc, setLoc] = useState('');
  const [gps, setGps] = useState('');
  const [ph, setPh] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    const p = localStorage.getItem('govind_phone');
    if (p) {
      setPh(p);
      supabase.from('user_profiles').select('pincode').eq('phone', p).maybeSingle().then(({ data }) => {
        const pin = String(data?.pincode || '');
        if (/^(36|37|38|39)/.test(pin)) setSt('GJ');
        else if (/^(40|41|42|43|44)/.test(pin)) setSt('MH');
        else if (pin) setSt('HI');
      });
    }
  }, []);

  const L = HEALTH_LANG[st];

  function useLocation() {
    navigator.geolocation?.getCurrentPosition(async (p) => {
      setGps(`https://google.com{p.coords.latitude},${p.coords.longitude}`);
      const d = await (await fetch(`https://openstreetmap.org{p.coords.latitude}&lon=${p.coords.longitude}`)).json();
      const s = (d.address?.state || '').toLowerCase();
      setSt(s.includes('maharashtra') ? 'MH' : s.includes('gujarat') ? 'GJ' : 'HI');
      if (d.display_name) setLoc(d.display_name.split(',').slice(0, 4).join(','));
    }, () => alert('📍 Allow GPS or enter address manually.'));
  }

  function dispatchNow(e) {
    e.preventDefault();
    if (payMode === 'upi199' && utr.trim().length < 6) return alert('💳 Pay ₹199 Token & enter UTR!');
    const target = tab === '108' ? (hospMode === 'nearest' ? 'Auto Nearest Hospital (GPS)' : hospName) : L[symp];
    const payTxt = payMode === 'upi199' ? `₹199 Paid (UTR: ${utr})` : 'Critical Cash on Arrival';
    setDone({ id: 'GVND-' + Math.floor(100 + Math.random() * 900), service: tab === '108' ? L[vType] : 'Home Dr/Nurse', detail: target, payTxt });
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FEF2F2', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#7F1D1D,#DC2626)', color: '#fff', padding: 13, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}>
          <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Home</a>
          <span style={{ display: 'flex', gap: 3 }}>{[['GJ', 'EN+ગુજ'], ['MH', 'EN+मराठी'], ['HI', 'EN+हिंदी']].map(([k, lb]) => <span key={k} onClick={() => setSt(k)} style={{ background: st === k ? '#FACC15' : 'rgba(255,255,255,0.2)', color: st === k ? '#111' : '#fff', padding: '2px 5px', borderRadius: 7, fontWeight: 'bold', fontSize: 9.5 }}>{lb}</span>)}</span>
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7 }}>
          <GovindLogo size={30} />
          <div><b style={{ fontSize: 15, color: '#FEF08A' }}>🏥 GOVIND 108, DR &amp; NURSE</b><br /><small style={{ color: '#FECACA', fontSize: 9.5 }}>EN + {L.tag} • ₹199 Token (Adjusted in Bill)</small></div>
        </div>
      </header>
      <section style={{ padding: 11 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 9 }}>
          {[['108', '🚑 108 Van'], ['dr', '🩺 Home Dr/Nurse'], ['join', '🤝 Contract']].map(([k, l]) => (
            <span key={k} onClick={() => { setTab(k); setDone(null); }} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#DC2626' : '#fff', color: tab === k ? '#fff' : '#111', border: '1.5px solid #DC2626' }}>{l}</span>
          ))}
        </div>
        {done ? (
          <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ color: '#14532D', fontSize: 14 }}>✅ ASSIGNED ({done.id})</b>
            <p style={{ margin: '5px 0' }}>{done.service} • {done.detail}<br />Payment: {done.payTxt}</p>
            <a href={'https://wa.me' + encodeURIComponent(`🏥 ${done.id}\n${done.service}\n${done.detail}\n${done.payTxt}\nPh: ${ph}\nLoc: ${loc}\nGPS: ${gps}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Share Live Pin &amp; Call Driver →</a>
          </div>
        ) : tab === 'join' ? (
          <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 12 }}>
            <b>🤝 Contract Healthcare Registration:</b>
            <select value={pType} onChange={(e) => setPType(e.target.value)} style={{ ...inp, marginTop: 6 }}><option>Type 1: Individual Doctor / Nurse / Ambulance</option><option>Type 2: Hospital / Nursing Bureau / Agency</option></select>
            <input placeholder="Doctor / Agency Name *" value={hospName} onChange={(e) => setHospName(e.target.value)} style={inp} />
            <input placeholder="City / Pincode *" value={loc} onChange={(e) => setLoc(e.target.value)} style={inp} />
            <input type="tel" placeholder="10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`🤝 CONTRACT:\n${pType}\n${hospName}\n${loc}\n${ph}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit Contract Form →</a>
          </div>
        ) : (
          <form onSubmit={dispatchNow} style={{ background: '#fff', border: '1.5px solid #DC2626', borderRadius: 12, padding: 11, fontSize: 12 }}>
            {tab === '108' ? (
              <>
                <select value={vType} onChange={(e) => setVType(e.target.value)} style={inp}><option value="car">🩺 {L.car}</option><option value="amb">🚑 {L.amb}</option><option value="icu">🏥 {L.icu}</option></select>
                <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: '0 0 6px' }}>
                  <span onClick={() => setHospMode('nearest')} style={{ padding: 7, borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: hospMode === 'nearest' ? '#DC2626' : '#F8FAFC', color: hospMode === 'nearest' ? '#fff' : '#111', border: '1px solid #DC2626' }}>📍 Nearest Hospital</span>
                  <span onClick={() => setHospMode('custom')} style={{ padding: 7, borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: hospMode === 'custom' ? '#DC2626' : '#F8FAFC', color: hospMode === 'custom' ? '#fff' : '#111', border: '1px solid #DC2626' }}>🏥 Chosen Hospital</span>
                </p>
                {hospMode === 'custom' ? <input placeholder="Hospital Name *" value={hospName} onChange={(e) => setHospName(e.target.value)} required style={inp} /> : null}
              </>
            ) : (
              <select value={symp} onChange={(e) => setSymp(e.target.value)} style={inp}><option value="fev">🤒 {L.fev}</option><option value="head">🤕 {L.head}</option><option value="stom">🤢 {L.stom}</option><option value="nrs">💉 {L.nrs}</option><option value="preg">🤰 {L.preg}</option></select>
            )}
            <button type="button" onClick={useLocation} style={{ width: '100%', padding: 8, marginBottom: 6, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #3B82F6', borderRadius: 8, fontWeight: 'bold' }}>📍 Use My Current Location</button>
            <input placeholder="Address / Landmark *" value={loc} onChange={(e) => setLoc(e.target.value)} required style={inp} />
            <input type="tel" maxLength={10} placeholder="Patient 10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} required style={inp} />
            <select value={payMode} onChange={(e) => setPayMode(e.target.value)} style={{ ...inp, background: '#FEF9C3', fontWeight: 'bold' }}><option value="upi199">💳 ₹199 Token (Adjusted in Final Bill)</option><option value="cash">🚨 Critical Emergency (Cash on Arrival)</option></select>
            {payMode === 'upi199' ? <><a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=199&cu=INR&tn=Govind108" style={{ display: 'block', padding: 8, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>⚡ Pay ₹199 Token →</a><input placeholder="12-Digit UTR No *" value={utr} onChange={(e) => setUtr(e.target.value)} required style={inp} /></> : null}
            <button type="submit" style={{ width: '100%', padding: 10, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>🚨 Confirm &amp; Dispatch Now →</button>
          </form>
        )}
      </section>
    </main>
  );
}
