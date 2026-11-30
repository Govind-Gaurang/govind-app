'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SocialEarnModal({ open, onClose, phone, wallet, setWallet }) {
  const [cfg, setCfg] = useState({ fb_link: '#', ig_link: '#', wa_group: '#', promo_video: 'Govind Mega Offer! Watch & Earn.' });
  const [sec, setSec] = useState(5);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSec(5); setClaimed(false);
    supabase.from('app_settings').select('fb_link,ig_link,wa_group,promo_video').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg(data));
  }, [open]);

  useEffect(() => {
    if (!open || sec <= 0) return;
    const t = setTimeout(() => setSec(sec - 1), 1000);
    return () => clearTimeout(t);
  }, [open, sec]);

  async function claim() {
    if (!phone) return alert('Please Login with Mobile first to earn Shopping Wallet!');
    const next = Number((Number(wallet || 0) + 0.01).toFixed(2));
    await supabase.from('user_profiles').upsert({ phone, wallet_balance: next });
    setWallet(next); setClaimed(true);
  }

  if (!open) return null;
  const adMsg = encodeURIComponent('Hello Govind App! I want to advertise my business on Govind App, WhatsApp, Instagram & Facebook groups.');

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: '100%', maxWidth: 420, borderRadius: 18, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <strong style={{ fontSize: 15 }}>📢 Advertise, Social & Watch-to-Earn</strong>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 18 }}>✕</button>
        </div>
        <div style={{ background: '#FEF9C3', padding: 10, borderRadius: 12, marginBottom: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#854D0E' }}>💰 Govind Shopping Wallet (Use on Orders)</div>
          <strong style={{ fontSize: 20, color: '#16A34A' }}>₹{Number(wallet || 0).toFixed(2)}</strong>
        </div>
        <div style={{ background: '#111827', color: '#fff', padding: 12, borderRadius: 12, textAlign: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: '#FACC15', marginBottom: 4 }}>🎬 SPONSORED REEL / AD</div>
          <div style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 8 }}>{cfg.promo_video}</div>
          {claimed ? <span style={{ color: '#4ADE80', fontWeight: 'bold', fontSize: 12 }}>✅ +₹0.01 Added to Shopping Wallet!</span> : (
            <button disabled={sec > 0} onClick={claim} style={{ background: sec > 0 ? '#4B5563' : '#16A34A', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}>
              {sec > 0 ? `Watch ${sec}s to Earn ₹0.01...` : '🎁 Claim +₹0.01 Now'}
            </button>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
          <a href={cfg.wa_group} target="_blank" style={{ background: '#25D366', color: '#fff', padding: 8, borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontSize: 11, fontWeight: 'bold' }}>💬 WhatsApp</a>
          <a href={cfg.ig_link} target="_blank" style={{ background: '#E1306C', color: '#fff', padding: 8, borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontSize: 11, fontWeight: 'bold' }}>📸 Instagram</a>
          <a href={cfg.fb_link} target="_blank" style={{ background: '#1877F2', color: '#fff', padding: 8, borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontSize: 11, fontWeight: 'bold' }}>📘 Facebook</a>
        </div>
        <a href={`https://wa.me{adMsg}`} target="_blank" style={{ display: 'block', background: '#FACC15', color: '#111', padding: 10, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 12 }}>📢 Promote Your Business / Book Ad →</a>
      </div>
    </div>
  );
}
