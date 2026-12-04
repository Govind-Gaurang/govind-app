'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GovindLogo from '../../components/GovindLogo';
import BankKycForm from '../../components/BankKycForm';

export default function GovindBankApp() {
  const [simPh, setSimPh] = useState('');
  const [sim1, setSim1] = useState('8401426326');
  const [sim2, setSim2] = useState('');
  const [selSim, setSelSim] = useState(1);
  const [devId, setDevId] = useState('');
  const [ac, setAc] = useState(null);
  const [view, setView] = useState('home');
  const [locked, setLocked] = useState(false);
  const [svc, setSvc] = useState('💵 Cash Deposit (ઘરે બેઠાં Govind Bank માં જમા)');
  const [amt, setAmt] = useState('');

  useEffect(() => {
    let d = localStorage.getItem('govind_device_id');
    if (!d) { d = 'DEV-' + Math.random().toString(36).slice(2, 10).toUpperCase(); localStorage.setItem('govind_device_id', d); }
    setDevId(d);
    const saved = localStorage.getItem('govind_bank_sim');
    if (saved) { setSimPh(saved); loadAc(saved, d); }
  }, []);

  async function loadAc(p, d) {
    const { data } = await supabase.from('govind_bank_accounts').select('*').or(`phone.eq.${p},device_id.eq.${d}`).maybeSingle();
    if (data) setAc(data);
  }

  function verifySim() {
    const num = selSim === 1 ? sim1 : sim2;
    if (num.trim().length < 10) return alert('❌ Enter valid 10-Digit SIM number!');
    localStorage.setItem('govind_bank_sim', num.trim());
    setSimPh(num.trim());
    loadAc(num.trim(), devId);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (!simPh) {
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#fff', padding: 16, fontFamily: 'sans-serif' }}>
        <a href="/" style={{ color: '#1E3A8A', textDecoration: 'none', fontSize: 12.5, fontWeight: 'bold', display: 'inline-block', marginBottom: 10 }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><GovindLogo size={32} /><b style={{ fontSize: 17, color: '#0F172A' }}>GOVIND BANK — SIM VERIFY</b></div>
        <p style={{ fontSize: 12, color: '#475569', marginBottom: 12 }}>Select which SIM in this phone is linked with your Bank Account (Bank-linked SIM must be inside this phone):</p>
        <div onClick={() => setSelSim(1)} style={{ border: selSim === 1 ? '2px solid #16A34A' : '1px solid #CBD5E1', borderRadius: 12, padding: 11, marginBottom: 8, background: selSim === 1 ? '#DCFCE7' : '#F8FAFC' }}>
          <b>📶 SIM 1 (Slot 1)</b><input type="tel" value={sim1} onChange={(e) => setSim1(e.target.value)} placeholder="SIM 1 Mobile Number" style={{ ...inp, marginTop: 5, marginBottom: 0, background: '#fff' }} />
        </div>
        <div onClick={() => setSelSim(2)} style={{ border: selSim === 2 ? '2px solid #16A34A' : '1px solid #CBD5E1', borderRadius: 12, padding: 11, marginBottom: 12, background: selSim === 2 ? '#DCFCE7' : '#F8FAFC' }}>
          <b>📶 SIM 2 (Slot 2)</b><input type="tel" value={sim2} onChange={(e) => setSim2(e.target.value)} placeholder="Enter SIM 2 Mobile Number (If using SIM 2)" style={{ ...inp, marginTop: 5, marginBottom: 0, background: '#fff' }} />
        </div>
        <button onClick={verifySim} style={{ width: '100%', padding: 12, background: '#1E3A8A', color: '#FACC15', border: 'none', borderRadius: 10, fontWeight: 'bold', fontSize: 13 }}>Verify SIM {selSim} &amp; Connect Bank A/C →</button>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}><a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Govind Home</a><span style={{ color: '#86EFAC' }}>🔒 {devId}</span></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><b style={{ fontSize: 16, color: '#FACC15' }}>GOVIND BANK (0% SAVING)</b><br /><small style={{ color: '#BAE6FD', fontSize: 10.5 }}>SIM Verified: +91 {simPh} • RuPay ATM Card</small></div>
        </div>
      </header>
      <section style={{ padding: 12 }}>
        {!ac ? <BankKycForm simPh={simPh} devId={devId} onCreated={(row) => setAc(row)} /> : (
          <>
            <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', color: '#fff', padding: 14, borderRadius: 16, marginBottom: 12 }}>
              <small style={{ color: '#BFDBFE' }}>0% ZERO-BALANCE ACCOUNT</small><br />
              <b style={{ fontSize: 16, color: '#FACC15' }}>{ac.account_no} • IFSC: {ac.ifsc_code}</b><br />
              <span style={{ fontSize: 12 }}>{ac.holder_name} • PAN: {ac.pan_no}</span>
              <p style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: 8, borderRadius: 9, margin: '8px 0 0', fontSize: 12 }}>
                <span>Balance: <b>₹{ac.balance}</b></span>
                <span>Sunday Payout: <b style={{ color: '#4ADE80' }}>₹{ac.sunday_pending || 0}</b></span>
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7, marginBottom: 12, textAlign: 'center', fontSize: 11 }}>
              {[['💳', 'ATM Card', () => setView('card')], ['📒', 'Passbook', () => setView('pass')], ['🏠', 'Bank Agent', () => setView('home')], ['💰', 'Govind Loan', () => setView('loan')], ['📈', 'Share Mkt', () => alert('📈 Govind Share Market Launching Soon!')], ['G', 'Govind Pay', () => (window.location.href = '/pay')]].map(([ic, lb, fn]) => (
                <div key={lb} onClick={fn} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10 }}><span style={{ fontSize: 20, display: 'block', fontWeight: 'bold' }}>{ic}</span><b>{lb}</b></div>
              ))}
            </div>
            {view === 'card' ? (
              <div style={{ background: '#0F172A', color: '#FACC15', padding: 14, borderRadius: 16, border: '2px solid #FACC15' }}>
                <small style={{ color: '#94A3B8' }}>GOVIND BANK RUPAY DEBIT CARD</small>
                <h3 style={{ margin: '8px 0', letterSpacing: 2 }}>4591 •••• •••• {ac.account_no.slice(-4)}</h3>
                <small style={{ color: '#fff', display: 'block' }}>{ac.holder_name} • Courier: {ac.courier_address}</small>
                <button onClick={() => setLocked(!locked)} style={{ width: '100%', marginTop: 10, padding: 9, background: locked ? '#16A34A' : '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>{locked ? '🔓 Unlock ATM Card' : '🔒 Freeze / Block ATM Card'}</button>
              </div>
            ) : view === 'pass' ? (
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
                <b>📒 Digital Passbook &amp; KYC</b><br /><br /><b>Permanent Address:</b> {ac.permanent_address}<br /><b>Courier Address:</b> {ac.courier_address}
              </div>
            ) : (
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
                <b>{view === 'loan' ? '💰 Apply Instant Govind Loan' : '🏠 Doorstep Govind Bank Agent'}</b>
                {view !== 'loan' ? <select value={svc} onChange={(e) => setSvc(e.target.value)} style={{ ...inp, marginTop: 6 }}><option>💵 Cash Deposit (ઘરે બેઠાં જમા)</option><option>💸 Cash Withdrawal (ઘરે બેઠાં ઉપાડ)</option><option>🔄 Daily Shop Cash Pickup</option></select> : null}
                <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={{ ...inp, marginTop: 6 }} />
                <a href={'https://wa.me' + encodeURIComponent(`🏦 GOVIND BANK:\nA/C: ${ac.account_no}\n${svc}\nAmount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit Request Now →</a>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
