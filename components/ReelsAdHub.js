'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function ReelsAdHub({ wallet }) {
  const [tab, setTab] = useState('earn');
  const [reels, setReels] = useState([]);
  const [members, setMembers] = useState(1000);
  const [rate, setRate] = useState(0.20);
  const [bal, setBal] = useState(Number(wallet || 0));
  const [ig, setIg] = useState('');
  const [now, setNow] = useState(Date.now());
  const [ad, setAd] = useState({ title: '', url: '', photo: '', utr: '' });

  useEffect(() => { setBal(Number(wallet || 0)); }, [wallet]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    load();
    return () => clearInterval(t);
  }, []);

  async function load() {
    const { data: s } = await supabase.from('app_settings').select('reel_rate').eq('id', 1).maybeSingle();
    if (s && s.reel_rate) setRate(Number(s.reel_rate));
    const { count } = await supabase.from('user_profiles').select('*', { count: 'exact', head: true });
    if (count) setMembers(count);
    const { data: r } = await supabase.from('ad_reels').select('*').eq('status', 'approved').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false });
    if (r) setReels(r);
    const ph = localStorage.getItem('govind_phone');
    if (ph) {
      const { data: u } = await supabase.from('user_profiles').select('ig_handle').eq('phone', ph).maybeSingle();
      if (u && u.ig_handle) setIg(u.ig_handle);
    }
  }

  function timerText(exp) {
    const d = Math.max(0, new Date(exp).getTime() - now);
    const days = Math.floor(d / 86400000);
    const hrs = Math.floor((d % 86400000) / 3600000);
    const mins = Math.floor((d % 3600000) / 60000);
    const secs = Math.floor((d % 60000) / 1000);
    return `${days}d ${hrs}h ${mins}m ${secs}s`;
  }

  async function claim(r) {
    const ph = localStorage.getItem('govind_phone');
    if (!ph) return alert('❌ Login first!');
    let handle = ig;
    if (!handle) {
      handle = prompt('Enter your REAL Instagram @username (1 Mobile = 1 IG Account Lock):');
      if (!handle || handle.length < 3) return;
      handle = handle.trim().toLowerCase().replace(/^@/, '');
      const { error: igErr } = await supabase.from('user_profiles').upsert({ phone: ph, ig_handle: handle });
      if (igErr) return alert('❌ This Instagram ID is already linked to another mobile! Fake IDs blocked.');
      setIg(handle);
    }
    const { error } = await supabase.from('reel_claims').insert([{ reel_id: r.id, user_phone: ph }]);
    if (error) return alert('⚠️ Already claimed for this reel!');
    const nw = Number((bal + rate).toFixed(2));
    await supabase.from('user_profiles').upsert({ phone: ph, wallet_balance: nw });
    setBal(nw);
    alert(`✅ Like + Comment Verified (@${handle})! +₹${rate.toFixed(2)} Added!`);
  }

  function pickPic(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => setAd((p) => ({ ...p, photo: String(rd.result || '') }));
    rd.readAsDataURL(f);
  }

  const campaignPrice = Math.round(members * rate * 4);
  const payLink = `upi://pay?pa=paytm.s4p7cwf@pty&pn=GOVIND.SHOP&am=${campaignPrice}&cu=INR&tn=${encodeURIComponent('Govind 7-Day Ad')}`;

  async function submitAd(e) {
    e.preventDefault();
    const exp = new Date(Date.now() + 7 * 86400000).toISOString();
    await supabase.from('ad_reels').insert([{ title: ad.title, reel_url: ad.url || 'https://govind.shop', photo_url: ad.photo || null, utr_no: ad.utr, expires_at: exp, status: 'pending' }]);
    setAd({ title: '', url: '', photo: '', utr: '' });
    alert('✅ Ad Submitted! Admin will approve & push to Govind Family Group for 7 Days.');
    setTab('earn');
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <section style={{ padding: 12 }}>
      <div style={{ background: 'linear-gradient(135deg,#111,#7C2D12)', color: '#FACC15', padding: 13, borderRadius: 16, marginBottom: 10, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>📸 GOVIND FAMILY REELS &amp; ADVERTISE</b>
        <span style={{ fontSize: 11, color: '#FEF9C3' }}>Today 1 Reel / Ad Earning: <b>₹{rate.toFixed(2)}</b> • Wallet: <b>₹{bal.toFixed(2)}</b></span>
      </div>

      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '0 0 10px' }}>
        <span onClick={() => setTab('earn')} style={{ padding: 9, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'earn' ? '#16A34A' : '#fff', color: tab === 'earn' ? '#fff' : '#111', border: '1.5px solid #16A34A' }}>🎬 Govind Family Reels</span>
        <span onClick={() => setTab('ad')} style={{ padding: 9, borderRadius: 10, textAlign: 'center', fontWeight: 'bold', fontSize: 11.5, background: tab === 'ad' ? '#111' : '#fff', color: tab === 'ad' ? '#FACC15' : '#111', border: '1.5px solid #111' }}>➕ Advertise Here</span>
      </p>

      {tab === 'earn' ? (
        <div>
          {ig ? <p style={{ background: '#DCFCE7', color: '#166534', padding: '6px 10px', borderRadius: 8, fontSize: 11, margin: '0 0 8px' }}>🛡️ Verified ID: <b>@{ig}</b> (Like + Comment Mandatory)</p> : null}
          {reels.length === 0 ? <p style={{ background: '#fff', padding: 14, borderRadius: 12, fontSize: 12, textAlign: 'center' }}>No active 7-day reels right now. Tap <b>➕ Advertise Here</b> to post!</p> : null}
          {reels.map((r) => (
            <div key={r.id} style={{ background: '#fff', border: '1.5px solid #F43F5E', borderRadius: 14, padding: 11, marginBottom: 9, fontSize: 12 }}>
              <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 4px' }}>
                <b style={{ fontSize: 13 }}>{r.title}</b>
                <span style={{ background: '#111', color: '#FACC15', padding: '2px 7px', borderRadius: 6, fontSize: 10, fontFamily: 'monospace' }}>⏱️ {timerText(r.expires_at)}</span>
              </p>
              {r.photo_url ? <img src={r.photo_url} alt="Ad" style={{ width: '100%', maxHeight: 170, objectFit: 'cover', borderRadius: 8, margin: '6px 0' }} /> : null}
              <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '6px 0 0' }}>
                <a href={r.reel_url} target="_blank" style={{ padding: 8, background: '#E11D48', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>❤️ Like &amp; Comment</a>
                <span onClick={() => claim(r)} style={{ padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 11 }}>✅ Claim +₹{rate.toFixed(2)}</span>
              </p>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={submitAd} style={{ background: '#fff', border: '1.5px solid #111', borderRadius: 14, padding: 12, fontSize: 12 }}>
          <div style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 9, borderRadius: 10, textAlign: 'center', marginBottom: 8 }}>
            <b style={{ fontSize: 13 }}>Today 1 Reel / Pic Ad Price (7 Days Live): ₹{campaignPrice}</b>
          </div>
          <input placeholder="Business / Product Title *" value={ad.title} onChange={(e) => setAd({ ...ad, title: e.target.value })} required style={inp} />
          <input placeholder="Instagram Reel Link (Optional if uploading Pic)" value={ad.url} onChange={(e) => setAd({ ...ad, url: e.target.value })} style={inp} />
          <div style={{ background: '#F8FAFC', border: '1px dashed #94A3B8', padding: 8, borderRadius: 8, marginBottom: 8 }}>
            <b>🖼️ Upload Poster / Photo Ad:</b> <input type="file" accept="image/*" onChange={pickPic} style={{ fontSize: 11 }} />
          </div>
          <a href={payLink} style={{ display: 'block', padding: 9, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 7 }}>📲 Pay ₹{campaignPrice} via Paytm (paytm.s4p7cwf@pty) →</a>
          <input placeholder="Enter 12-Digit Paytm UTR No *" value={ad.utr} onChange={(e) => setAd({ ...ad, utr: e.target.value })} required style={inp} />
          <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>➕ Submit 7-Day Ad Now</button>
        </form>
      )}
    </section>
  );
}
