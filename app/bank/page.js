'use client';
import { useState } from 'react';

export default function GovindBankPage() {
  const [tab, setTab] = useState('bank');
  const [name, setName] = useState('');
  const [ph, setPh] = useState('');
  const [amt, setAmt] = useState('');
  const [acNo, setAcNo] = useState('');

  function openGovindBank(e) {
    e.preventDefault();
    const num = 'GVND000' + Math.floor(100000 + Math.random() * 900000);
    setAcNo(num);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#FACC15', padding: 14, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back to Govind Home</a>
        <h3 style={{ margin: '6px 0 2px', fontSize: 16 }}>🏦 GOVIND BANK, PAY, LOAN &amp; FUEL</h3>
        <small style={{ color: '#BAE6FD' }}>Zero-Balance Merchant Bank • Instant Loans • UPI Bills • 24×7 Fuel SOS</small>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 10 }}>
          {[['bank', '🏦 Bank'], ['pay', '💳 Pay/Bills'], ['loan', '💰 Loan'], ['fuel', '⛽ Fuel']].map(([k, l]) => (
            <span key={k} onClick={() => setTab(k)} style={{ padding: '8px 2px', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#1E3A8A' : '#fff', color: tab === k ? '#FACC15' : '#111', border: '1.5px solid #1E3A8A' }}>{l}</span>
          ))}
        </div>

        {tab === 'bank' ? (
          <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ fontSize: 13.5, color: '#1E3A8A' }}>🏦 Open Your 0% (Zero-Balance) Govind Bank Account</b>
            <p style={{ margin: '4px 0 8px', fontSize: 11, color: '#475569' }}>Required for Every Sunday Merchant &amp; Saturday Delivery Payouts (₹0 Minimum Balance).</p>
            {acNo ? (
              <div style={{ background: '#DCFCE7', border: '2px solid #16A34A', padding: 11, borderRadius: 10, textAlign: 'center' }}>
                <b style={{ color: '#14532D', fontSize: 14 }}>✅ GOVIND BANK ACCOUNT ACTIVE!</b><br />
                <span style={{ background: '#111', color: '#FACC15', padding: '4px 10px', borderRadius: 6, fontWeight: 'bold', display: 'inline-block', margin: '6px 0' }}>A/C No: {acNo}</span><br />
                <small>IFSC: GVND0000101 • Holder: {name} • ₹0 Min Balance</small>
              </div>
            ) : (
              <form onSubmit={openGovindBank}>
                <input placeholder="Account Holder Full Name *" value={name} onChange={(e) => setName(e.target.value)} required style={inp} />
                <input type="tel" placeholder="10-Digit Mobile Number *" value={ph} onChange={(e) => setPh(e.target.value)} required style={inp} />
                <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Generate Govind Bank A/C Now →</button>
              </form>
            )}
            <hr style={{ margin: '12px 0', border: '0.5px solid #E2E8F0' }} />
            <b>💵 Doorstep Cash Delivery / Pickup (₹2,000 – ₹50,000)</b>
            <input type="number" placeholder="Enter Cash Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={{ ...inp, marginTop: 6 }} />
            <a href={'https://wa.me' + encodeURIComponent(`💵 GOVIND DOORSTEP CASH REQUEST:\nName: ${name}\nPhone: ${ph}\nCash Amount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 9, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Request Govind Cash Agent →</a>
          </div>
        ) : null}

        {tab === 'pay' ? (
          <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>💳 Govind Pay — UPI, Mobile Recharge &amp; Electricity Bills</b>
            <p style={{ fontSize: 11, color: '#475569' }}>Earn Govind Wallet Cashback on every QR scan &amp; utility bill payment!</p>
            <input placeholder="Enter Mobile / Consumer / UPI ID *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
            <input type="number" placeholder="Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={`upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${amt || 100}&cu=INR&tn=Govind%20Pay%20Bill`} style={{ display: 'block', padding: 10, background: '#0284C7', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Pay Now &amp; Earn Cashback →</a>
          </div>
        ) : null}

        {tab === 'loan' ? (
          <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>💰 Govind Instant Loan Center (Personal • Business • Gold • EMI)</b>
            <p style={{ fontSize: 11, color: '#475569' }}>Powered by Bajaj, HDFC, SBI &amp; Partner NBFCs • Easy Sunday Auto-EMI for Merchants!</p>
            <input placeholder="Applicant Full Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
            <input type="tel" placeholder="10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
            <input type="number" placeholder="Required Loan Amount (₹) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`💰 GOVIND LOAN APPLICATION:\nName: ${name}\nPhone: ${ph}\nLoan Amount: ₹${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Check Loan Eligibility Now →</a>
          </div>
        ) : null}

        {tab === 'fuel' ? (
          <div style={{ background: '#FEF9C3', border: '2px solid #EAB308', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b>⛽ Govind Petroleum — 1–2L Emergency Fuel SOS &amp; Bulk Diesel</b>
            <p style={{ fontSize: 11, color: '#334155' }}>Stuck without petrol/diesel or need bulk site diesel delivery? Get doorstep supply!</p>
            <input placeholder="Your Location / Landmark *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
            <input placeholder="Fuel Type & Litres (e.g. 2L Petrol / 200L Diesel) *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`⛽ GOVIND PETROLEUM SOS/BULK:\nLocation: ${name}\nFuel Needed: ${amt}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🚨 Order Fuel Delivery Now →</a>
          </div>
        ) : null}
      </section>
    </main>
  );
}
