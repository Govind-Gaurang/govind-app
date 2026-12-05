'use client';
import { useState } from 'react';

export function MyQrAndScratch({ upiId, reward, onCloseReward, pin }) {
  const [dp, setDp] = useState('👤');
  const [banks, setBanks] = useState(['Govind Banq ••8088', 'SBI Saving ••9442']);
  const [newBank, setNewBank] = useState('');
  const [balMsg, setBalMsg] = useState('');

  function speakGujarati(text) {
    try { const u = new SpeechSynthesisUtterance(text); u.lang = 'gu-IN'; window.speechSynthesis.speak(u); } catch {}
  }

  function checkBalance() {
    const p = prompt('Enter 6-Digit UPI PIN to Check Bank Balance:');
    if (p !== pin) return alert('❌ Wrong 6-Digit UPI PIN!');
    const b = Number(localStorage.getItem('govind_money_bal') || 24500);
    setBalMsg(`✅ Primary Bank Balance: ₹${b.toLocaleString('en-IN')}`);
  }

  return (
    <>
      {reward && (
        <div style={{ background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#111', borderRadius: 12, padding: 10, marginBottom: 9, textAlign: 'center', border: '2px solid #111' }}>
          <b style={{ fontSize: 11.5 }}>🎉 SCRATCH REWARD: {reward}</b>
          <button onClick={onCloseReward} style={{ marginLeft: 8, padding: '3px 8px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 6, fontSize: 10 }}>Claim ✓</button>
        </div>
      )}
      <div style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid #CBD5E1', marginBottom: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span onClick={() => setDp(dp === '👤' ? '🦁' : '👤')} style={{ width: 38, height: 38, borderRadius: '50%', background: '#1E3A8A', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, cursor: 'pointer' }}>{dp}</span>
            <div>
              <b style={{ fontSize: 12, color: '#1E3A8A' }}>{upiId}</b><br />
              <button onClick={() => speakGujarati('ગોવિંદ પે પર ૫૦૦ રૂપિયા પ્રાપ્ત થયા')} style={{ padding: '2px 7px', background: '#FEF3C7', color: '#92400E', border: '1px solid #F59E0B', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>🔊 Test Voice Soundbox</button>
            </div>
          </div>
          <img src={`https://qrserver.com{encodeURIComponent('upi://pay?pa=' + upiId)}`} alt="QR" style={{ width: 56, height: 56, borderRadius: 6 }} />
        </div>
        <div style={{ display: 'flex', gap: 5, marginTop: 8, flexWrap: 'wrap' }}>
          {banks.map((b) => <span key={b} style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '3px 7px', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>🏦 {b}</span>)}
          <button onClick={checkBalance} style={{ padding: '3px 8px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>Check Balance</button>
        </div>
        <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
          <input placeholder="Add Bank (e.g. HDFC ••4321)" value={newBank} onChange={(e) => setNewBank(e.target.value)} style={{ flex: 1, padding: 6, borderRadius: 7, border: '1px solid #CBD5E1', fontSize: 11 }} />
          <button onClick={() => { if (newBank) { setBanks([...banks, newBank]); setNewBank(''); } }} style={{ padding: '6px 9px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontSize: 10.5, fontWeight: 'bold' }}>+ Link Bank</button>
        </div>
        {balMsg && <p style={{ margin: '5px 0 0', fontSize: 11, color: '#16A34A', fontWeight: 'bold' }}>{balMsg}</p>}
      </div>
    </>
  );
}

export function BbpsBillsBox({ onBillPay }) {
  const [bType, setBType] = useState('Mobile Recharge');
  const [bNum, setBNum] = useState('');
  const [bAmt, setBAmt] = useState('299');
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9 }}>
      <b style={{ color: '#1E3A8A', fontSize: 12.5 }}>⚡ BBPS Bills &amp; Recharge (Convenience Fee + GST)</b>
      <div style={{ display: 'flex', gap: 5, overflowX: 'auto', margin: '7px 0' }}>
        {['Mobile Recharge', 'Light Bill', 'DTH TV', 'Fastag', 'Gas Cylinder'].map((x) => (
          <span key={x} onClick={() => setBType(x)} style={{ padding: '4px 9px', borderRadius: 10, whiteSpace: 'nowrap', fontSize: 10, fontWeight: 'bold', background: bType === x ? '#2563EB' : '#F1F5F9', color: bType === x ? '#fff' : '#334155', cursor: 'pointer' }}>{x}</span>
        ))}
      </div>
      <input placeholder={`${bType} Number / Consumer ID *`} value={bNum} onChange={(e) => setBNum(e.target.value)} style={inp} />
      <input type="number" placeholder="Bill Amount ₹ *" value={bAmt} onChange={(e) => setBAmt(e.target.value)} style={inp} />
      <button onClick={() => onBillPay('BILL', `${bType} (${bNum || 'Instant'})`, bAmt, false)} style={{ width: '100%', padding: 9, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Pay {bType} (₹{bAmt} + ₹5 Fee &amp; GST) →</button>
    </div>
  );
}
