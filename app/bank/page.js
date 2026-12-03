'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function GovindBankPage() {
  const [tab, setTab] = useState('bank');
  const [svc, setSvc] = useState('💵 Cash Deposit (ઘરેથી કોઈ પણ બેંકમાં જમા)');
  const [name, setName] = useState('');
  const [ph, setPh] = useState('');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [addr, setAddr] = useState('');
  const [mpin, setMpin] = useState('');
  const [amt, setAmt] = useState('');
  const [ac, setAc] = useState(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = window.location.search;
    if (q.includes('t=fuel')) setTab('fuel');
    else if (q.includes('t=pay')) setTab('pay');
    else if (q.includes('t=loan')) setTab('loan');
  }, []);

  async function openGovindBank(e) {
    e.preventDefault();
    if (mpin.length !== 4) return alert('🔐 Set a 4-Digit Secret MPIN for Bank Security!');
    const account_no = 'GVND000' + Math.floor(100000 + Math.random() * 900000);
    const row = { account_no, ifsc_code: 'GVND0000101', holder_name: name, phone: ph, pan_no: pan.toUpperCase(), aadhaar_last4: aadhaar.slice(-4), courier_address: addr, mpin, balance: 0 };
    await supabase.from('govind_bank_accounts').insert([row]);
    setAc(row);
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🏦 GOVIND BANK, PAY, LOAN &amp; FUEL</h3>
        <small style={{ color: '#BAE6FD' }}>0% Min Balance • RuPay ATM Card • 4-Digit MPIN • Sunday Auto-Split</small>
      </header>
      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 10 }}>
          {[['bank', '🏦 Bank/ATM'], ['pay', '💳 Govind Pay'], ['loan', '💰 Loan'], ['fuel', '⛽ Fuel']].map(([k, l]) => (
            <span key={k} onClick={() => setTab(k)} style={{ padding: '8px 2px', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#fff', color: tab === k ? '#FACC15' : '#111', border: '1.5px solid #1E3A8A' }}>{l}</span>
          ))}
        </div>

        {tab === 'bank' ? (
          <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 12 }}>
            <b style={{ fontSize: 13, color: '#166534' }}>💳 Open 0% Govind Bank A/C + RuPay ATM Card</b>
            {ac ? (
              <div style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 11, marginTop: 6, border: '2px solid #FACC15' }}>
                <small style={{ color: '#94A3B8' }}>GOVIND BANK PLATINUM RUPAY CARD</small><br />
                <b style={{ fontSize: 15, display: 'block', margin: '4px 0' }}>{ac.account_no} • IFSC: {ac.ifsc_code}</b>
                <small style={{ color: '#fff' }}>Holder: {ac.holder_name} • Sunday Payout: ₹0.00</small><br />
                <small style={{ color: '#86EFAC' }}>📦 ATM Card &amp; QR Courier to: {ac.courier_address}</small>
                <p style={{ margin: '8px 0 0' }}><span onClick={() => setLocked(!locked)} style={{ background: locked ? '#16A34A' : '#DC2626', color: '#fff', padding: '5px 10px', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>{locked ? '🔓 Unlock ATM Card' : '🔒 Instant Freeze / Block Card'}</span></p>
              </div>
            ) : (
              <form onSubmit={openGovindBank} style={{ marginTop: 6 }}>
                <input placeholder="Full Name (As per PAN Card) *" value={name} onChange={(e) => setName(e.target.value)} required style={inp} />
                <input type="tel" placeholder="10-Digit Aadhaar-Linked Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} required style={inp} />
                <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
                  <input placeholder="PAN (ABCDE1234F) *" value={pan} onChange={(e) => setPan(e.target.value)} required style={inp} />
                  <input type="number" placeholder="Aadhaar Last 4 *" value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} required style={inp} />
                </p>
                <input placeholder="Full Courier Address + Pincode (For ATM Card & QR) *" value={addr} onChange={(e) => setAddr(e.target.value)} required style={inp} />
                <input type="password" maxLength={4} placeholder="Set 4-Digit Secret MPIN (Security) *" value={mpin} onChange={(e) => setMpin(e.target.value)} required style={inp} />
                <button type="submit" style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Activate Govind Bank A/C &amp; Order ATM Card →</button>
              </form>
            )}

            <hr style={{ margin: '10px 0', border: '0.5px solid #CBD5E1' }} />
            <b style={{ color: '#1E3A8A' }}>🏠 Doorstep All-Bank Agent (Home Service)</b>
            <select value={svc} onChange={(e) => setSvc(e.target.value)} style={{ ...inp, marginTop: 5, background: '#EFF6FF' }}>
              <option>💵 Cash Deposit (ઘરેથી કોઈ પણ બેંકમાં જમા)</option>
              <option>💸 Cash Withdrawal (ઘરે બેઠાં આધારથી ઉપાડ)</option>
              <option>🔄 Daily Shop Cash Pickup (સાંજે દુકાનના પૈસા જમા)</option>
              <option>🔒 Instant Account / ATM Card Block</option>
            </select>
            <input type="number" placeholder="Cash Amount ₹" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`🏦 GOVIND DOORSTEP BANK:\n${svc}\nName: ${name}\nPhone: ${ph}\nAmount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Call Govind Home Bank Agent →</a>
          </div>
        ) : null}

        {tab === 'pay' ? (
          <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>💳 Govind Pay — Scan QR, Send Money &amp; Bills</b>
            <input placeholder="Enter UPI ID / Mobile / Consumer No *" value={ph} onChange={(e) => setPh(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input type="number" placeholder="Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={`upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${amt || 100}&cu=INR&tn=Govind%20Pay`} style={{ display: 'block', padding: 10, background: '#0284C7', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Pay Now &amp; Earn Cashback →</a>
          </div>
        ) : null}

        {tab === 'loan' ? (
          <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>💰 Govind Instant Loan Center (Personal • Business • Gold • EMI)</b>
            <input placeholder="Applicant Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input type="number" placeholder="Required Loan Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`💰 GOVIND LOAN:\nName: ${name}\nPhone: ${ph}\nLoan: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Check Loan Eligibility →</a>
          </div>
        ) : null}

        {tab === 'fuel' ? (
          <div style={{ background: '#FEF9C3', border: '2px solid #EAB308', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>⛽ Govind Petroleum — 1–2L Emergency Fuel SOS &amp; Bulk Diesel</b>
            <input placeholder="Your Location / Landmark *" value={name} onChange={(e) => setName(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input placeholder="Fuel Type & Litres (e.g. 2L Petrol / 200L Diesel) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`⛽ GOVIND PETROLEUM SOS:\nLocation: ${name}\nFuel: ${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🚨 Order Fuel Delivery Now →</a>
          </div>
        ) : null}
      </section>
    </main>
  );
}
