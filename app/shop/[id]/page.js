'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import ShopReviews from '../../../components/ShopReviews';

export default function ShopPage() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [margin, setMargin] = useState(5);
  const [ordCnt, setOrdCnt] = useState(0);
  const [addr, setAddr] = useState('');
  const [ph, setPh] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get('aff');
    if (a) localStorage.setItem('govind_aff', a);
    const savedPh = localStorage.getItem('govind_phone') || '';
    setPh(savedPh);
    load(savedPh);
  }, [id]);

  async function load(userPh) {
    if (userPh) {
      const { data: p } = await supabase.from('user_profiles').select('address, area_text, pincode').eq('phone', userPh).maybeSingle();
      if (p) setAddr([p.address, p.area_text, p.pincode].filter(Boolean).join(', '));
    }
    const { data: cfg } = await supabase.from('app_settings').select('margin_pct').eq('id', 1).maybeSingle();
    if (cfg && cfg.margin_pct != null) setMargin(Number(cfg.margin_pct));
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(id);
    const { data: s } = await supabase.from('shops').select('*').eq(isUuid ? 'id' : 'slug', id).maybeSingle();
    if (s) {
      setShop(s);
      const { data: it } = await supabase.from('shop_items').select('*').eq('shop_id', s.id);
      if (it) setItems(it);
      const { count } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('shop_id', s.id);
      setOrdCnt(count || 0);
    }
  }

  function useLiveGps() {
    if (!navigator.geolocation) return alert('GPS not supported');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const d = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
      if (d.display_name) setAddr(d.display_name);
    }, () => alert('Allow Location permission'));
  }

  async function orderNow(it) {
    const mobile = ph || prompt('Enter 10-Digit Mobile Number:');
    if (!mobile) return;
    if (!addr.trim()) return alert('❌ Please enter or select your Delivery Address above first!');
    const finalPrice = Math.round(Number(it.price || 0) * (1 + margin / 100));
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const aff = it.is_affiliate ? localStorage.getItem('govind_aff') : null;
    await supabase.from('orders').insert([{ shop_id: shop.id, customer_phone: mobile, item_title: it.title, price: finalPrice, address: addr, status: 'Pending', delivery_pin: pin, aff_phone: aff || null }]);
    setMsg('✅ Order Placed to: ' + addr + ' • ₹' + finalPrice + ' • PIN: ' + pin);
    load(mobile);
  }

  if (!shop) return <p style={{ padding: 20 }}>Loading Store...</p>;

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FAFAFA', padding: 12 }}>
      <header style={{ background: '#111', color: '#FACC15', padding: 14, borderRadius: 14, marginBottom: 10 }}>
        <a href="/" style={{ color: '#fff', textDecoration: 'none', fontSize: 12 }}>← Back</a>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
          {shop.agent_photo ? <img src={shop.agent_photo} alt="Verified Agent" style={{ width: 58, height: 58, borderRadius: '50%', objectFit: 'cover', border: '2px solid #22C55E' }} /> : null}
          <div>
            <h3 style={{ margin: 0 }}>🏪 {shop.shop_name_en}</h3>
            <small style={{ color: '#E2E8F0', display: 'block' }}>{shop.category_name} • {shop.area_text} ({shop.pincode})</small>
            {shop.license_no ? <span style={{ display: 'inline-block', marginTop: 4, background: '#16A34A', color: '#fff', padding: '2px 7px', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>🛡️ Verified ID: {shop.license_no}</span> : null}
          </div>
        </div>
      </header>
      <section style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', padding: 10, borderRadius: 12, marginBottom: 10 }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 6px', fontSize: 11 }}>
          <b>📍 Delivery / Visit Address (Confirm or Edit):</b>
          <span onClick={useLiveGps} style={{ background: '#2563EB', color: '#fff', borderRadius: 6, padding: '3px 7px', fontSize: 10, fontWeight: 'bold' }}>📡 Current GPS</span>
        </p>
        <input placeholder="Enter or Edit Address (House, Area, City, Pincode) *" value={addr} onChange={(e) => setAddr(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #CA8A04', fontSize: 12, boxSizing: 'border-box' }} />
      </section>
      {msg ? <p style={{ background: '#DCFCE7', color: '#166534', padding: 10, borderRadius: 10, fontWeight: 'bold', fontSize: 12 }}>{msg}</p> : null}
      {items.map((it) => {
        const p = Math.round(Number(it.price || 0) * (1 + margin / 100));
        return (
          <div key={it.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, border: '1px solid #E5E7EB' }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 6px' }}>
              <b>{it.title}</b>
              <b style={{ color: '#16A34A' }}>₹{p}</b>
            </p>
            <p style={{ display: 'flex', gap: 6, margin: 0 }}>
              <span onClick={() => orderNow(it)} style={{ flex: 1, padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, fontWeight: 'bold', fontSize: 12, textAlign: 'center' }}>Place Order / Book</span>
              {it.is_affiliate ? (
                <span onClick={() => { const u = ph || prompt('Your Mobile for 5% Earn:'); if (u) { navigator.clipboard.writeText(window.location.origin + '/shop/' + (shop.slug || shop.id) + '?aff=' + u); alert('✅ Reel Affiliate Link Copied!'); } }} style={{ padding: '8px 10px', background: '#2563EB', color: '#fff', borderRadius: 8, fontSize: 11, fontWeight: 'bold' }}>🔗 Share &amp; Earn 5%</span>
              ) : null}
            </p>
          </div>
        );
      })}
      <ShopReviews shopId={shop.id} orderCount={ordCnt} />
    </main>
  );
}
