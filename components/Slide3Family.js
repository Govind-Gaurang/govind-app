'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

export default function Slide3Family({ wallet = 0 }) {
  const [earned, setEarned] = useState(Number(wallet) || 0);
  const [showPromo, setShowPromo] = useState(false);
  const [brand, setBrand] = useState('');
  const [link, setLink] = useState('');
  const [paid, setPaid] = useState(false);

  const activeUsers = 100000;
  const finalPrice = Math.round(activeUsers * 0.2 * 3);

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E293B)', color: '#FACC15', padding: 12, borderRadius: 14, border: '2px solid #FACC15', marginBottom: 9 }}>
        <b style={{ fontSize: 13.5, display: 'block' }}>🎬 GOVIND SOCIAL MEDIA EARN FAMILY</b>
        <small style={{ color: '#CBD5E1', fontSize: 10 }}>Official Admin Broadcast Group • Watch Ads &amp; Reels to Earn ₹0.20/Post</small>
        <p style={{ margin: '7px 0', color: '#86EFAC', fontWeight: 'bold', fontSize: 13 }}>💰 My Family Wallet: ₹{earned.toFixed(2)}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button type="button" onClick={() => setEarned((e) => e + 0.2)} style={{ padding: 9, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11 }}>▶️ Watch Admin Ad (+₹0.20)</button>
          <button type="button" onClick={() => { setShowPromo(!showPromo); setPaid(false); }} style={{ padding: 9, background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11 }}>📢 Add Your Promotion</button>
        </div>
      </div>

      {showPromo ? (
        <div style={{ background: '#fff', border: '1.5px solid #16A34A', borderRadius: 12, padding: 11, marginBottom: 9 }}>
          <b style={{ color: '#14532D', fontSize: 13 }}>📢 Promote Your Reel / Poster in Govind Family</b>
          <p style={{ margin: '4px 0 7px', fontSize: 11.5 }}>Current All-India Promotion Package Price: <b style={{ color: '#16A34A', fontSize: 14 }}>₹{finalPrice.toLocaleString()}</b></p>
          <input placeholder="Your Brand / Shop Name *" value={brand} onChange={(e) => setBrand(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
          <input placeholder="Paste Reel / Poster / Photo Drive Link *" value={link} onChange={(e) => setLink(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
          {!paid ? <InstantQrPay amount={finalPrice} title="Govind Family Group Promotion" onPaid={() => setPaid(true)} /> : (
            <a href={'https://wa.me' + encodeURIComponent(`📢 GOVIND FAMILY PROMOTION PAID (₹${finalPrice}):\nBrand: ${brand}\nMedia Link: ${link}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Send Ad to Admin for Group Post →</a>
          )}
        </div>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 12, padding: 10 }}>
          <b style={{ fontSize: 11.5, color: '#1E3A8A' }}>📌 Latest Admin Broadcast Posts (Only Admin Can Post):</b>
          <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, marginTop: 6, border: '1px solid #E2E8F0' }}>
            <b>👑 Welcome to Govind Social Media Earn Family!</b><br />
            <small style={{ color: '#475569' }}>Tap &quot;Watch Admin Ad (+₹0.20)&quot; above on every official reel/poster to earn instant cash!</small>
          </div>
        </div>
      )}
    </section>
  );
}
