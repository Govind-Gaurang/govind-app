'use client';
import { useState } from 'react';
import GovindLogo from '../../components/GovindLogo';

const ALL_STOCKS = [
  { sym: 'NIFTY 50', price: 24850, chg: '+0.85%', info: 'NSE Top 50 Index • Low Risk' },
  { sym: 'SENSEX', price: 81920, chg: '+0.78%', info: 'BSE Top 30 Bluechip Index' },
  { sym: 'RELIANCE', price: 3045, chg: '+1.40%', info: 'Jio, Retail & Energy Giant' },
  { sym: 'TCS', price: 4120, chg: '+0.92%', info: 'India #1 IT Software Leader' },
  { sym: 'HDFCBANK', price: 1740, chg: '+1.15%', info: 'Largest Private Sector Bank' },
  { sym: 'TATAMOTORS', price: 985, chg: '+2.10%', info: 'EV Cars, Trucks & JLR Leader' },
  { sym: 'SBIN', price: 845, chg: '+1.35%', info: 'State Bank of India • PSU Leader' },
  { sym: 'INFY', price: 1890, chg: '+0.88%', info: 'Infosys Global IT & AI Services' },
  { sym: 'ADANIENT', price: 2910, chg: '+1.95%', info: 'Airports, Green Energy & Ports' },
  { sym: 'BAJFINANCE', price: 7240, chg: '+1.20%', info: 'India Top Consumer Finance NBFC' },
  { sym: 'ZOMATO', price: 268, chg: '+3.15%', info: 'Food Delivery & Blinkit Quick-Commerce' },
  { sym: 'IRCTC', price: 912, chg: '+0.75%', info: 'Indian Railways Ticket & Tourism Monopoly' },
  { sym: 'SUZLON', price: 68, chg: '+4.20%', info: 'Renewable Wind Energy Power Stock' },
  { sym: 'ITC', price: 512, chg: '+0.60%', info: 'FMCG, Aashirvaad, Hotels & Agri' },
  { sym: 'SUNPHARMA', price: 1830, chg: '+1.10%', info: 'India #1 Pharma & Medicine Company' },
  { sym: 'GOLDETF', price: 78, chg: '+0.65%', info: '24K Digital Gold • ₹100 Micro-SIP' }
];

export default function GovindShareMarketPage() {
  const [tab, setTab] = useState('live');
  const [q, setQ] = useState('');
  const [vBal, setVBal] = useState(100000);
  const [name, setName] = useState('');
  const [pan, setPan] = useState('');
  const [ph, setPh] = useState('');

  const filtered = ALL_STOCKS.filter((s) => !q || (s.sym + ' ' + s.info).toLowerCase().includes(q.toLowerCase()));

  function buyPaper(s) {
    if (vBal < s.price) return alert('⚠️ Virtual balance low!');
    setVBal((b) => b - s.price);
    alert(`✅ Paper Buy: 1 Qty of ${s.sym} at ₹${s.price}`);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #334155', background: '#0F172A', color: '#fff', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#090D16', color: '#fff', paddingBottom: 35, fontFamily: 'sans-serif', border: '3px solid #111' }}>
      <style>{`@keyframes tick { 0% { transform: translateX(30%); } 100% { transform: translateX(-100%); } }`}</style>
      <header style={{ background: 'linear-gradient(135deg,#000000,#1E293B)', padding: 13, borderBottom: '2px solid #FACC15' }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, fontSize: 11 }}><a href="/" style={{ color: '#FACC15', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Govind Home</a><span style={{ color: '#4ADE80' }}>● 5,000+ NSE/BSE READY</span></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7 }}>
          <GovindLogo size={30} />
          <div><b style={{ fontSize: 15.5, color: '#FACC15' }}>📈 GOVIND SHARE MARKET</b><br /><small style={{ color: '#94A3B8', fontSize: 9.5 }}>All NSE/BSE Stocks • IPO • ₹100 Micro-SIP • Instant Govind Bank Payout</small></div>
        </div>
        <div style={{ background: '#000', border: '1px solid #334155', borderRadius: 6, padding: '4px 0', marginTop: 8, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', fontSize: 10.5, color: '#4ADE80', fontWeight: 'bold', animation: 'tick 14s linear infinite' }}>NIFTY 50: 24,850 (+0.85%) ▲ • SENSEX: 81,920 (+0.78%) ▲ • TATAMOTORS: ₹985 (+2.10%) ▲ • ZOMATO: ₹268 (+3.15%) ▲</span>
        </div>
      </header>

      <section style={{ padding: 11 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 9 }}>
          {[['live', '📊 Stocks'], ['paper', '🎮 Practice'], ['sip', '🪙 ₹100 SIP'], ['demat', '🏦 Demat']].map(([k, l]) => (
            <span key={k} onClick={() => setTab(k)} style={{ padding: '8px 2px', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#FACC15' : '#1E293B', color: tab === k ? '#000' : '#fff', border: '1px solid #FACC15' }}>{l}</span>
          ))}
        </div>

        {tab === 'demat' ? (
          <div style={{ background: '#111827', border: '1.5px solid #FACC15', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ color: '#FACC15', fontSize: 13.5 }}>🏦 Open Free Govind Demat A/C (₹0 AMC • All 5,000+ NSE/BSE Stocks)</b>
            <input placeholder="Full Name (As per PAN) *" value={name} onChange={(e) => setName(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input placeholder="PAN Number (ABCDE1234F) *" value={pan} onChange={(e) => setPan(e.target.value)} style={inp} />
            <input type="tel" placeholder="10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`📈 GOVIND DEMAT REQUEST:\nName: ${name}\nPAN: ${pan}\nPhone: ${ph}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Activate Free Demat A/C →</a>
          </div>
        ) : (
          <>
            <input placeholder="🔍 Search any NSE/BSE Stock (Tata, Adani, SBI, Zomato, Suzlon...)" value={q} onChange={(e) => setQ(e.target.value)} style={inp} />
            {tab === 'paper' ? <div style={{ background: '#1E293B', border: '1px solid #38BDF8', padding: 8, borderRadius: 9, marginBottom: 8, fontSize: 11.5 }}>🎮 <b>Practice Wallet:</b> ₹{vBal.toLocaleString()} (Learn Risk-Free!)</div> : null}
            {filtered.map((s) => (
              <div key={s.sym} style={{ background: '#111827', border: '1px solid #334155', borderRadius: 11, padding: 10, marginBottom: 7, fontSize: 12 }}>
                <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b style={{ color: '#FACC15', fontSize: 13.5 }}>{s.sym}</b><b style={{ color: '#4ADE80' }}>₹{s.price} ({s.chg})</b></p>
                <small style={{ color: '#94A3B8', display: 'block', margin: '3px 0 6px' }}>{s.info}</small>
                <button onClick={() => (tab === 'paper' ? buyPaper(s) : setTab('demat'))} style={{ width: '100%', padding: 7, background: tab === 'sip' ? '#2563EB' : '#16A34A', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>{tab === 'paper' ? `🎮 Practice Buy 1 Qty (₹${s.price})` : tab === 'sip' ? '🪙 Start ₹100 Weekly Micro-SIP →' : '⚡ Buy / Invest Now →'}</button>
              </div>
            ))}
          </>
        )}
      </section>
    </main>
  );
}
