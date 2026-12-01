'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { OtpScreen } from '../components/AuthBox';
import BottomBar from '../components/BottomBar';
import SideDrawer from '../components/SideDrawer';
import GovindLogo from '../components/GovindLogo';
import HelpChat from '../components/HelpChat';
import BankHub from '../components/BankHub';
import UserZone from '../components/UserZone';

export default function HomePage() {
  const [tab, setTab] = useState('home');
  const [menu, setMenu] = useState(false);
  const [pop, setPop] = useState('');
  const [ph, setPh] = useState('');
  const [otp, setOtp] = useState(true);
  const [prof, setProf] = useState({ full_name: '', pincode: '', area_text: '', address: '', wallet_balance: 0 });
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [shops, setShops] = useState([]);
  const [cat, setCat] = useState('');
  const [bank, setBank] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const s = localStorage.getItem('govind_phone');
    if (s) { setPh(s); setOtp(false); load(s); }
    supabase.from('categories').select('*').then(({ data }) => data && setCats(data));
    supabase.from('shops').select('*').eq('status', 'approved').then(({ data }) => data && setShops(data));
  }, []);

  async function load(p) {
    const { data } = await supabase.from('user_profiles').select('*').eq('phone', p).maybeSingle();
    if (data) setProf(data);
    const { data: o } = await supabase.from('orders').select('*').eq('customer_phone', p);
    if (o) setOrders(o);
  }

  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fCats = cats.filter((c) => !wds.length || wds.every((w) => (c.name_en || '').toLowerCase().includes(w)));
  const fShops = shops.filter((s) => {
    const h = ((s.shop_name_en || '') + ' ' + (s.category_name || '') + ' ' + (s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase();
    const ok = !cat || (cat === 'BANK' ? /bank|mitra|aeps|csp|finance|loan/i.test(h) : cat === 'CER' ? /ceramic|tiles|sanitary|industries|marble|hardware/i.test(h) : h.includes(cat.toLowerCase()));
    const bOk = !bank || h.includes(bank.split(' ').toLowerCase());
    return ok && bOk && (!wds.length || wds.every((w) => h.includes(w)));
  });

  const nav = [
    { icon: '🏠', label: 'Home', onClick: () => setTab('home') },
    { icon: '🏦', label: 'Banking Sector (All India)', onClick: () => { setCat('BANK'); setTab('home'); } },
    { icon: '🗂️', label: 'Services (' + cats.length + ')', onClick: () => setTab('cats') },
    { icon: '🧱', label: 'Ceramic & Morbi Tiles', onClick: () => { setCat('CER'); setTab('home'); } },
    { icon: '🎬', label: 'Ads & Earn ₹', onClick: () => setPop('earn') },
    { icon: '🏪', label: 'Add Shop / Bank Agent', href: '/vendor' },
    { icon: '🛵', label: 'Delivery', href: '/delivery' },
    { icon: '🚨', label: 'Emergency', onClick: () => setPop('sos') }
  ];

  const fb = { borderRadius: 12, padding: '8px 4px', fontWeight: 'bold', fontSize: 11, border: '1px solid #fff' };
  if (otp) return <OtpScreen onSuccess={(p) => { setPh(p); setOtp(false); load(p); }} onSkip={() => setOtp(false)} />;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 125 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <HelpChat open={pop === 'help'} onClose={() => setPop('')} />
      {pop === 'sos' && <section onClick={() => setPop('')} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, padding: 16 }}><p style={{ background: '#fff', padding: 14, borderRadius: 14 }}><b>🚨 Emergency</b> <button onClick={() => setPop('')} style={{ float: 'right' }}>✕</button><br /><br /><a href="tel:112">🚓 112</a> • <a href="tel:108">🚑 108</a> • <a href="tel:181">👩 181</a> • <a href="tel:1962">🐄 1962</a> • <a href="tel:1930">💻 1930</a></p></section>}
      {pop === 'earn' && <section onClick={() => setPop('')} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120, padding: 16 }}><p onClick={(e) => e.stopPropagation()} style={{ background: '#fff', padding: 14, borderRadius: 14 }}><b>🎬 Watch & Ads</b> <button onClick={() => setPop('')} style={{ float: 'right' }}>✕</button><br />Wallet: <b>₹{Number(prof.wallet_balance || 0).toFixed(2)}</b><br /><button onClick={async () => { if (!ph) return alert('Login first'); const w = Number((Number(prof.wallet_balance || 0) + 0.01).toFixed(2)); await supabase.from('user_profiles').upsert({ phone: ph, wallet_balance: w }); setProf({ ...prof, wallet_balance: w }); }} style={{ width: '100%', padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, margin: '8px 0' }}>🎁 Watch Ad +₹0.01</button><a href="https://wa.me" target="_blank" style={{ display: 'block', padding: 9, background: '#FACC15', textAlign: 'center', borderRadius: 8 }}>📢 Book Ad →</a></p></section>}
      <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><button onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 8, width: 32, height: 32 }}>☰</button><GovindLogo size={28} /><b>Govind • All India</b></span><span style={{ display: 'flex', gap: 5 }}><button onClick={() => setPop('earn')} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 12, fontSize: 11, fontWeight: 'bold' }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</button><button onClick={() => setPop('help')} style={{ background: '#fff', border: 'none', padding: '5px 8px', borderRadius: 12, fontSize: 11, fontWeight: 'bold' }}>🎧 Help</button></span></p>
        <input placeholder='🔍 Search Bank Agent, City, Tiles, Shop...' value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} />
      </header>
      {tab === 'home' && <section style={{ padding: 12 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 10px' }}><a href="/vendor" style={{ background: '#FEF9C3', padding: 9, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🏪 Add Shop / Agent →</a><a href="/delivery" style={{ background: '#FEF9C3', padding: 9, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🛵 Delivery →</a></p>
        <button onClick={() => { setCat(cat === 'BANK' ? '' : 'BANK'); setBank(''); }} style={{ width: '100%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#fff', padding: '15px 10px', borderRadius: 16, border: '3px solid #FACC15', marginBottom: 12 }}><b style={{ fontSize: 16, display: 'block' }}>🏦 BANKING SECTOR (ALL INDIA)</b><span style={{ fontSize: 11, color: '#FEF08A' }}>HDFC • SBI • BOB • ICICI • Axis • Kotak Home Visit →</span></button>
        {cat === 'BANK' && <BankHub selBank={bank} setSelBank={setBank} onClose={() => { setCat(''); setBank(''); }} />}
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services</b><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#16A34A' }}>All ({cats.length}) →</span></p>
        <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, margin: '0 0 8px' }}>{fCats.slice(0, 6).map((c) => <button key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff' }}><span style={{ fontSize: 22, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></button>)}</p>
        <b>🏪 Verified Agents & Stores ({fShops.length})</b>
        {fShops.map((s) => <a key={s.id} href={'/shop/' + s.id} style={{ background: '#fff', padding: 10, borderRadius: 10, border: '1px solid #ddd', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span><b>{s.shop_name_en}</b><br /><small>{s.category_name} • {s.area_text}</small></span><span style={{ background: '#16A34A', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 11 }}>Open</span></a>)}
      </section>}
      {tab === 'cats' && <section style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{fCats.map((c) => <button key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></button>)}</section>}
      {(tab === 'account' || tab === 'cart') && <UserZone tab={tab} userPhone={ph} prof={prof} setProf={setProf} orders={orders} reload={() => load(ph)} onLogin={() => setOtp(true)} onHome={() => setTab('home')} />}
      <p style={{ position: 'fixed', bottom: 52, left: 0, right: 0, maxWidth: 480, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, padding: '5px 8px', zIndex: 45 }}><button onClick={() => { setCat(cat === 'CER' ? '' : 'CER'); setTab('home'); }} style={{ ...fb, background: '#1E293B', color: '#FACC15' }}>🧱 Ceramic</button><button onClick={() => setPop('earn')} style={{ ...fb, background: '#16A34A', color: '#fff' }}>🎬 Earn/Ads</button><button onClick={() => setPop('sos')} style={{ ...fb, background: '#DC2626', color: '#fff' }}>🚨 SOS</button></p>
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
