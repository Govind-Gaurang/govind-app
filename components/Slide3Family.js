'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import InstantQrPay from './InstantQrPay';

export default function Slide3Family({ wallet = 0 }) {
  const [earned, setEarned] = useState(Number(wallet) || 0);
  const [cfg, setCfg] = useState({ ch_members: 100000, ad_rate: 0.5, ad_mult: 3, watch_reward: 0.2 });
  const [likes, setLikes] = useState(18);
  const [claimed, setClaimed] = useState(false);
  const [openPlus, setOpenPlus] = useState(false);
  const [brand, setBrand] = useState('');
  const [media, setMedia] = useState('');
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    supabase.from('app_settings').select('ch_members,ad_rate,ad_mult,watch_reward').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setCfg((p) => ({ ...p, ...data }));
    });
    const ph = localStorage.getItem('govind_phone');
    if (ph) {
      supabase.from('user_profiles').select('wallet_balance').eq('phone', ph).maybeSingle().then(({ data }) => {
        if (data) setEarned(Number(data.wallet_balance || 0));
      });
    }
  }, []);

  const members = Number(cfg.ch_members || 100000);
  const rew = Number(cfg.watch_reward || 0.2);
  const todayFee = Math.round(members * Number(cfg.ad_rate || 0.5) * Number(cfg.ad_mult || 3));

  async function claimReward() {
    if (claimed) return alert('Reward already claimed for this post!');
    const nextBal = Number((earned + rew).toFixed(2));
    setEarned(nextBal);
    setLikes((l) => l + 1);
    setClaimed(true);
    const ph = localStorage.getItem('govind_phone');
    if (ph) await supabase.from('user_profiles').upsert([{ phone: ph, wallet_balance: nextBal }]);
  }

  return (
    <section style={{ padding: 10, fontSize: 12 }}>
      <style>{`@keyframes adRtl { 0% { transform: translateX(25%); } 100% { transform: translateX(-100%); } }`}</style>
      <div style={{ background: 'linear-gradient(135deg,#064E3B,#0F766E)', color: '#fff', borderRadius: 16, overflow: 'hidden', border: '1.5px solid #10B981' }}>
        <div style={{ padding: '10px 12px', background: 'rgba(0,0,0,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <b style={{ fontSize: 13.5, color: '#FEF08A' }}>👑 Govind Social Media Earn Family</b><br />
            <small style={{ color: '#A7F3D0', fontSize: 10 }}>Govind Official • Admin Only • {members.toLocaleString()} Members</small>
          </div>
          <span style={{ background: '#16A34A', padding: '4px 8px', borderRadius: 10, fontWeight: 'bold', fontSize: 10.5 }}>💰 ₹{earned.toFixed(2)}</span>
        </div>

        <div style={{ background: '#111827', padding: '5px 0', overflow: 'hidden', whiteSpace: 'nowrap', borderBottom: '1px solid #FACC15' }}>
          <span style={{ display: 'inline-block', color: '#FACC15', fontWeight: 'bold', fontSize: 11, animation: 'adRtl 13s linear infinite' }}>📢 Today&apos;s Advertisement Fee in Govind Channel: ₹{todayFee.toLocaleString()} • Tap (+) Button to Post Your Brand Ad →</span>
        </div>

        {openPlus ? (
          <div style={{ padding: 12, background: '#fff', color: '#111' }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px' }}>
              <b style={{ fontSize: 13, color: '#064E3B' }}>➕ Book Channel Promotion</b>
              <button onClick={() => { setOpenPlus(false); setPaid(false); }} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #CBD5E1' }}>✕ Close</button>
            </p>
            <div style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 8, borderRadius: 8, marginBottom: 7, fontSize: 11.5 }}>
              Today&apos;s Live Channel Ad Price: <b style={{ color: '#16A34A', fontSize: 14 }}>₹{todayFee.toLocaleString()}</b><br />
              <small style={{ color: '#713F12' }}>📞 Ad Support Helpline: <b>8401426326</b></small>
            </div>
            <input placeholder="Your Brand / Shop Name *" value={brand} onChange={(e) => setBrand(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            <input placeholder="Reel / Photo / Video Link *" value={media} onChange={(e) => setMedia(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            {!paid ? <InstantQrPay amount={todayFee} title="Govind Channel Ad Fee" onPaid={() => setPaid(true)} /> : (
              <a href={'https://wa.me' + encodeURIComponent(`👑 CHANNEL AD PAID (₹${todayFee}):\nBrand: ${brand}\nMedia: ${media}`)} target="_blank" style={{ display: 'block', padding: 10, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>✅ Send Ad to Admin Panel →</a>
            )}
          </div>
        ) : (
          <div style={{ padding: 11 }}>
            <small style={{ color: '#D1FAE5', fontSize: 10 }}>Govind Official • Admin</small>
            <div style={{ background: '#34D399', color: '#064E3B', borderRadius: 14, padding: 10, marginTop: 4, maxWidth: '88%' }}>
              <div style={{ background: '#065F46', color: '#FEF08A', borderRadius: 10, padding: 16, textAlign: 'center', marginBottom: 7 }}>
                <span style={{ fontSize: 28 }}>🎬</span><br />
                <b>Official Brand Reel &amp; Promo Post</b><br />
                <small>Watch &amp; React to Earn ₹{rew.toFixed(2)} in Govind Wallet!</small>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span onClick={claimReward} style={{ background: '#fff', padding: '4px 9px', borderRadius: 12, fontWeight: 'bold', fontSize: 11, cursor: 'pointer' }}>❤️ {likes} 👍 5 • {claimed ? `✅ +₹${rew.toFixed(2)} in Wallet` : `Tap to Earn ₹${rew.toFixed(2)}`}</span>
                <small style={{ fontSize: 9.5, fontWeight: 'bold' }}>Seen by 52K</small>
              </div>
            </div>

            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.4)', padding: '7px 10px', borderRadius: 12 }}>
              <small style={{ color: '#A7F3D0', fontSize: 10.5 }}>🔒 Only Admin can send messages</small>
              <button onClick={() => setOpenPlus(true)} style={{ width: 34, height: 34, borderRadius: '50%', background: '#FACC15', color: '#111', border: 'none', fontWeight: 'bold', fontSize: 20, lineHeight: '34px', cursor: 'pointer' }}>+</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
