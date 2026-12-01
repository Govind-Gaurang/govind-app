'use client';
import { useState } from 'react';

export default function HelpChat({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState('');
  if (!open) return null;

  const opts = [
    { q: '📦 Order / Delivery Late', a: 'Check Account -> Order PIN. Delivery takes 15-30 mins.' },
    { q: '💳 Payment / Wallet Issue', a: 'Watch Ads adds ₹0.01 instantly. UPI takes 5 mins.' },
    { q: '🏪 Shop / Ceramic Registration', a: 'Submit KYC + UTR in Add Shop. Admin approves in 1 hr.' },
    { q: '❌ Cancel / Refund Query', a: 'You can cancel before pickup from Account tab.' }
  ];

  return (
    <section onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 130, padding: 14, display: 'flex', alignItems: 'flex-end' }}>
      <p onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: '100%', maxWidth: 460, margin: '0 auto', borderRadius: 16, padding: 14 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><b>🎧 Govind Smart Support</b><button onClick={onClose}>✕</button></span>
        <span style={{ display: 'block', background: '#F1F5F9', padding: 9, borderRadius: 10, fontSize: 12, marginBottom: 8 }}>Hi! Select your issue below to get instant help:</span>
        {opts.map((o, i) => (
          <button key={i} onClick={() => { setStep(1); setAns(o.a); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: 8, marginBottom: 5, borderRadius: 8, border: '1px solid #CBD5E1', background: '#fff', fontSize: 12, fontWeight: 'bold' }}>{o.q}</button>
        ))}
        {step === 1 && (
          <span style={{ display: 'block', background: '#DCFCE7', padding: 10, borderRadius: 10, fontSize: 12, marginTop: 8 }}>
            <b>✓✓ Bot Reply:</b> {ans}<br /><br />
            Still need human help? <a href="tel:9327335649" style={{ background: '#16A34A', color: '#fff', padding: '5px 10px', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>📞 Call Support Now</a>
          </span>
        )}
      </p>
    </section>
  );
}
