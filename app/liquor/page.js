'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GovindLogo from '../../components/GovindLogo';

const STATES = ['Maharashtra (Permit Required)', 'West Bengal (Approved)', 'Odisha (Approved)', 'Goa (Approved)', 'Rajasthan (Approved)', 'Karnataka (Approved)'];

export default function GovindLicensedLiquorPage() {
  const [blocked, setBlocked] = useState(false);
  const [tab, setTab] = useState('order');
  const [state, setState] = useState(STATES[0]);
  const [cat, setCat] = useState('🥃 Whisky / Scotch');
  const [items, setItems] = useState('');
  const [chakna, setChakna] = useState('🥜 Masala Peanuts, Chips, Soda & Ice Cubes');
  const [idNo, setIdNo] = useState('');
  const [ageOk, setAgeOk] = useState(false);
  const [shopName, setShopName] = useState('');
  const [licNo, setLicNo] = useState('');
  const [ph, setPh] = useState('');
  const [utr, setUtr] = useState('');

  useEffect(() => {
    const p = localStorage.getItem('govind_phone');
    if (p) {
      setPh(p);
      supabase.from('user_profiles').select('pincode').eq('phone', p).maybeSingle().then(({ data }) => {
        if (/^(36|37|38|39|80|81|82|83|84|85)/.test(String(data?.pincode || ''))) setBlocked(true);
      });
    }
  }, []);

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  if (blocked) return <main style={{ maxWidth: 480, margin: '40px auto', padding: 18, textAlign: 'center', fontFamily: 'sans-serif' }}><h3>🚫 Disabled in Dry States</h3><a href="/" style={{ padding: '9px 16px', background: '#111', color: '#FACC15', borderRadius: 8, textDecoration: 'none' }}>← Home</a></main>;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#1E1B4B,#4C1D95)', color: '#fff', padding: 13, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 11.5, fontWeight: 'bold' }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7 }}><GovindLogo size={30} /><div><b style={{ fontSize: 15, color: '#FEF08A' }}>🍷 LICENSED BEVERAGES &amp; CHAKNA</b><br /><small style={{ color: '#DDD6FE', fontSize: 9.5 }}>Tech Aggregator Only • Approved States • 21+/25+ ID Mandatory</small></div></div>
      </header>
      <section style={{ padding: 11 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 9 }}>
          <span onClick={() => setTab('order')} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: tab === 'order' ? '#4C1D95' : '#fff', color: tab === 'order' ? '#fff' : '#111', border: '1.5px solid #4C1D95' }}>🛒 Order (21+/25+)</span>
          <span onClick={() => setTab('vendor')} style={{ padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: tab === 'vendor' ? '#111' : '#fff', color: tab === 'vendor' ? '#FACC15' : '#111', border: '1.5px solid #111' }}>🏪 Licensed Shop (₹4999)</span>
        </div>

        {tab === 'order' ? (
          <div style={{ background: '#fff', border: '1.5px solid #4C1D95', borderRadius: 12, padding: 11, fontSize: 12 }}>
            <select value={state} onChange={(e) => setState(e.target.value)} style={{ ...inp, fontWeight: 'bold', background: '#F5F3FF' }}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            <select value={cat} onChange={(e) => setCat(e.target.value)} style={inp}><option>🥃 Whisky / Scotch</option><option>🍺 Beer (Strong / Light)</option><option>🍷 Wine &amp; Champagne</option><option>🍸 Vodka / Rum / Gin</option></select>
            <textarea rows={2} placeholder="Brands & Qty (Govt MRP + State Excise/GST + ₹99 Rider Fee) *" value={items} onChange={(e) => setItems(e.target.value)} style={inp} />
            <input placeholder="Add Chakna / Snacks / Soda / Ice Cubes *" value={chakna} onChange={(e) => setChakna(e.target.value)} style={inp} />
            <input placeholder="21+/25+ Govt ID / State Liquor Permit No *" value={idNo} onChange={(e) => setIdNo(e.target.value)} style={inp} />
            <label style={{ display: 'block', background: '#FEF2F2', padding: 7, borderRadius: 7, fontSize: 10, marginBottom: 7, color: '#7F1D1D' }}><input type="checkbox" checked={ageOk} onChange={(e) => setAgeOk(e.target.checked)} /> I am <b>21+/25+</b> &amp; agree Govind is only a delivery facilitator for Govt-Licensed Shops.</label>
            <a href={ageOk && idNo.length >= 6 ? 'https://wa.me' + encodeURIComponent(`🍷 LICENSED ORDER:\nState: ${state}\n${cat}: ${items}\nChakna: ${chakna}\nID/Permit: ${idNo}\nPh: ${ph}`) : '#'} onClick={(e) => (!ageOk || idNo.length < 6) && (e.preventDefault(), alert('⚠️ Verify 21+/25+ Age & ID/Permit!'))} target={ageOk ? '_blank' : '_self'} style={{ display: 'block', padding: 10, background: ageOk ? '#4C1D95' : '#94A3B8', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Send Order to Licensed Shop →</a>
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #111', borderRadius: 12, padding: 11, fontSize: 12 }}>
            <b>🏪 Licensed Wine Shop Registration (₹4,999 + 18% GST = ₹5,899)</b>
            <input placeholder="Licensed Wine Shop Name *" value={shopName} onChange={(e) => setShopName(e.target.value)} style={{ ...inp, marginTop: 6 }} />
            <input placeholder="State Excise License No (FL-2 / L-1) *" value={licNo} onChange={(e) => setLicNo(e.target.value)} style={inp} />
            <select value={state} onChange={(e) => setState(e.target.value)} style={inp}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            <textarea rows={2} placeholder="Available Brands, Prices & Chakna Menu *" value={items} onChange={(e) => setItems(e.target.value)} style={inp} />
            <a href="upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=5899&cu=INR&tn=Govind%20Excise%204999%20GST" style={{ display: 'block', padding: 9, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>💳 Pay ₹5,899 (₹4,999 + GST) →</a>
            <input placeholder="12-Digit UTR No *" value={utr} onChange={(e) => setUtr(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`🏪 LICENSED WINE SHOP (₹5899):\nShop: ${shopName}\nLicense: ${licNo}\nState: ${state}\nMenu: ${items}\nUTR: ${utr}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>Submit License &amp; Go Live →</a>
          </div>
        )}
      </section>
    </main>
  );
}
