'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { SimSelectScreen } from '../../components/PayTabs';
import BankKycForm from '../../components/BankKycForm';

export default function GovindBankApp() {
  const [simPh, setSimPh] = useState('');
  const [devId, setDevId] = useState('');
  const [ac, setAc] = useState(null);
  const [bTab, setBTab] = useState('Home');
  const [locked, setLocked] = useState(false);
  const [svc, setSvc] = useState('💵 Cash Deposit (ઘરે બેઠાં Govind Bank માં જમા)');
  const [amt, setAmt] = useState('');
  const [addr, setAddr] = useState('');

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

  if (!simPh) return <SimSelectScreen ph={simPh} setPh={setSimPh} onVerify={verifySim} />;
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 80, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}>
          <a href="/" style={{ color: '#fff', textDecoration: 'none' }}>← Govind Super-App</a>
          <span style={{ color: '#86EFAC' }}>🔒 Device Lock: {devId}</span>
        </p>
        <h3 style={{ margin: '6px 0 2px', fontSize: 17 }}>🏦 GOVIND BANK (0% SAVING A/C)</h3>
        <small style={{ color: '#BAE6FD' }}>1 Device + 1 SIM = 1 Account • RuPay ATM Card • Doorstep Banking</small>
      </header>

      <section style={{ padding: 12 }}>
        {!ac ? <BankKycForm simPh={simPh} devId={devId} onCreated={(row) => setAc(row)} /> : (
          <>
            <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', color: '#fff', padding: 14, borderRadius: 16, marginBottom: 12 }}>
              <small style={{ color: '#BFDBFE' }}>GOVIND BANK DIGITAL PASSBOOK</small><br />
              <b style={{ fontSize: 16, color: '#FACC15' }}>{ac.account_no} • IFSC: {ac.ifsc_code}</b><br />
              <span style={{ fontSize: 12 }}>Holder: <b>{ac.holder_name}</b> • PAN: {ac.pan_no}</span>
              <p style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: 8, borderRadius: 9, margin: '8px 0 0', fontSize: 12 }}>
                <span>Available: <b>₹{ac.balance}</b></span>
                <span>Sunday Payout: <b style={{ color: '#4ADE80' }}>₹{ac.sunday_pending || 0}</b></span>
              </p>
            </div>

            {bTab === 'Card' ? (
              <div style={{ background: '#0F172A', color: '#FACC15', padding: 14, borderRadius: 16, border: '2px solid #FACC15', marginBottom: 12 }}>
                <small style={{ color: '#94A3B8' }}>PLATINUM RUPAY DEBIT CARD</small>
                <h3 style={{ margin: '10px 0', letterSpacing: 2 }}>4591 •••• •••• {ac.account_no.slice(-4)}</h3>
                <small style={{ color: '#fff', display: 'block' }}>{ac.holder_name} • Valid Thru: 12/31 • CVV: ***</small>
                <small style={{ color: '#86EFAC', display: 'block', marginTop: 6 }}>📦 Courier Address: {ac.courier_address}</small>
                <button onClick={() => setLocked(!locked)} style={{ width: '100%', marginTop: 10, padding: 9, background: locked ? '#16A34A' : '#DC2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>{locked ? '🔓 Unlock / Unfreeze ATM Card' : '🔒 Instant Freeze / Block ATM Card'}</button>
              </div>
            ) : bTab === 'Passbook' ? (
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
                <b>📒 Digital Passbook &amp; KYC Details</b><br /><br />
                <b>Permanent Address:</b> {ac.permanent_address}<br />
                <b>Courier Address:</b> {ac.courier_address}<br />
                <b>Account Type:</b> 0% Zero-Balance Saving / Merchant A/C<br />
                <p style={{ background: '#F1F5F9', padding: 8, borderRadius: 8, marginTop: 8 }}>No transactions yet. All Sunday Merchant &amp; Saturday Delivery payouts appear here.</p>
              </div>
            ) : (
              <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
                <b style={{ color: '#1E3A8A', fontSize: 13 }}>🏠 Doorstep Govind Bank Agent (Home Service)</b>
                <select value={svc} onChange={(e) => setSvc(e.target.value)} style={{ ...inp, marginTop: 6, background: '#EFF6FF', fontWeight: 'bold' }}>
                  <option>💵 Cash Deposit (ઘરે બેઠાં Govind Bank માં જમા)</option>
                  <option>💸 Cash Withdrawal (ઘરે બેઠાં રોકડા ઉપાડો)</option>
                  <option>🔄 Daily Shop Cash Pickup (રોજ સાંજે દુકાનના પૈસા જમા)</option>
                  <option>💰 Apply Instant Govind Loan</option>
                </select>
                <input placeholder="Home / Shop Pickup Address *" value={addr} onChange={(e) => setAddr(e.target.value)} style={inp} />
                <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
                <a href={'https://wa.me' + encodeURIComponent(`🏦 GOVIND BANK DOORSTEP:\nA/C: ${ac.account_no} (${ac.holder_name})\nService: ${svc}\nAddress: ${addr || ac.courier_address}\nAmount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Book Govind Bank Agent Now →</a>
              </div>
            )}
          </>
        )}
      </section>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: '#fff', borderTop: '1px solid #CBD5E1', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '6px 0', textAlign: 'center', fontSize: 10.5 }}>
        {[['🏦', 'Home'], ['📒', 'Passbook'], ['💳', 'Card'], ['💠', 'Govind Pay']].map(([ic, lb]) => (
          <div key={lb} onClick={() => (lb === 'Govind Pay' ? (window.location.href = '/pay') : setBTab(lb))} style={{ fontWeight: bTab === lb ? 'bold' : 'normal', color: bTab === lb ? '#1D4ED8' : '#475569' }}>
            <span style={{ fontSize: 16 }}>{ic}</span><br />{lb}
          </div>
        ))}
      </nav>
    </main>
  );
}
