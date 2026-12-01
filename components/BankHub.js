'use client';

export default function BankHub({ selBank, setSelBank, onClose }) {
  const banks = ['All Banks', 'SBI', 'HDFC Bank', 'Bank of Baroda', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra'];

  return (
    <section style={{ background: '#EFF6FF', border: '2px solid #2563EB', borderRadius: 14, padding: 12, marginBottom: 12 }}>
      <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}>
        <b style={{ color: '#1E3A8A', fontSize: 13 }}>🏦 Banking Sector (All India)</b>
        <button onClick={onClose} style={{ background: '#DBEAFE', border: 'none', borderRadius: 6, padding: '2px 8px', fontWeight: 'bold' }}>✕</button>
      </p>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 10px' }}>
        <span style={{ background: '#1E3A8A', color: '#fff', padding: 10, borderRadius: 10, textAlign: 'center', fontSize: 12, fontWeight: 'bold' }}>👤 1. Customer<br /><small style={{ fontWeight: 'normal', fontSize: 10 }}>Select Bank Below</small></span>
        <a href="/vendor" style={{ background: '#FACC15', color: '#111', padding: 10, borderRadius: 10, textAlign: 'center', fontSize: 12, fontWeight: 'bold', textDecoration: 'none' }}>💼 2. Bank Agent Join<br /><small style={{ fontWeight: 'bold', fontSize: 10 }}>Fee: ₹999 (KYC) →</small></a>
      </p>
      <p style={{ display: 'flex', gap: 5, flexWrap: 'wrap', margin: '0 0 8px' }}>
        {banks.map((b) => (
          <button key={b} onClick={() => setSelBank(b === 'All Banks' ? '' : b)} style={{ padding: '6px 10px', borderRadius: 10, border: '1px solid #2563EB', background: (selBank === b || (!selBank && b === 'All Banks')) ? '#1E3A8A' : '#fff', color: (selBank === b || (!selBank && b === 'All Banks')) ? '#fff' : '#1E3A8A', fontSize: 11, fontWeight: 'bold' }}>
            {b}
          </button>
        ))}
      </p>
      <span style={{ display: 'block', background: '#FEF2F2', color: '#991B1B', padding: 7, borderRadius: 8, fontSize: 11, border: '1px solid #FECACA' }}>
        🛡️ <b>0% Fraud Shield:</b> Verify Agent&apos;s Official Bank ID &amp; 4-Digit PIN at home. Never share OTP.
      </span>
    </section>
  );
}
