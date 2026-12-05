'use client';
import { useState, useEffect } from 'react';
import { DigitalCardAndPassbook, AutoAiHelpdesk } from '../../components/GovindMoneyPanels';

export default function GovindMoneyPage() {
  const [acc, setAcc] = useState(null);
  const [form, setForm] = useState({ name: '', mobile: '', pan: '' });
  const [bal, setBal] = useState(0);
  const [amt, setAmt] = useState('1000');
  const [mode, setMode] = useState('UPI');
  const [txns, setTxns] = useState([]);
  const [frozen, setFrozen] = useState(false);

  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem('govind_money_acc') || 'null');
      if (a) setAcc(a);
      setBal(Number(localStorage.getItem('govind_money_bal') || 0));
      setTxns(JSON.parse(localStorage.getItem('govind_money_txns') || '[]'));
    } catch {}
  }, []);

  async function openAccount() {
    const res = await (await fetch('/api/bank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'open_account', ...form }) })).json();
    if (!res.ok) return alert('⚠️ ' + res.msg);
    setAcc(res.account); localStorage.setItem('govind_money_acc', JSON.stringify(res.account));
  }

  async function handleTxn(type) {
    if (frozen) return alert('🚨 Account is Frozen! Unfreeze first.');
    const v = Math.max(10, Number(amt || 0));
    if (type === 'DR' && v > bal) return alert('⚠️ Insufficient Balance!');
    const res = await (await fetch('/api/bank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: type === 'CR' ? 'deposit' : 'withdraw', amount: v, mode }) })).json();
    const nextBal = type === 'CR' ? bal + v : bal - v;
    const nextTx = [{ id: Date.now(), type, title: res.msg, amt: v, time: new Date().toLocaleTimeString('en-IN') }, ...txns];
    setBal(nextBal); setTxns(nextTx);
    localStorage.setItem('govind_money_bal', String(nextBal));
    localStorage.setItem('govind_money_txns', JSON.stringify(nextTx));
    alert('✅ ' + res.msg);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', padding: 11 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <a href="/" style={{ background: '#111', color: '#FACC15', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>← Home</a>
        <b style={{ fontSize: 14, color: '#1E3A8A' }}>🏛️ GOVIND MONEY</b>
        <span style={{ background: '#DCFCE7', color: '#14532D', padding: '4px 8px', borderRadius: 7, fontSize: 9.5, fontWeight: 'bold' }}>0% Balance</span>
      </header>

      {!acc ? (
        <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 13 }}>
          <b style={{ fontSize: 14, color: '#1E3A8A' }}>Open 0% Balance Digital Account (2 Mins)</b>
          <small style={{ display: 'block', color: '#475569', fontSize: 10.5, margin: '3px 0 9px' }}>Powered by RBI-Approved Partner Escrow • Instant A/C No, IFSC &amp; UPI</small>
          <input placeholder="Full Name (as per PAN) *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
          <input type="tel" maxLength={10} placeholder="10-Digit Mobile Number *" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} style={inp} />
          <input placeholder="PAN Number (Optional for Mini-KYC)" value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value })} style={inp} />
          <button onClick={openAccount} style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Open Free 0% Account Now →</button>
        </div>
      ) : (
        <>
          <DigitalCardAndPassbook acc={acc} txns={txns} frozen={frozen} setFrozen={setFrozen} />
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9 }}>
            <small style={{ color: '#64748B' }}>Available Balance (Zero Maintenance Fee)</small>
            <h2 style={{ margin: '2px 0 8px', color: '#16A34A' }}>₹{bal.toLocaleString('en-IN')}</h2>
            <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}>
              <option value="UPI">⚡ Instant UPI (Razorpay Engine • ₹0 Fee)</option>
              <option value="CASH_DOORSTEP">🛵 15-Min Doorstep Cash Deposit / Withdrawal</option>
              <option value="CARD">💳 Debit / Credit Card (Cashfree Engine)</option>
            </select>
            <input type="number" placeholder="Enter Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button onClick={() => handleTxn('CR')} style={{ padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>+ Deposit Money</button>
              <button onClick={() => handleTxn('DR')} style={{ padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>↗ Withdraw Money</button>
            </div>
          </div>
          <AutoAiHelpdesk />
        </>
      )}
    </main>
  );
}
