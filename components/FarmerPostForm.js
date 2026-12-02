'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function FarmerPostForm({ grid, defaultCat, myPh, onSaved }) {
  const [m, setM] = useState({ ad_type: 'SELL', cat: defaultCat || 'Buffalo', title: '', details: '', state: 'Gujarat', dist: '', taluka: '', village: '', price: '', name: '', phone: myPh || '', photo: '', boost: false });

  function voiceFill(field) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Voice typing not supported');
    const r = new SR();
    r.lang = 'gu-IN';
    r.onresult = (e) => setM((p) => ({ ...p, [field]: (p[field] ? p[field] + ' ' : '') + e.results[0][0].transcript }));
    r.start();
  }

  function pickImg(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => setM((p) => ({ ...p, photo: String(rd.result || '') }));
    rd.readAsDataURL(file);
  }

  async function postAd(e) {
    e.preventDefault();
    const loc = [m.village, m.taluka, m.dist, m.state].filter(Boolean).join(', ');
    const exp = new Date(Date.now() + 14 * 86400000).toISOString();
    await supabase.from('kisan_market').insert([{ ad_type: m.ad_type, category: m.cat, title: m.title, village_pin: loc, details: m.details, price: Number(m.price || 0), seller_name: m.name, seller_phone: m.phone, photo_url: m.photo || null, is_boosted: m.boost, expires_at: exp }]);
    localStorage.setItem('govind_phone', m.phone);
    alert('✅ Ad Published for 14 Days!');
    if (onSaved) onSaved(m.phone);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13, boxSizing: 'border-box' };

  return (
    <form onSubmit={postAd} style={{ background: '#fff', border: '1.5px solid #16A34A', padding: 12, borderRadius: 14, fontSize: 12 }}>
      <b>➕ Send Farmer Ad ({m.cat})</b>
      <p style={{ display: 'flex', gap: 16, margin: '8px 0' }}>
        <label><input type="radio" checked={m.ad_type === 'BUY'} onChange={() => setM({ ...m, ad_type: 'BUY' })} /> <b>Want to Buy</b></label>
        <label><input type="radio" checked={m.ad_type === 'SELL'} onChange={() => setM({ ...m, ad_type: 'SELL' })} /> <b>Want to Sell</b></label>
      </p>
      <select value={m.cat} onChange={(e) => setM({ ...m, cat: e.target.value })} style={inp}>{grid.slice(1).map(([, n]) => <option key={n} value={n}>{n}</option>)}</select>
      <p style={{ display: 'flex', gap: 5, margin: 0 }}>
        <input placeholder="Title *" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} required style={inp} />
        <span onClick={() => voiceFill('title')} style={{ padding: '8px 10px', background: '#15803D', color: '#fff', borderRadius: 8, height: 20 }}>🎤</span>
      </p>
      <p style={{ display: 'flex', gap: 5, margin: 0 }}>
        <input placeholder="Full Details (Milk, Model, Borewell) *" value={m.details} onChange={(e) => setM({ ...m, details: e.target.value })} required style={inp} />
        <span onClick={() => voiceFill('details')} style={{ padding: '8px 10px', background: '#15803D', color: '#fff', borderRadius: 8, height: 20 }}>🎤</span>
      </p>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
        <input placeholder="State *" value={m.state} onChange={(e) => setM({ ...m, state: e.target.value })} required style={inp} />
        <input placeholder="District *" value={m.dist} onChange={(e) => setM({ ...m, dist: e.target.value })} required style={inp} />
      </p>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
        <input placeholder="Taluka *" value={m.taluka} onChange={(e) => setM({ ...m, taluka: e.target.value })} required style={inp} />
        <input placeholder="Village *" value={m.village} onChange={(e) => setM({ ...m, village: e.target.value })} required style={inp} />
      </p>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: 0 }}>
        <input type="number" placeholder="Approx Price ₹ *" value={m.price} onChange={(e) => setM({ ...m, price: e.target.value })} required style={inp} />
        <input type="tel" placeholder="Mobile *" value={m.phone} onChange={(e) => setM({ ...m, phone: e.target.value })} required style={inp} />
      </p>
      <input placeholder="Your Name *" value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} required style={inp} />
      <div style={{ background: '#F8FAFC', border: '1px dashed #94A3B8', padding: 8, borderRadius: 8, marginBottom: 8 }}>
        <b>📸 Upload Photo:</b> <input type="file" accept="image/*" onChange={pickImg} style={{ fontSize: 11 }} />
      </div>
      <label style={{ display: 'block', background: '#FEF9C3', border: '1px solid #EAB308', padding: 8, borderRadius: 8, marginBottom: 8 }}>
        <input type="checkbox" checked={m.boost} onChange={(e) => setM({ ...m, boost: e.target.checked })} /> <b>👑 Top Pin + Verified Blue Tick ☑️ (₹500 Plan)</b>
      </label>
      <button type="submit" style={{ width: '100%', padding: 11, background: '#15803D', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send Ad Now</button>
    </form>
  );
}
