'use client';
import { useState } from 'react';

export function MyQrAndScratch({ upiId, reward, onCloseReward }) {
  return (
    <>
      {reward && (
        <div style={{ background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#111', borderRadius: 12, padding: 11, marginBottom: 9, textAlign: 'center', border: '2px solid #111' }}>
          <b style={{ fontSize: 12 }}>🎉 GOVIND PAY SCRATCH REWARD UNLOCKED!</b>
          <p style={{ margin: '4px 0', fontSize: 13, fontWeight: 'bold' }}>{reward}</p>
          <button onClick={onCloseReward} style={{ padding: '4px 10px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>Claim Coupon ✓</button>
        </div>
      )}
      <div style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid #CBD5E1', marginBottom: 9, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontSize: 12, color: '#1E3A8A' }}>📲 Receive Money (Any UPI App)</b><br />
          <small style={{ color: '#475569', fontSize: 10.5 }}>UPI ID: <b>{upiId}</b></small><br />
          <small style={{ color: '#16A34A', fontSize: 9.5, fontWeight: 'bold' }}>✓ Accepts GPay, PhonePe, Paytm &amp; Govind Pay</small>
        </div>
        <img src={`https://qrserver.com{encodeURIComponent('upi://pay?pa=' + upiId + '&pn=GovindPay')}`} alt="QR" style={{ width: 64, height: 64, borderRadius: 6, border: '1px solid #E2E8F0' }} />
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
      <b style={{ color: '#1E3A8A', fontSize: 12.5 }}>⚡ Instant Recharge &amp; BBPS Bills</b>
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
