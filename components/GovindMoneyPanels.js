'use client';
import { useState } from 'react';

export function DigitalCardAndPassbook({ acc, txns, frozen, setFrozen }) {
  return (
    <>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', borderRadius: 14, padding: 13, marginBottom: 9, border: '1.5px solid #FACC15' }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 10 }}><b style={{ color: '#FACC15' }}>🏛️ GOVIND MONEY • 0% BALANCE A/C</b><span>RuPay Virtual</span></p>
        <h3 style={{ margin: '10px 0 6px', letterSpacing: 2, fontSize: 15 }}>6080 •••• •••• {acc.cardLast4}</h3>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 10.5 }}><span>A/C: <b>{acc.accNo}</b></span><span>IFSC: <b>{acc.ifsc}</b></span></p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0 0', fontSize: 10, color: '#93C5FD' }}><span>UPI: {acc.upi}</span><span>Holder: {acc.holder}</span></p>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}>
          <b>📒 Govind e-Passbook ({txns.length})</b>
          <button onClick={() => setFrozen(!frozen)} style={{ padding: '4px 8px', background: frozen ? '#16A34A' : '#DC2626', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>{frozen ? '🔓 Unfreeze A/C' : '🚨 Freeze A/C (1930)'}</button>
        </p>
        {txns.length === 0 ? <small style={{ color: '#64748B' }}>No transactions yet. Add funds or book 15-min doorstep cash.</small> : txns.slice(0, 8).map((t) => (
          <div key={t.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
            <div><b>{t.title}</b><br /><small style={{ color: '#64748B', fontSize: 9.5 }}>{t.time}</small></div>
            <b style={{ color: t.type === 'CR' ? '#16A34A' : '#DC2626' }}>{t.type === 'CR' ? '+' : '-'}₹{t.amt.toLocaleString('en-IN')}</b>
          </div>
        ))}
      </div>
    </>
  );
}

export function AutoAiHelpdesk() {
  const [ans, setAns] = useState('Select any question below for instant 24×7 automated support:');
  const faq = [
    ['Account & IFSC Details?', 'Your 0% Balance A/C uses IFSC GOVN0000108 and UPI @govind. Zero minimum balance penalty!'],
    ['Doorstep Cash Delivery Time?', 'Govind Cash Agent reaches within 15 minutes with OTP/QR verification.'],
    ['Fraud / Cyber Helpline?', 'Tap "Freeze A/C" immediately or dial National Cyber Helpline 1930 (24×7).']
  ];
  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
      <b style={{ color: '#1E3A8A' }}>🤖 24×7 Automated AI Helpdesk</b>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', margin: '7px 0' }}>
        {faq.map(([q, a]) => <button key={q} onClick={() => setAns(a)} style={{ padding: '5px 8px', background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', borderRadius: 7, fontSize: 10, fontWeight: 'bold' }}>{q}</button>)}
      </div>
      <p style={{ margin: 0, padding: 8, background: '#F8FAFC', borderRadius: 8, fontSize: 11, color: '#334155' }}>{ans}</p>
    </div>
  );
}
