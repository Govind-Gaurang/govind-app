'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const DEMO_SHOPS = [
  {
    id: 'D1', shop_name_en: 'Shreeji Super Kirana & Baby Care', category_name: 'Kirana & Baby',
    area_text: 'Kaliyabid', pincode: '364002', city_name: 'Bhavnagar', distKm: 0.8, openHour: 8, closeHour: 22,
    demoItems: [
      { id: 'I1', name: 'Pampers Baby Diapers (40 pcs)', tags: 'baby diaper pampers', price: 449, mrp: 499, rating: '4.8', reviews: ['Kiran: 12 min ma delivery!', 'Neha: Original pack.'] },
      { id: 'I2', name: 'Amul Taaza Milk & Anaj Kariyanu Combo', tags: 'dudh milk anaj kariyanu kirana', price: 185, mrp: 200, rating: '4.9', reviews: ['Ramesh: Fresh stock.'] }
    ]
  },
  {
    id: 'D2', shop_name_en: 'Royal Ladies Wear & Beauty Parlour', category_name: 'Fashion & Parlour',
    area_text: 'Waghawadi Road', pincode: '364001', city_name: 'Bhavnagar', distKm: 2.1, openHour: 10, closeHour: 21,
    demoItems: [
      { id: 'I3', name: 'Designer Cotton Kurti Set (M / L / XL)', tags: 'kurti ladies dress fashion', price: 549, mrp: 620, rating: '4.7', reviews: ['Priya: Mast fitting, size exchange pan easy.'] },
      { id: 'I4', name: 'Bridal Facial & Parlour Home Service', tags: 'parlour facial makeup', price: 799, mrp: 900, rating: '4.9', reviews: ['Pooja: Ghar aavi ne best service aapi.'] }
    ]
  },
  {
    id: 'D3', shop_name_en: 'Night-Owl 24x7 Medical Store', category_name: 'Medical',
    area_text: 'Nilambaug', pincode: '364001', city_name: 'Bhavnagar', distKm: 3.5, openHour: 23, closeHour: 23,
    demoItems: [
      { id: 'I5', name: 'Fever & First Aid Medical Kit', tags: 'dava medicine fever', price: 220, mrp: 240, rating: '4.8', reviews: ['Hitesh: Fast support.'] }
    ]
  },
  {
    id: 'D4', shop_name_en: 'Ahmedabad Royal Gold & Diamond Jewels', category_name: 'Gold Jewellers',
    area_text: 'CG Road', pincode: '380009', city_name: 'Ahmedabad', distKm: 172, openHour: 10, closeHour: 20,
    demoItems: [
      { id: 'I6', name: '22K Hallmarked Gold Ring (2.5g) + Cert', tags: 'gold ring jewels ahmedabad sona', price: 19450, mrp: 20500, rating: '5.0', reviews: ['Mehul (Bhavnagar): 2 din ma insured parcel mali gayu!'] },
      { id: 'I7', name: 'Ahmedabad Silk Kurti Boutique Pack', tags: 'kurti silk ahmedabad', price: 899, mrp: 1050, rating: '4.8', reviews: ['Dhara: Superb fabric.'] }
    ]
  }
];

