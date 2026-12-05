'use client';

const CHAIN = [[24750, 185.5, 62.0], [24800, 148.0, 84.5], [24850, 112.4, 109.8], [24900, 82.0, 142.5], [24950, 56.5, 179.0]];
const FUNDS = [['SBI Bluechip Direct Growth', '18.4% 3Y Return', 10], ['Nippon India Small Cap Fund', '26.2% 3Y Return', 100], ['Parag Parikh Flexi Cap Fund', '21.5% 3Y Return', 100], ['HDFC Mid-Cap Opportunities', '24.1% 3Y Return', 100]];
const COMMODITIES = [['Gold 24K (10g)', 78450, '+0.41%'], ['Silver (1 Kg)', 92800, '+0.85%'], ['Crude Oil (1 BBL)', 5840, '-0.32%'], ['Natural Gas', 248.5, '+1.15%']];

export function SegmentScreen({ cat, onOrder }) {
  if (cat === 'F&O') {
    return (
      <div style={{ background: '#fff', border: '1.5px solid #2563EB', borderRadius: 12, padding: 10 }}>
        <b style={{ color: '#1E3A8A', fontSize: 13, display: 'block', marginBottom: 4 }}>⚡ NIFTY 50 LIVE OPTION CHAIN (1 Lot = 75 Qty)</b>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.7fr 1fr', textAlign: 'center', fontWeight: 'bold', fontSize: 10, color: '#64748B', paddingBottom: 4, borderBottom: '1px solid #E2E8F0' }}>
          <span>CALL (CE)</span><span>STRIKE</span><span>PUT (PE)</span>
        </div>
        {CHAIN.map(([st, ce, pe]) => (
          <div key={st} style={{ display: 'grid', gridTemplateColumns: '1fr 0.7fr 1fr', gap: 5, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #F1F5F9', textAlign: 'center' }}>
            <button onClick={() => onOrder('BUY CALL', `NIFTY ${st} CE`, ce, 75)} style={{ padding: 6, background: '#DCFCE7', color: '#15803D', border: '1px solid #22C55E', borderRadius: 6, fontWeight: 'bold', fontSize: 10.5 }}>₹{ce} Buy</button>
            <b style={{ color: st === 24850 ? '#2563EB' : '#0F172A' }}>{st}</b>
            <button onClick={() => onOrder('BUY PUT', `NIFTY ${st} PE`, pe, 75)} style={{ padding: 6, background: '#FEE2E2', color: '#B91C1C', border: '1px solid #EF4444', borderRadius: 6, fontWeight: 'bold', fontSize: 10.5 }}>₹{pe} Buy</button>
          </div>
        ))}
      </div>
    );
  }

  if (cat.includes('Mutual')) {
    return (
      <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 10 }}>
        <b style={{ color: '#14532D', fontSize: 13, display: 'block', marginBottom: 6 }}>💰 Top Direct Mutual Funds (Start SIP @ ₹10)</b>
        {FUNDS.map(([nm, ret, min]) => (
          <div key={nm} style={{ borderTop: '1px solid #E2E8F0', padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b style={{ fontSize: 11.5 }}>{nm}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold', fontSize: 10 }}>{ret} • Min ₹{min}</small></div>
            <button onClick={() => onOrder('START SIP', nm, min, 1)} style={{ padding: '6px 10px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>Start SIP →</button>
          </div>
        ))}
      </div>
    );
  }

  if (cat === 'Commodity') {
    return (
      <div style={{ background: '#fff', border: '1.5px solid #D97706', borderRadius: 12, padding: 10 }}>
        <b style={{ color: '#92400E', fontSize: 13, display: 'block', marginBottom: 6 }}>🪙 MCX Live Commodity Market</b>
        {COMMODITIES.map(([nm, pr, ch]) => (
          <div key={nm} style={{ borderTop: '1px solid #E2E8F0', padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b>{nm}</b><br /><small style={{ color: '#16A34A', fontWeight: 'bold' }}>₹{pr.toLocaleString('en-IN')} ({ch})</small></div>
            <button onClick={() => onOrder('BUY MCX', nm, pr, 1)} style={{ padding: '6px 10px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>Trade →</button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #0284C7', borderRadius: 12, padding: 11 }}>
      <b style={{ color: '#0369A1', fontSize: 13, display: 'block', marginBottom: 4 }}>🏦 High-Return Fixed Deposits (Up to 8.50% p.a.)</b>
      <small style={{ color: '#475569', display: 'block', marginBottom: 8 }}>DICGC Insured up to ₹5 Lakh • Instant Withdrawal</small>
      {[['Shriram Finance FD (8.50% p.a.)', 5000], ['Bajaj Finance FD (8.25% p.a.)', 10000], ['Govind Partner Bank FD (7.75% p.a.)', 1000]].map(([nm, min]) => (
        <div key={nm} style={{ borderTop: '1px solid #E2E8F0', padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><b>{nm}</b><br /><small>Min Deposit: ₹{min.toLocaleString('en-IN')}</small></div>
          <button onClick={() => onOrder('BOOK FD', nm, min, 1)} style={{ padding: '6px 10px', background: '#0284C7', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 10.5 }}>Invest →</button>
        </div>
      ))}
    </div>
  );
}
