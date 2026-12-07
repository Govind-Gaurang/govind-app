'use client';
import { useState } from 'react';

const SHOPS = [
  {
    id: 'S1', name: 'Shreeji Super Kirana & Baby Care', area: 'Kaliyabid', pincode: '364002', city: 'Bhavnagar',
    type: 'Kirana & Baby', distKm: 0.8, active: true,
    items: [
      { id: 'P1', name: 'Pampers Baby Diapers (40 pcs)', tags: 'baby diaper pampers', cat: 'Baby', price: 449, mrp: 499, rating: '4.8', img: 'https://unsplash.com', reviews: ['Kiran: 12 min ma delivery!', 'Neha: Original pack.'] },
      { id: 'P2', name: 'Amul Taaza Milk & Grocery Pack', tags: 'dudh milk amul anaj kirana', cat: 'Grocery', price: 185, mrp: 200, rating: '4.9', img: 'https://unsplash.com', reviews: ['Ramesh: Fresh stock.'] }
    ]
  },
  {
    id: 'S2', name: 'Royal Men & Ladies Fashion Hub', area: 'Waghawadi Rd', pincode: '364001', city: 'Bhavnagar',
    type: 'Fashion & Parlour', distKm: 2.1, active: true,
    items: [
      { id: 'P3', name: 'Men Classic Black Casual Shirt', tags: 'shirt men kapda fashion', cat: 'Fashion', price: 335, mrp: 1099, rating: '4.6', img: 'https://unsplash.com', reviews: ['Meet: Superb fitting & cotton fabric.'] },
      { id: 'P4', name: 'Men Pure White Formal Shirt', tags: 'shirt white men fashion', cat: 'Fashion', price: 282, mrp: 1499, rating: '4.5', img: 'https://unsplash.com', reviews: ['Jay: Value for money.'] },
      { id: 'P5', name: 'UV Protected Retro Sunglasses', tags: 'chashma sunglasses goggles', cat: 'Fashion', price: 185, mrp: 499, rating: '4.5', img: 'https://unsplash.com', reviews: ['Hardik: Mast look.'] }
    ]
  },
  {
    id: 'S3', name: 'Night-Owl Medical & Care', area: 'Nilambaug', pincode: '364001', city: 'Bhavnagar',
    type: 'Medical', distKm: 3.4, active: false,
    items: [
      { id: 'P6', name: 'First Aid & Fever Care Kit', tags: 'dava medicine fever', cat: 'Medical', price: 220, mrp: 240, rating: '4.8', img: 'https://unsplash.com', reviews: ['Hitesh: Fast service.'] }
    ]
  },
  {
    id: 'S4', name: 'Ahmedabad Royal Gold & Watches', area: 'CG Road', pincode: '380009', city: 'Ahmedabad',
    type: 'Jewels & Watches', distKm: 172, active: true,
    items: [
      { id: 'P7', name: 'Luxury Rose-Gold Analog Watch', tags: 'watch ghadiyal ahmedabad', cat: 'Fashion', price: 899, mrp: 2499, rating: '4.9', img: 'https://unsplash.com', reviews: ['Mehul (Bhavnagar): 2 din ma parcel mali gayu!'] }
    ]
  }
];
export default function GovindSmartMartPage() {
  const userCity = 'Bhavnagar';
  const [slide, setSlide] = useState('SLIDE1');
  const [catFilter, setCatFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [activeShop, setActiveShop] = useState(null);
  const [inShopQ, setInShopQ] = useState('');
  const [buyItem, setBuyItem] = useState(null);
  const [payMode, setPayMode] = useState('ONLINE');
  const [selSize, setSelSize] = useState('L');
  const [orderDone, setOrderDone] = useState(null);

  const cityProducts = SHOPS
    .filter((s) => s.city === userCity && s.active)
    .sort((a, b) => a.distKm - b.distKm)
    .flatMap((s) => s.items.map((it) => ({ ...it, shop: s })))
    .filter((p) => (catFilter === 'ALL' || p.cat === catFilter) && (!q.trim() || `${p.name} ${p.tags} ${p.cat}`.toLowerCase().includes(q.toLowerCase())));

  const shopList = [...SHOPS]
    .sort((a, b) => (a.city === userCity ? -1 : 1) - (b.city === userCity ? -1 : 1) || a.distKm - b.distKm)
    .filter((s) => !q.trim() || `${s.name} ${s.area} ${s.pincode} ${s.city} ${s.type} ${s.items.map((i) => i.tags).join(' ')}`.toLowerCase().includes(q.toLowerCase()));

  function placeOrder() {
    if (!buyItem) return;
    const interCity = buyItem.shop.city !== userCity;
    const ship = interCity ? 90 : 0;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderDone({ id: 'GOV-' + Date.now().toString().slice(-5), item: buyItem.name, shop: buyItem.shop.name, eta: interCity ? '2–3 Days (Inter-City +₹90)' : '15–20 Mins (0% Commission)', total: buyItem.price + ship, payMode, pin, size: selSize });
    setBuyItem(null);
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: '12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <span style={{ background: '#16A34A', padding: '3px 8px', borderRadius: 9, fontSize: 10, fontWeight: 'bold' }}>📍 {userCity} • 0% Commission</span>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>🛍️ GOVIND LOCAL MART (0% COMMISSION)</b>
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
          <button onClick={() => { setSlide('SLIDE1'); setActiveShop(null); }} style={{ padding: 8, borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: slide === 'SLIDE1' ? '#2563EB' : '#E2E8F0', color: slide === 'SLIDE1' ? '#fff' : '#1E293B' }}>📦 Slide 1: {userCity} Items</button>
          <button onClick={() => { setSlide('SLIDE2'); setActiveShop(null); }} style={{ padding: 8, borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: slide === 'SLIDE2' ? '#2563EB' : '#E2E8F0', color: slide === 'SLIDE2' ? '#fff' : '#1E293B' }}>🏪 Slide 2: Live Shops</button>
        </div>

        <input placeholder={slide === 'SLIDE1' ? '🔍 Search Shirt, Baby, Milk, Watch in Bhavnagar...' : '🔍 Search Shop, Area, Pincode or Ahmedabad...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' }} />
        {orderDone && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 11, padding: 10, marginBottom: 9, fontSize: 11.5 }}>
            <b style={{ color: '#15803D' }}>✅ Order Confirmed ({orderDone.id})!</b>
            <div>{orderDone.item} (Size: {orderDone.size}) • <b>₹{orderDone.total}</b> ({orderDone.payMode})</div>
            <div><b>ETA:</b> {orderDone.eta} • <b>🔐 PIN:</b> {orderDone.pin} • 📦 Open-Box</div>
          </div>
        )}

        {buyItem && (
          <div style={{ background: '#fff', border: '2px solid #2563EB', borderRadius: 11, padding: 10, marginBottom: 9 }}>
            <b style={{ color: '#1E3A8A', fontSize: 12.5 }}>{buyItem.name} — ₹{buyItem.price}</b>
            <div style={{ margin: '6px 0', fontSize: 11 }}>
              Size: {['S', 'M', 'L', 'XL'].map((sz) => (
                <button key={sz} onClick={() => setSelSize(sz)} style={{ marginRight: 5, padding: '2px 8px', borderRadius: 6, border: '1px solid #94A3B8', background: selSize === sz ? '#1E3A8A' : '#fff', color: selSize === sz ? '#fff' : '#111' }}>{sz}</button>
              ))}
            </div>
            <div style={{ fontSize: 11, marginBottom: 6 }}>
              <label style={{ marginRight: 10 }}><input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> Online UPI/Card</label>
              <label><input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> Cash on Delivery</label>
              <div style={{ color: '#DC2626', fontSize: 10, marginTop: 3 }}>* No Refund — Only Size Exchange available.</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={placeOrder} style={{ flex: 1, padding: 8, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Confirm Order (₹{buyItem.price}) →</button>
              <button onClick={() => setBuyItem(null)} style={{ padding: '0 10px', background: '#E2E8F0', border: 'none', borderRadius: 8 }}>Cancel</button>
            </div>
          </div>
        )}

        {slide === 'SLIDE1' && (
          <div>
            <div style={{ display: 'flex', gap: 5, overflowX: 'auto', marginBottom: 8 }}>
              {['ALL', 'Fashion', 'Baby', 'Grocery', 'Medical'].map((c) => (
                <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '4px 10px', borderRadius: 8, border: 'none', fontSize: 11, fontWeight: 'bold', background: catFilter === c ? '#0F172A' : '#E2E8F0', color: catFilter === c ? '#fff' : '#334155' }}>{c}</button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {cityProducts.map((p) => (
                <div key={p.id} onClick={() => setBuyItem(p)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', height: 115, background: '#F1F5F9' }}>
                    <img src={p.img} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#fff', padding: '1px 5px', borderRadius: 5, fontSize: 9.5, fontWeight: 'bold' }}>{p.rating} ★</span>
                    <span style={{ position: 'absolute', top: 4, right: 4, background: '#0F172A', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8.5 }}>{p.shop.distKm}km</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ marginTop: 2 }}><small style={{ textDecoration: 'line-through', color: '#94A3B8', fontSize: 9.5 }}>₹{p.mrp}</small> <b style={{ fontSize: 12, color: '#0F172A' }}>₹{p.price}</b></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide === 'SLIDE2' && !activeShop && shopList.map((s) => (
          <div key={s.id} onClick={() => s.active && setActiveShop(s)} style={{ background: '#fff', borderRadius: 11, padding: 10, marginBottom: 7, border: '1px solid #CBD5E1', opacity: s.active ? 1 : 0.42, cursor: s.active ? 'pointer' : 'not-allowed' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 13 }}>{s.name}</b>
              <span style={{ background: s.active ? '#DCFCE7' : '#FEE2E2', color: s.active ? '#166534' : '#991B1B', fontSize: 9.5, fontWeight: 'bold', padding: '2px 7px', borderRadius: 6 }}>{s.active ? '🟢 LIVE' : '🔴 UNAVAILABLE'}</span>
            </div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>📍 {s.area}, <b>{s.city} - {s.pincode}</b> • {s.type} • {s.distKm} km</div>
          </div>
        ))}

        {slide === 'SLIDE2' && activeShop && (
          <div>
            <button onClick={() => setActiveShop(null)} style={{ background: '#E2E8F0', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 11, fontWeight: 'bold', marginBottom: 7 }}>← All Shops</button>
            <div style={{ background: '#fff', padding: 9, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 8 }}>
              <b style={{ fontSize: 13.5 }}>{activeShop.name}</b><br />
              <small style={{ color: '#64748B' }}>{activeShop.area}, {activeShop.city} - {activeShop.pincode}</small>
            </div>
            <input placeholder="🔍 Search inside shop..." value={inShopQ} onChange={(e) => setInShopQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {activeShop.items.filter((it) => !inShopQ.trim() || `${it.name} ${it.tags}`.toLowerCase().includes(inShopQ.toLowerCase())).map((it) => (
                <div key={it.id} onClick={() => setBuyItem({ ...it, shop: activeShop })} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', height: 115, background: '#F1F5F9' }}>
                    <img src={it.img} alt={it.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#fff', padding: '1px 5px', borderRadius: 5, fontSize: 9.5, fontWeight: 'bold' }}>{it.rating} ★</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.name}</div>
                    <div style={{ marginTop: 2 }}><small style={{ textDecoration: 'line-through', color: '#94A3B8', fontSize: 9.5 }}>₹{it.mrp}</small> <b style={{ fontSize: 12, color: '#0F172A' }}>₹{it.price}</b></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
