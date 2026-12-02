'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import SideDrawer from '../../components/SideDrawer';
import FarmerPostForm from '../../components/FarmerPostForm';
import FarmAuctionBox from '../../components/FarmAuctionBox';

const GRID = [
  ['🔨', 'Live Auction'], ['🐃', 'Buffalo'], ['🐄', 'Cow'], ['🐂', 'Bull / Ox'],
  ['🚜', 'Tractor'], ['🚜', 'Mini Tractor'], ['🛒', 'Trolley'], ['🏗️', 'JCB / Poclain'],
  ['⚙️', 'Rotavator'], ['🌾', 'Thresher'], ['🌱', 'Seed Drill'], ['💧', 'Drip & Pipe'],
  ['🔌', 'Submersible & Cable'], ['☀️', 'Solar & Fence'], ['🧪', 'Urea & DAP'], ['🌿', 'Seeds & Medicine'],
  ['🏞️', 'Farming Land'], ['🪴', 'Nursery Plants'], ['⚡', 'Generator'], ['🪚', 'Chaff Cutter']
];

export default function FarmerPage() {
  const [menu, setMenu] = useState(false);
  const [view, setView] = useState('all');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [fab, setFab] = useState(false);
  const [mkt, setMkt] = useState([]);
  const [saved, setSaved] = useState([]);
  const [myPh, setMyPh] = useState('');

  useEffect(() => {
    setMyPh(localStorage.getItem('govind_phone') || '');
    setSaved(JSON.parse(localStorage.getItem('govind_saved_ads') || '[]'));
    load();
  }, []);

  async function load() {
    const { data } = await supabase.from('kisan_market').select('*').order('is_boosted', { ascending: false }).order('created_at', { ascending: false });
    if (data) setMkt(data);
  }

  function toggleSave(id) {
    const nxt = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(nxt);
    localStorage.setItem('govind_saved_ads', JSON.stringify(nxt));
  }

  const now = new Date().toISOString();
  const active = mkt.filter((x) => !x.expires_at || x.expires_at > now);
  const shown = (view === 'saved' ? active.filter((x) => saved.includes(x.id)) : view === 'my' ? mkt.filter((x) => x.seller_phone === myPh) : active.filter((x) => !cat || x.category === cat)).filter((x) => !q || ((x.title || '') + ' ' + (x.village_pin || '')).toLowerCase().includes(q.toLowerCase()));

  const nav = [
    { icon: '📢', label: 'All Ads (14 Days)', onClick: () => { setView('all'); setCat(''); } },
    { icon: '💾', label: 'Saved Ads (' + saved.length + ')', onClick: () => setView('saved') },
    { icon: '📝', label: 'My Sent Ads', onClick: () => setView('my') },
    { icon: '🔨', label: 'Live Grain Auction', onClick: () => setCat('Live Auction') },
    { icon: '🏠', label: 'Govind Home', href: '/' }
  ];

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F0FDF4', paddingBottom: 80 }}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Govind Farmer" items={nav} />
      <header style={{ background: '#15803D', color: '#fff', padding: 12, display: 'flex', justifyContent: 'space-between' }}>
        <span><b onClick={() => setMenu(true)} style={{ fontSize: 18, marginRight: 8 }}>☰</b><b>🌾 {cat || 'Govind Farmer'}</b></span>
        <a href="/" style={{ color: '#FACC15', textDecoration: 'none', fontSize: 12, fontWeight: 'bold' }}>Home 🏠</a>
      </header>
      <section style={{ padding: 10 }}>
        {view !== 'post' ? <input placeholder="🔍 Search Buffalo, Tractor, Village..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' }} /> : null}
        {view === 'all' && !cat ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10 }}>{GRID.map(([ic, n]) => <div key={n} onClick={() => setCat(n)} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, padding: 7, textAlign: 'center' }}><span style={{ fontSize: 22, display: 'block' }}>{ic}</span><b style={{ fontSize: 9.5 }}>{n}</b></div>)}</div> : null}
        {cat ? <p style={{ margin: '0 0 8px' }}><span onClick={() => setCat('')} style={{ background: '#111', color: '#FACC15', padding: '4px 10px', borderRadius: 8, fontSize: 11 }}>← All Categories</span></p> : null}
        {cat === 'Live Auction' ? <FarmAuctionBox /> : view === 'post' ? <FarmerPostForm grid={GRID} defaultCat={cat} myPh={myPh} onSaved={(p) => { setMyPh(p); setView('all'); load(); }} /> : shown.map((x) => (
          <div key={x.id} style={{ background: '#fff', border: '1px solid #CBD5E1', padding: 10, borderRadius: 12, marginBottom: 8, fontSize: 12 }}>
            <b>{x.seller_name} {x.is_boosted ? '☑️' : ''}</b> • <small>[{x.ad_type} • {x.category}]</small><br />
            <b>{x.title}</b> • <b style={{ color: '#15803D' }}>₹{x.price}</b><br /><small>📍 {x.village_pin} • {x.details}</small>
            {x.photo_url ? <img src={x.photo_url} alt="Ad" style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 8, marginTop: 6 }} /> : null}
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '8px 0 0', fontSize: 11, fontWeight: 'bold' }}>
              <span onClick={() => toggleSave(x.id)}>{saved.includes(x.id) ? '💾 Saved' : '💾 Save'}</span>
              <a href={'tel:' + x.seller_phone} style={{ textDecoration: 'none', color: '#111' }}>📞 Call</a>
              <a href={'https://wa.me' + x.seller_phone} target="_blank" style={{ textDecoration: 'none', color: '#15803D' }}>💬 WhatsApp</a>
              <span onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Copied!'); }}>📤 Share</span>
            </p>
            {view === 'my' ? <p style={{ display: 'flex', gap: 6, margin: '6px 0 0' }}><span onClick={async () => { await supabase.from('kisan_market').delete().eq('id', x.id); load(); }} style={{ flex: 1, padding: 6, background: '#DC2626', color: '#fff', borderRadius: 6, textAlign: 'center' }}>🗑️ Sold</span><span onClick={async () => { await supabase.from('kisan_market').update({ expires_at: new Date(Date.now() + 14 * 86400000).toISOString() }).eq('id', x.id); alert('Reposted!'); load(); }} style={{ flex: 1, padding: 6, background: '#2563EB', color: '#fff', borderRadius: 6, textAlign: 'center' }}>🔄 Repost 14d</span></p> : null}
          </div>
        ))}
      </section>
      <div onClick={() => setFab(true)} style={{ position: 'fixed', left: 14, bottom: 16, width: 50, height: 50, borderRadius: '50%', background: '#15803D', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, zIndex: 90 }}>✈️</div>
      {fab ? <div onClick={() => setFab(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}><div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 16, padding: 16, width: '100%', maxWidth: 340, textAlign: 'center' }}><b>📢 Post or Repost Ad</b><br /><br /><span onClick={() => { setFab(false); setView('my'); setCat(''); }} style={{ display: 'block', padding: 10, background: '#15803D', color: '#fff', borderRadius: 8, marginBottom: 8 }}>🔄 Repost from Sent Ads</span><span onClick={() => { setFab(false); setView('post'); setCat(''); }} style={{ display: 'block', padding: 10, border: '1.5px solid #15803D', color: '#15803D', borderRadius: 8 }}>➕ Post New Ad</span></div></div> : null}
    </main>
  );
}