export default function Slide2Shop({ shops = [], city = 'Bhavnagar' }) {
  const userCity = city || 'Bhavnagar';
  const nowHour = new Date().getHours();
  const [q, setQ] = useState('');
  const [openShop, setOpenShop] = useState(null);
  const [inShopQ, setInShopQ] = useState('');
  const [items, setItems] = useState([]);
  const [buyItem, setBuyItem] = useState(null);
  const [payMode, setPayMode] = useState('ONLINE');
  const [selSize, setSelSize] = useState('L');
  const [orderBox, setOrderBox] = useState(null);
  const [exchanged, setExchanged] = useState(false);

  const combinedShops = [...shops.map((s, idx) => ({ ...s, distKm: 1.2 + idx, openHour: 9, closeHour: 22, city_name: s.city_name || userCity })), ...DEMO_SHOPS];

  useEffect(() => {
    if (!openShop) return;
    if (openShop.demoItems) { setItems(openShop.demoItems); return; }
    supabase.from('products').select('*').eq('shop_id', openShop.id).then(({ data }) => {
      setItems(data && data.length ? data : [{ id: 'd1', name: 'Store Special Item', price: 149, mrp: 179, rating: '4.8', reviews: ['Verified Local Buyer'] }]);
    });
  }, [openShop]);

  function isOpen(s) {
    return nowHour >= (s.openHour || 9) && nowHour < (s.closeHour || 21);
  }
  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = [...combinedShops]
    .sort((a, b) => ((a.city_name || '').toLowerCase() === userCity.toLowerCase() ? -1 : 1) - ((b.city_name || '').toLowerCase() === userCity.toLowerCase() ? -1 : 1) || (a.distKm || 2) - (b.distKm || 2))
    .filter((s) => {
      const h = `${s.shop_name_en || ''} ${s.category_name || ''} ${s.area_text || ''} ${s.pincode || ''} ${s.city_name || ''} ${(s.demoItems || []).map((i) => i.tags).join(' ')}`.toLowerCase();
      return !wds.length || wds.every((w) => h.includes(w));
    });

  function confirmOrder() {
    if (!buyItem || !openShop) return;
    const isInterCity = (openShop.city_name || userCity).toLowerCase() !== userCity.toLowerCase();
    const shipFee = isInterCity ? 90 : 0;
    const adj = payMode === 'ONLINE' ? -49 : 49;
    const total = Math.max(49, buyItem.price + shipFee + adj);
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderBox({ id: 'GOV-' + Date.now().toString().slice(-5), item: buyItem.name, shop: openShop.shop_name_en, eta: isInterCity ? '2–3 Days (Inter-City +₹90)' : '15–20 Mins (Local Express)', total, payMode, pin, size: selSize });
    setBuyItem(null);
    setExchanged(false);
  }

  if (openShop) {
    const shownItems = items.filter((it) => !inShopQ.trim() || `${it.name} ${it.tags || ''}`.toLowerCase().includes(inShopQ.toLowerCase()));
    return (
      <section style={{ padding: 12, fontSize: 12 }}>
        <button onClick={() => { setOpenShop(null); setBuyItem(null); setOrderBox(null); }} style={{ padding: '6px 12px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 8 }}>← All Live Shops</button>
        <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, marginBottom: 8 }}>
          <b style={{ fontSize: 14.5, color: '#0F172A' }}>🏪 {openShop.shop_name_en}</b><br />
          <small style={{ color: '#475569' }}>{openShop.category_name} • 📍 {openShop.area_text}, {openShop.city_name || userCity} ({openShop.pincode})</small>
        </div>

        <input placeholder="🔍 Search Kurti, Gold, Milk inside this shop..." value={inShopQ} onChange={(e) => setInShopQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 9, border: '1.5px solid #2563EB', fontSize: 12, boxSizing: 'border-box' }} />

        {orderBox && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 11, padding: 10, marginBottom: 9, fontSize: 11.5 }}>
            <b style={{ color: '#15803D' }}>✅ Order Confirmed ({orderBox.id})!</b>
            <div><b>Item:</b> {orderBox.item} (Size: {orderBox.size})</div>
            <div><b>ETA:</b> {orderBox.eta} • <b>Total:</b> ₹{orderBox.total} ({orderBox.payMode})</div>
            <div style={{ background: '#FEF3C7', padding: 6, borderRadius: 7, marginTop: 5, fontWeight: 'bold', color: '#92400E' }}>🔐 Delivery PIN: {orderBox.pin} • 📦 Open-Box Check</div>
            <button onClick={() => setExchanged(true)} style={{ marginTop: 6, background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 11, fontWeight: 'bold' }}>🔄 Size Issue? Request Size Exchange Only (No Refund)</button>
            {exchanged && <div style={{ color: '#1D4ED8', marginTop: 4 }}>✅ Size Exchange Requested! Partner will swap size at doorstep.</div>}
          </div>
        )}

        {buyItem && (
          <div style={{ background: '#EFF6FF', border: '2px solid #2563EB', borderRadius: 11, padding: 10, marginBottom: 9 }}>
            <b style={{ color: '#1E3A8A' }}>⚡ Smart Checkout: {buyItem.name}</b>
            <div style={{ margin: '6px 0', fontSize: 11 }}>
              Size: {['S', 'M', 'L', 'XL'].map((sz) => (
                <button key={sz} onClick={() => setSelSize(sz)} style={{ marginRight: 5, padding: '3px 8px', borderRadius: 6, border: '1px solid #94A3B8', background: selSize === sz ? '#1E3A8A' : '#fff', color: selSize === sz ? '#fff' : '#111' }}>{sz}</button>
              ))}
            </div>
            <label style={{ display: 'block', fontSize: 11, marginBottom: 4 }}><input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> <b>⚡ Pay Online Now: ₹49 Instant Discount!</b></label>
            <label style={{ display: 'block', fontSize: 11, marginBottom: 5 }}><input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> <b>💵 Cash on Delivery: +₹49 Extra</b> (₹29 Advance Token)</label>
            <small style={{ color: '#DC2626', display: 'block', marginBottom: 6 }}>* No Cash Refund on fashion/small items — Only Size Exchange available.</small>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={confirmOrder} style={{ flex: 1, padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Confirm Order →</button>
              <button onClick={() => setBuyItem(null)} style={{ padding: '0 10px', background: '#E2E8F0', border: 'none', borderRadius: 8 }}>Cancel</button>
            </div>
          </div>
        )}

        {shownItems.map((it) => (
          <div key={it.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 9, marginBottom: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <b>{it.name}</b>
              <b style={{ color: '#16A34A' }}>₹{it.price}</b>
            </div>
            {it.reviews && <div style={{ background: '#F8FAFC', padding: 5, borderRadius: 6, fontSize: 10.5, color: '#475569', margin: '5px 0' }}><b>⭐ {it.rating || '4.8'} Reviews:</b> {it.reviews.join(' | ')}</div>}
            <button onClick={() => setBuyItem(it)} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 7, padding: '6px 11px', fontSize: 11, fontWeight: 'bold' }}>Buy Now (₹49 Off Online) →</button>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section style={{ padding: 12, fontSize: 12 }}>
      <input placeholder="🔍 Search Shop, Area, Pincode, Anaj Kariyanu or Ahmedabad Gold Jewels..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 9, borderRadius: 10, border: '1.5px solid #1E3A8A', fontSize: 12, boxSizing: 'border-box' }} />

      {filtered.map((s) => {
        const open = isOpen(s);
        return (
          <div key={s.id} onClick={() => open && setOpenShop(s)} style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 12, padding: 10, marginBottom: 7, display: 'flex', gap: 10, alignItems: 'center', opacity: open ? 1 : 0.45, cursor: open ? 'pointer' : 'not-allowed' }}>
            <div style={{ width: 48, height: 48, borderRadius: 10, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🏪</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 13, color: '#0F172A' }}>{s.shop_name_en}</b>
                <span style={{ background: open ? '#DCFCE7' : '#FEE2E2', color: open ? '#166534' : '#991B1B', fontSize: 9, fontWeight: 'bold', padding: '2px 6px', borderRadius: 6 }}>
                  {open ? '🟢 LIVE OPEN' : '🔴 CLOSED (' + (s.openHour || 9) + ':00)'}
                </span>
              </div>
              <small style={{ color: '#16A34A', fontWeight: 'bold' }}>{s.category_name}</small><br />
              <small style={{ color: '#475569' }}>📍 {s.area_text}, {s.city_name || userCity} - <b>{s.pincode}</b> • {s.distKm} km</small>
            </div>
          </div>
        );
      })}
    </section>
  );
}
