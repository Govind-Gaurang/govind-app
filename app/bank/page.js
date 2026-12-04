'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GovindLogo from '../../components/GovindLogo';
import BankKycForm from '../../components/BankKycForm';

export default function GovindBankApp() {
  const [simPh, setSimPh] = useState('');
  const [inPh, setInPh] = useState('8401426326');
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

  function verifySim(num) {
    localStorage.setItem('govind_bank_sim', num);
    setSimPh(num);
    loadAc(num, devId);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (!simPh) {
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#fff', padding: 18, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <a href="/" style={{ textDecoration: 'none', fontSize: 20, fontWeight: 'bold', color: '#0F172A' }}>←</a>
          <GovindLogo size={32} />
          <b style={{ fontSize: 17, color: '#0F172A' }}>GOVIND BANK SECURITY</b>
        </div>
        <p style={{ fontSize: 12, color: '#475569' }}>Select SIM Card to verify (1 Mobile + 1 SIM = Strictly 1 Bank A/C):</p>
        {[['📶 SIM 1 (Primary)', inPh], ['📶 SIM 2 (Secondary)', '']].map(([lbl, num]) => (
          <div key={lbl} onClick={() => num && verifySim(num)} style={{ border: '2px solid #1E3A8A', borderRadius: 12, padding: 12, marginBottom: 8, background: '#EFF6FF' }}>
            <b style={{ color: '#1E3A8A' }}>{lbl}</b><br /><small>{num ? `+91 ${num} (Auto-Detected)` : 'Enter SIM 2 below'}</small>
          </div>
        ))}
        <input type="tel" placeholder="Enter 10-Digit SIM Mobile *" value={inPh} onChange={(e) => setInPh(e.target.value)} style={inp} />
        <button onClick={() => inPh.length >= 10 && verifySim(inPh)} style={{ width: '100%', padding: 11, background: '#1E3A8A', color: '#FACC15', border: 'none', borderRadius: 10, fontWeight: 'bold' }}>Verify SIM &amp; Open Govind Bank →</button>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 40, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}><a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontWeight: 'bold' }}>← Govind Home</a><span style={{ color: '#86EFAC' }}>🔒 {devId}</span></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><b style={{ fontSize: 16, color: '#FACC15' }}>GOVIND BANK (0% SAVING)</b><br /><small style={{ color: '#BAE6FD', fontSize: 10.5 }}>Digital Bank • RuPay ATM Card • Doorstep Agent</small></div>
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
                <div key={lb} onClick={fn} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10 }}>
                  <span style={{ fontSize: 20, display: 'block', fontWeight: 'bold' }}>{ic}</span><b>{lb}</b>
                </div>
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
                <b>📒 Digital Passbook &amp; KYC</b><br /><br />
                <b>Permanent Address:</b> {ac.permanent_address}<br />
                <b>Courier Address:</b> {ac.courier_address}<br />
                <p style={{ background: '#F1F5F9', padding: 8, borderRadius: 8, marginTop: 8 }}>No transactions yet. All Sunday payouts appear here.</p>
              </div>
            ) : (
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
                <b>{view === 'loan' ? '💰 Apply Instant Govind Loan' : '🏠 Doorstep Govind Bank Agent'}</b>
                {view !== 'loan' ? <select value={svc} onChange={(e) => setSvc(e.target.value)} style={{ ...inp, marginTop: 6 }}><option>💵 Cash Deposit (ઘરે બેઠાં જમા)</option><option>💸 Cash Withdrawal (ઘરે બેઠાં ઉપાડ)</option><option>🔄 Daily Shop Cash Pickup</option></select> : null}
                <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={{ ...inp, marginTop: 6 }} />
                <a href={'https://wa.me' + encodeURIComponent(`🏦 GOVIND BANK (${view.toUpperCase()}):\nA/C: ${ac.account_no} (${ac.holder_name})\n${svc}\nAmount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit Request Now →</a>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
