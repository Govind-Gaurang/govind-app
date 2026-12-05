'use client';
import { useState } from 'react';

export default function AccountFundsPanel({ funds, updateFunds, api, setApi, connectAngel }) {
  const [amt, setAmt] = useState('5000');
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <>
      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 12, marginBottom: 9, border: '1.5px solid #FACC15' }}>
        <small style={{ color: '#94A3B8' }}>GOVIND DEMAT &amp; TRADING MARGIN</small>
        <h2 style={{ margin: '2px 0 8px', color: '#4ADE80' }}>₹{funds.toLocaleString('en-IN')}</h2>
        <input type="number" placeholder="Amount ₹ *" value={amt} onChange={(e) => setAmt(e.target.value)} style={inp} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button onClick={() => updateFunds(true, amt)} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>+ Add Funds (UPI)</button>
          <button onClick={() => updateFunds(false, amt)} style={{ padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>↗ Withdraw to Bank</button>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 11 }}>
        <b style={{ color: '#1E3A8A', fontSize: 13 }}>🏦 GOVIND DEMAT &amp; TRADING A/C</b>
        <small style={{ display: 'block', color: '#475569', fontSize: 10, marginTop: 2 }}>Verify your Demat ID &amp; 4-Digit Trading PIN for Live NSE/BSE Orders</small>
        <input placeholder="Govind / Demat Client ID *" value={api.clientId} onChange={(e) => setApi({ ...api, clientId: e.target.value })} style={{ ...inp, marginTop: 6 }} />
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
          <input type="password" maxLength={4} placeholder="4-Digit Trading PIN" value={api.mpin} onChange={(e) => setApi({ ...api, mpin: e.target.value })} style={inp} />
          <input type="tel" maxLength={6} placeholder="6-Digit Security OTP" value={api.totp} onChange={(e) => setApi({ ...api, totp: e.target.value })} style={inp} />
        </p>
        <button onClick={connectAngel} style={{ width: '100%', padding: 9, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>⚡ Activate Govind Demat A/C →</button>
      </div>
    </>
  );
}
