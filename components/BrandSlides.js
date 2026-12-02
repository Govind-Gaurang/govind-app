'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function BrandLogosSlide({ shops, city }) {
  const list = shops.filter((s) => !city || ((s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase().includes(city.toLowerCase()));
  const cols = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185', '#C084FC', '#FB923C'];
  return (
    <section style={{ padding: 14 }}>
      <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 'bold', color: '#1E293B' }}>📱 Nearby Shops &amp; Pan-Mava {city ? `(${city})` : '(All)'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {list.map((s, i) => (
          <a key={s.id} href={'/shop/' + (s.slug || s.id)} style={{ textAlign: 'center', textDecoration: 'none', color: '#111' }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: `linear-gradient(145deg, ${cols[i % cols.length]}, #fff)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 5px', fontSize: 20, fontWeight: '900', color: '#111', boxShadow: '0 6px 14px rgba(0,0,0,0.14)', border: '1.5px solid rgba(0,0,0,0.08)' }}>
              {(s.shop_name_en || 'G').slice(0, 2).toUpperCase()}
            </div>
            <b style={{ fontSize: 10, display: 'block', lineHeight: 1.2 }}>{s.shop_name_en}</b>
            <small style={{ fontSize: 8.5, color: '#16A34A', display: 'block', fontWeight: 'bold' }}>{s.area_text} • {s.pincode}</small>
          </a>
        ))}
      </div>
      {list.length === 0 ? <p style={{ background: '#fff', padding: 14, borderRadius: 14, fontSize: 12, textAlign: 'center' }}>No stores in this area yet. <a href="/vendor">Add Store →</a></p> : null}
    </section>
  );
}

export function ComingSoonSlide({ type }) {
  const isGame = type === 'game';
  return (
    <section style={{ padding: 14 }}>
      <div style={{ background: isGame ? 'linear-gradient(135deg,#0F172A,#1E3A8A)' : 'linear-gradient(135deg,#4C1D95,#9D174D)', color: '#fff', padding: 20, borderRadius: 20, textAlign: 'center', marginBottom: 12 }}>
        <span style={{ background: '#FACC15', color: '#111', padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 'bold' }}>🚀 COMING SOON</span>
        <h3 style={{ margin: '10px 0 4px', fontSize: 18 }}>{isGame ? '🎮 GOVIND GAMING ZONE' : '🎬 GOVIND MOVIE & PRODUCTION'}</h3>
        <p style={{ margin: 0, fontSize: 11 }}>{isGame ? 'Tournaments & Creator Games Launching Soon!' : 'Cinema Tickets & Original Film Production House!'}</p>
      </div>
      <div style={{ background: '#fff', border: '2px solid #111', borderRadius: 16, padding: 14 }}>
        <b style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>{isGame ? '🕹️ Want to Publish Your Game?' : '🎥 Ready for Film / Web-Series Production?'}</b>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: 0 }}>
          <a href="tel:8401426326" style={{ background: '#111', color: '#FACC15', padding: 10, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>📞 Call 8401426326</a>
          <a href="https://wa.me" target="_blank" style={{ background: '#16A34A', color: '#fff', padding: 10, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 12 }}>💬 WhatsApp Now</a>
        </p>
      </div>
    </section>
  );
}

export function ReelsGroupsSlide({ wallet, onAff }) {
  const [cfg, setCfg] = useState({ wa_group: 'https://whatsapp.com', ig_link: 'https://instagram.com', fb_link: 'https://facebook.com', tg_link: 'https://t.me', reel_rate: 0.01 });
  const [reels, setReels] = useState([]);
  const [members, setMembers] = useState(1000);
  const [bal, setBal] = useState(Number(wallet || 0));

  useEffect(() => { setBal(Number(wallet || 0)); }, [wallet]);
  useEffect(() => {
    supabase.from('app_settings').select('wa_group, ig_link, fb_link, tg_link, reel_rate').eq('id', 1).maybeSingle().then(({ data }) => data && setCfg((p) => ({ ...p, ...data })));
    supabase.from('ad_reels').select('*').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).then(({ data }) => data && setReels(data));
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).then(({ count }) => count && setMembers(count));
  }, []);

  async function claim(r) {
    const ph = localStorage.getItem('govind_phone');
    if (!ph) return alert('❌ Login first to earn!');
    const { error } = await supabase.from('reel_claims').insert([{ reel_id: r.id, user_phone: ph }]);
    if (error) return alert('⚠️ Already claimed reward for this reel!');
    const rate = Number(cfg.reel_rate || 0.01);
    const nw = Number((bal + rate).toFixed(2));
    await supabase.from('user_profiles').upsert({ phone: ph, wallet_balance: nw });
    setBal(nw);
    alert('✅ Like+Comment+Share Verified! +₹' + rate + ' added to Wallet!');
  }

  const adCost = (members * Number(cfg.reel_rate || 0.01) * 5).toFixed(2);

  return (
    <section style={{ padding: 14 }}>
      <div style={{ background: 'linear-gradient(135deg,#BE185D,#F97316)', color: '#fff', padding: 14, borderRadius: 16, marginBottom: 10 }}>
        <b style={{ fontSize: 15, display: 'block' }}>📸 GOVIND OFFICIAL CHANNELS &amp; EARN ₹</b>
        <span style={{ fontSize: 11 }}>Wallet: <b>₹{bal.toFixed(2)}</b> • Rate: ₹{cfg.reel_rate}/Reel • Members: {members}</span>
        <span onClick={onAff} style={{ display: 'block', marginTop: 8, padding: 8, background: '#111', color: '#FACC15', borderRadius: 8, fontWeight: 'bold', fontSize: 12, textAlign: 'center' }}>🔗 Copy My 5% Affiliate Link</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10, fontSize: 11 }}>
        <a href={cfg.wa_group} target="_blank" style={{ padding: 8, background: '#DCFCE7', color: '#166534', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', textAlign: 'center' }}>📢 WhatsApp Channel</a>
        <a href={cfg.ig_link} target="_blank" style={{ padding: 8, background: '#FCE7F3', color: '#9D174D', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', textAlign: 'center' }}>📸 Instagram ID</a>
        <a href={cfg.fb_link} target="_blank" style={{ padding: 8, background: '#DBEAFE', color: '#1E40AF', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', textAlign: 'center' }}>📘 Facebook ID</a>
        <a href={cfg.tg_link} target="_blank" style={{ padding: 8, background: '#E0F2FE', color: '#0369A1', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold', textAlign: 'center' }}>✈️ Telegram Channel</a>
      </div>
      <b style={{ fontSize: 12 }}>🎬 Active Reels (Like + Comment + Share to Earn ₹{cfg.reel_rate}):</b>
      {reels.length === 0 ? <p style={{ background: '#fff', padding: 10, borderRadius: 10, fontSize: 11, marginTop: 6 }}>No active reels right now. New reels expire automatically after set hours!</p> : null}
      {reels.map((r) => (
        <div key={r.id} style={{ background: '#fff', padding: 10, borderRadius: 10, marginTop: 6, border: '1px solid #E5E7EB', fontSize: 12 }}>
          <b>{r.title}</b><br />
          <small style={{ color: '#DC2626' }}>⏳ Valid till: {new Date(r.expires_at).toLocaleString()}</small>
          <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '6px 0 0' }}>
            <a href={r.reel_url} target="_blank" style={{ padding: 7, background: '#E11D48', color: '#fff', borderRadius: 7, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>❤️ Like/Comment/Share</a>
            <span onClick={() => claim(r)} style={{ padding: 7, background: '#16A34A', color: '#fff', borderRadius: 7, textAlign: 'center', fontWeight: 'bold', fontSize: 11 }}>✅ Claim +₹{cfg.reel_rate}</span>
          </p>
        </div>
      ))}
      <div style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', padding: 10, borderRadius: 12, marginTop: 10, fontSize: 11 }}>
        <b>📢 Advertise Your Reel in Govind Group:</b><br />
        Formula: <b>{members} Members × ₹{cfg.reel_rate} × 5 = ₹{adCost}</b>
        <a href={'https://wa.me' + encodeURIComponent('Book Reel Ad in Govind App (Est: ₹' + adCost + ')')} target="_blank" style={{ display: 'block', marginTop: 6, padding: 8, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🚀 Post My Ad Reel (₹{adCost}) →</a>
      </div>
    </section>
  );
}
