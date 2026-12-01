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
import FloatingHub from '../components/FloatingHub';
import SosModal from '../components/SosModal';
import SocialEarnModal from '../components/SocialEarnModal';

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
  const [sub, setSub] = useState('');
  const [gen, setGen] = useState('');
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
    const h = ((s.shop_name_en || '') + ' ' + (s.category_name || '') + ' ' + (s.extra_categories || '') + ' ' + (s.area_text || '') + ' ' + (s.pincode || '')).toLowerCase();
    const ok = !cat || (cat === 'BANK' ? /bank|mitra|aeps|csp|finance|loan/i.test(h) : cat === 'CER' ? /ceramic|tiles|sanitary|industries|marble|hardware/i.test(h) : h.includes(cat.toLowerCase()));
    const bOk = !bank || h.includes(bank.split(' ')[0].toLowerCase());
    return ok && bOk && (!sub || s.sub_type === sub) && (!gen || s.gender === gen) && (!wds.length || wds.every((w) => h.includes(w)));
  });

  const nav = [
    { icon: '🏠', label: 'Home', onClick: () => setTab('home') },
    { icon: '🏦', label: 'All-India Banking Sector', onClick: () => { setCat('BANK'); setTab('home'); } },
    { icon: '🗂️', label: 'All Services (' + cats.length + ')', onClick: () => setTab('cats') },
    { icon: '🧱', label: 'Ceramic & Morbi Tiles', onClick: () => { setCat('CER'); setTab('home'); } },
    { icon: '🎬', label: 'Ads & Earn ₹', onClick: () => setPop('earn') },
    { icon: '🏪', label: 'Add Shop / Bank Agent', href: '/vendor' },
    { icon: '🛵', label: 'Delivery Partner', href: '/delivery' },
    { icon: '🚨', label: 'Emergency', onClick: () => setPop('sos') }
  ];

  if (otp) return <OtpScreen onSuccess={(p) => { setPh(p); setOtp(false); load(p); }} onSkip={() => setOtp(false)} />;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', paddingBottom: 125 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind" items={nav} />
      <HelpChat open={pop === 'help'} onClose={() => setPop('')} />
      <SosModal open={pop === 'sos'} onClose={() => setPop('')} />
      <SocialEarnModal open={pop === 'earn'} onClose={() => setPop('')} phone={ph} wallet={prof.wallet_balance} setWallet={(w) => setProf({ ...prof, wallet_balance: w })} />
      <header style={{ background: '#FACC15', padding: 12, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><button onClick={() => setMenu(true)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 8, width: 32, height: 32 }}>☰</button><GovindLogo size={28} /><b>Govind • All India</b></span><span style={{ display: 'flex', gap: 5 }}><button onClick={() => setPop('earn')} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 12, fontSize: 11, fontWeight: 'bold' }}>💰 ₹{Number(prof.wallet_balance || 0).toFixed(2)}</button><button onClick={() => setPop('help')} style={{ background: '#fff', border: 'none', padding: '5px 8px', borderRadius: 12, fontSize: 11, fontWeight: 'bold' }}>🎧 Help</button></span></p>
        <input placeholder='🔍 Search Bank Agent, City, Tiles, Shop...' value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 10, border: 'none', boxSizing: 'border-box' }} />
      </header>
      {tab === 'home' && <section style={{ padding: 12 }}>
        <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '0 0 10px' }}><a href="/vendor" style={{ background: '#FEF9C3', padding: 9, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🏪 Add Shop / Bank Agent →</a><a href="/delivery" style={{ background: '#FEF9C3', padding: 9, borderRadius: 12, textDecoration: 'none', color: '#111', fontSize: 12, fontWeight: 'bold' }}>🛵 Delivery Partner →</a></p>
        <button onClick={() => { setCat(cat === 'BANK' ? '' : 'BANK'); setBank(''); }} style={{ width: '100%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#fff', padding: '16px 12px', borderRadius: 16, border: '3px solid #FACC15', marginBottom: 12, textAlign: 'center' }}><b style={{ fontSize: 17, display: 'block' }}>🏦 BANKING SECTOR (ALL INDIA)</b><span style={{ fontSize: 12, color: '#FEF08A' }}>HDFC • SBI • BOB • ICICI • Axis • Kotak Home Visit →</span></button>
        {cat === 'BANK' && <BankHub selBank={bank} setSelBank={setBank} onClose={() => { setCat(''); setBank(''); }} />}
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}><b>Services</b><span onClick={() => setTab('cats')} style={{ fontSize: 12, color: '#16A34A' }}>All ({cats.length}) →</span></p>
        <p style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, margin: '0 0 8px' }}>{fCats.slice(0, 6).map((c) => <button key={c.id} onClick={() => setCat(cat === c.name_en ? '' : c.name_en)} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff' }}><span style={{ fontSize: 22, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></button>)}</p>
        <p style={{ display: 'flex', gap: 4, overflowX: 'auto', margin: '0 0 8px' }}>{['Buy New', 'Repairing', 'Parts', 'Rental'].map((t) => <button key={t} onClick={() => setSub(sub === t ? '' : t)} style={{ padding: '4px 8px', borderRadius: 10, border: '1px solid #ccc', background: sub === t ? '#111' : '#fff', color: sub === t ? '#fff' : '#111', fontSize: 10 }}>{t}</button>)}{['Male', 'Female'].map((g) => <button key={g} onClick={() => setGen(gen === g ? '' : g)} style={{ padding: '4px 8px', borderRadius: 10, border: '1px solid #ccc', background: gen === g ? '#2563EB' : '#fff', color: gen === g ? '#fff' : '#111', fontSize: 10 }}>{g}</button>)}</p>
        <b>🏪 Verified Agents & Stores ({fShops.length})</b>
        {fShops.map((s) => <a key={s.id} href={'/shop/' + s.id} style={{ background: '#fff', padding: 10, borderRadius: 10, border: '1px solid #ddd', textDecoration: 'none', color: '#111', display: 'flex', justifyContent: 'space-between', marginTop: 6 }}><span><b>{s.shop_name_en}</b><br /><small>{s.category_name} • {s.area_text}</small></span><span style={{ background: '#16A34A', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 11 }}>Open</span></a>)}
      </section>}
      {tab === 'cats' && <section style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{fCats.map((c) => <button key={c.id} onClick={() => { setCat(c.name_en); setTab('home'); }} style={{ padding: 8, borderRadius: 10, border: '1px solid #ddd', background: '#fff' }}><span style={{ fontSize: 20, display: 'block' }}>{c.icon || '🛍️'}</span><b style={{ fontSize: 10 }}>{c.name_en}</b></button>)}</section>}
      {(tab === 'account' || tab === 'cart') && <UserZone tab={tab} userPhone={ph} prof={prof} setProf={setProf} orders={orders} reload={() => load(ph)} onLogin={() => setOtp(true)} onHome={() => setTab('home')} />}
      <FloatingHub isCer={cat === 'CER'} onCer={() => { setCat(cat === 'CER' ? '' : 'CER'); setTab('home'); }} wallet={prof.wallet_balance} onEarn={() => setPop('earn')} onSos={() => setPop('sos')} />
      <BottomBar tab={tab} setTab={setTab} cartCount={0} />
    </main>
  );
}
