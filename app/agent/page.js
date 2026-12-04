'use client';
import { useState, useEffect } from 'react';
import GovindLogo from '../../components/GovindLogo';

export default function GovindAffiliateAgentPage() {
  const [tab, setTab] = useState('earn');
  const [ph, setPh] = useState('');
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [shopName, setShopName] = useState('');

  useEffect(() => {
    const s = localStorage.getItem('govind_phone') || '';
    if (s) setPh(s);
  }, []);

  const refLink = `https://govind.shop{ph || 'YOUR_MOBILE'}`;
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F0FDF4', paddingBottom: 30, fontFamily: 'sans-serif' }}>
      <header style={{ background: 'linear-gradient(135deg,#064E3B,#16A34A)', color: '#fff', padding: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <a href="/" style={{ color: '#FEF08A', textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>← Back to Govind Home</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <GovindLogo size={32} />
          <div><h3 style={{ margin: 0, fontSize: 15.5, color: '#FEF08A' }}>🎓 STUDENT AFFILIATE &amp; SHOP AGENT</h3><small style={{ color: '#DCFCE7', fontSize: 10 }}>Earn ₹39/Shop Join + ₹199 Shop Photo &amp; Catalog Setup</small></div>
        </div>
      </header>

      <section style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
          <span onClick={() => setTab('earn')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: tab === 'earn' ? '#16A34A' : '#fff', color: tab === 'earn' ? '#fff' : '#111', border: '1.5px solid #16A34A' }}>🎓 Student Earn (₹39 + ₹199)</span>
          <span onClick={() => setTab('book')} style={{ padding: 9, borderRadius: 9, textAlign: 'center', fontWeight: 'bold', fontSize: 11, background: tab === 'book' ? '#111' : '#fff', color: tab === 'book' ? '#FACC15' : '#111', border: '1.5px solid #111' }}>📸 Book Setup Agent (₹199)</span>
        </div>

        {tab === 'earn' ? (
          <>
            <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 12, marginBottom: 10, fontSize: 12 }}>
              <b style={{ color: '#14532D', fontSize: 13.5 }}>🔗 1. Your Affiliate Link (Earn ₹39 Per Shop Join):</b>
              <p style={{ margin: '4px 0 7px', fontSize: 11, color: '#475569' }}>Share this link with nearby shopkeepers on Sunday &amp; earn ₹39 per verified shop!</p>
              <input type="tel" maxLength={10} placeholder="Enter Your 10-Digit Mobile to Generate Link *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
              <div style={{ background: '#F1F5F9', padding: 8, borderRadius: 8, fontSize: 11, wordBreak: 'break-all', marginBottom: 7 }}>{refLink}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button type="button" onClick={() => { navigator.clipboard?.writeText(refLink); alert('✅ Affiliate Link Copied!'); }} style={{ padding: 9, background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11.5 }}>📋 Copy Link</button>
                <a href={'https://wa.me' + encodeURIComponent(`🏪 Join Govind.shop & grow your shop orders across India! Register here: ${refLink}`)} target="_blank" style={{ padding: 9, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11.5 }}>📲 Share WhatsApp</a>
              </div>
            </div>

            <div style={{ background: '#fff', border: '1.5px solid #0F172A', borderRadius: 12, padding: 12, fontSize: 12 }}>
              <b style={{ fontSize: 13.5 }}>📸 2. Join as Field Shop-Setup Agent (Earn ₹199/Visit):</b>
              <p style={{ margin: '4px 0 7px', fontSize: 11, color: '#475569' }}>Visit shops in your selected area, click product photos &amp; upload their catalog!</p>
              <input placeholder="Student / Agent Full Name *" value={name} onChange={(e) => setName(e.target.value)} style={inp} />
              <input placeholder="Service Area / City / Pincodes you cover *" value={area} onChange={(e) => setArea(e.target.value)} style={inp} />
              <a href={'https://wa.me' + encodeURIComponent(`🎓 GOVIND SHOP-SETUP AGENT REGISTRATION:\nName: ${name}\nMobile: ${ph}\nService Area/Pincode: ${area}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Activate My Service Area →</a>
            </div>
          </>
        ) : (
          <div style={{ background: '#fff', border: '1.5px solid #EAB308', borderRadius: 12, padding: 12, fontSize: 12 }}>
            <b style={{ fontSize: 13.5 }}>📸 Book Govind Agent for Shop Photo &amp; Setup (₹199)</b>
            <p style={{ margin: '4px 0 7px', fontSize: 11, color: '#475569' }}>Our nearby Student/Field Agent will visit your shop, click product photos &amp; set up your online store!</p>
            <input placeholder="Shop Name *" value={shopName} onChange={(e) => setShopName(e.target.value)} style={inp} />
            <input placeholder="Shop Area / Full Address / Pincode *" value={area} onChange={(e) => setArea(e.target.value)} style={inp} />
            <input type="tel" placeholder="Shopkeeper 10-Digit Mobile *" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
            <a href={'https://wa.me' + encodeURIComponent(`📸 BOOK SHOP SETUP AGENT (₹199):\nShop: ${shopName}\nArea: ${area}\nMobile: ${ph}`)} target="_blank" style={{ display: 'block', padding: 11, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>⚡ Book Nearby Setup Agent (₹199) →</a>
          </div>
        )}
      </section>
    </main>
  );
}
