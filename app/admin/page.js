'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [cfg, setCfg] = useState({ bitla_api: '', mantis_api: '', tbo_api: '', travel_markup: 40, govind_pay_api: '', govind_bank_api: '', govind_loan_api: '', govind_b2b_api: '', govind_fuel_api: '', govind_stock_api: '', govind_astro_api: '', govind_108_api: '' });

  useEffect(() => {
    if (ok) supabase.from('app_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data })));
  }, [ok]);

  async function saveKeys(e) {
    e.preventDefault();
    await supabase.from('app_settings').upsert([{ id: 1, ...cfg }]);
    alert('✅ All Govind Master API Keys Saved!');
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (!ok) {
    return (
      <main style={{ maxWidth: 420, margin: '40px auto', padding: 16, fontFamily: 'sans-serif', textAlign: 'center' }}>
        <h3>🔐 GOVIND SUPER ADMIN VAULT</h3>
        <input type="password" placeholder="Enter Secret Admin PIN *" value={pin} onChange={(e) => setPin(e.target.value)} style={inp} />
        <button onClick={() => (pin === 'GVND-ADMIN-99' ? setOk(true) : alert('❌ Wrong PIN!'))} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Unlock Admin Control →</button>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 12, fontFamily: 'sans-serif', background: '#F8FAFC', minHeight: '100vh' }}>
      <header style={{ background: '#0F172A', color: '#FACC15', padding: 12, borderRadius: 14, marginBottom: 10 }}>
        <a href="/" style={{ color: '#fff', fontSize: 11, textDecoration: 'none' }}>← Home</a>
        <h3 style={{ margin: '4px 0 0', fontSize: 15 }}>👑 GOVIND MASTER API &amp; BRAND CONTROL</h3>
      </header>

      <form onSubmit={saveKeys} style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 12, fontSize: 12 }}>
        <b style={{ color: '#1E3A8A', display: 'block', marginBottom: 6 }}>🔌 All White-Label APIs (100% Govind Brand):</b>
        <input placeholder="🏦 Govind Bank (BaaS Zero-Balance A/C) API Key" value={cfg.govind_bank_api || ''} onChange={(e) => setCfg({ ...cfg, govind_bank_api: e.target.value })} style={inp} />
        <input placeholder="💳 Govind Pay (UPI / QR / BBPS Bills) API Key" value={cfg.govind_pay_api || ''} onChange={(e) => setCfg({ ...cfg, govind_pay_api: e.target.value })} style={inp} />
        <input placeholder="📈 Govind Share Market (Angel/Dhan/Upstox) API Key" value={cfg.govind_stock_api || ''} onChange={(e) => setCfg({ ...cfg, govind_stock_api: e.target.value })} style={inp} />
        <input placeholder="🔮 Govind AI Jyotish & Kundli API Key" value={cfg.govind_astro_api || ''} onChange={(e) => setCfg({ ...cfg, govind_astro_api: e.target.value })} style={inp} />
        <input placeholder="🏥 Govind 108 & Healthcare Dispatch API Key" value={cfg.govind_108_api || ''} onChange={(e) => setCfg({ ...cfg, govind_108_api: e.target.value })} style={inp} />
        <input placeholder="💰 Govind Loan Center (NBFC / Bank) API Key" value={cfg.govind_loan_api || ''} onChange={(e) => setCfg({ ...cfg, govind_loan_api: e.target.value })} style={inp} />
        <input placeholder="📦 Govind B2B Store & Delivery API Key" value={cfg.govind_b2b_api || ''} onChange={(e) => setCfg({ ...cfg, govind_b2b_api: e.target.value })} style={inp} />
        <input placeholder="⛽ Govind Petroleum & LPG Gas API Key" value={cfg.govind_fuel_api || ''} onChange={(e) => setCfg({ ...cfg, govind_fuel_api: e.target.value })} style={inp} />
        <input placeholder="🚌 Govind Travels (Bitla / Mantis / TBO) API Keys" value={cfg.bitla_api || ''} onChange={(e) => setCfg({ ...cfg, bitla_api: e.target.value })} style={inp} />
        <input type="number" placeholder="💵 Travel Commission Markup (₹)" value={cfg.travel_markup || 40} onChange={(e) => setCfg({ ...cfg, travel_markup: Number(e.target.value) })} style={inp} />
        <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 13 }}>💾 Save All Govind API Keys →</button>
      </form>
    </main>
  );
}
