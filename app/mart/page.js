'use client';
import { useState } from 'react';

const SHOPS = [
  {
    id: 'SHP-BHV-1', name: 'Shreeji Super Kirana & Baby Care', area: 'Kaliyabid', pincode: '364002', city: 'Bhavnagar',
    type: 'Kirana & Baby', distKm: 0.8, openHour: 8, closeHour: 22,
    items: [
      { id: 'P1', name: 'Pampers Baby Diapers (Medium - 40 pcs)', tags: 'baby diaper pampers balak', cat: 'Baby', price: 449, offline: 499, rating: '4.8', reviews: ['Kiranbhai: 12 min ma ghar pahochi gayu!', 'Neha: Original piece & lowest price.'] },
      { id: 'P2', name: 'Amul Taaza Milk & Fresh Grocery Combo', tags: 'dudh milk amul anaj kariyanu kirana', cat: 'Grocery', price: 185, offline: 200, rating: '4.9', reviews: ['Ramesh: Ekdam fresh stock.'] }
    ]
  },
  {
    id: 'SHP-BHV-2', name: 'Royal Ladies Wear & Beauty Parlour', area: 'Waghawadi Road', pincode: '364001', city: 'Bhavnagar',
    type: 'Fashion & Parlour', distKm: 2.4, openHour: 10, closeHour: 21,
    items: [
      { id: 'P3', name: 'Designer Cotton Kurti Set (M / L / XL)', tags: 'kurti dress ladies kapda fashion', cat: 'Fashion', price: 549, offline: 620, rating: '4.7', reviews: ['Priya: Kapad mast che, size exchange pan easy che.'] },
      { id: 'P4', name: 'Bridal Facial & Parlour Home Service', tags: 'parlour facial makeup ladies', cat: 'Parlour', price: 799, offline: 900, rating: '4.9', reviews: ['Pooja: Ghar aavi ne mast service aapi.'] }
    ]
  },
  {
    id: 'SHP-BHV-3', name: 'Late Night Night-Owl Medical & Snacks', area: 'Nilambaug', pincode: '364001', city: 'Bhavnagar',
    type: 'Medical & Daily', distKm: 4.1, openHour: 23, closeHour: 23,
    items: [
      { id: 'P5', name: 'First Aid & Fever Care Kit', tags: 'dava medicine fever tablet', cat: 'Medical', price: 220, offline: 240, rating: '4.8', reviews: ['Hitesh: Fast delivery.'] }
    ]
  },
  {
    id: 'SHP-AMD-1', name: 'Ahmedabad Royal Gold & Diamond Jewels', area: 'CG Road', pincode: '380009', city: 'Ahmedabad',
    type: 'Gold Jewellers', distKm: 172, openHour: 10, closeHour: 20,
    items: [
      { id: 'P6', name: '22K Hallmarked Gold Ring (2.5g) + Certificate', tags: 'gold ring jewels sona vinti ahmedabad', cat: 'Jewels', price: 19450, offline: 20500, rating: '5.0', reviews: ['Mehul (Bhavnagar): 2 din ma insured parcel mali gayu!'] },
      { id: 'P7', name: 'Ahmedabad Boutique Silk Kurti Collection', tags: 'kurti silk fashion ahmedabad', cat: 'Fashion', price: 899, offline: 1050, rating: '4.8', reviews: ['Dhara: Color ane fitting ekdam perfect.'] }
    ]
  }
];
export default function GovindSmartMartPage() {
  const userCity = 'Bhavnagar';
  const nowHour = new Date().getHours();
  const [slide, setSlide] = useState('SLIDE1');
  const [catFilter, setCatFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [activeShop, setActiveShop] = useState(null);
  const [inShopQ, setInShopQ] = useState('');
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [payMode, setPayMode] = useState('ONLINE');
  const [selSize, setSelSize] = useState('L');
  const [orderDone, setOrderDone] = useState(null);
  const [exchangeId, setExchangeId] = useState('');

  function isShopOpen(s) {
    return nowHour >= s.openHour && nowHour < s.closeHour;
  }

  const allSameCityProducts = SHOPS
    .filter((s) => s.city === userCity)
    .sort((a, b) => a.distKm - b.distKm)
    .flatMap((s) => s.items.map((it) => ({ ...it, shop: s })))
    .filter((p) => {
      const matchCat = catFilter === 'ALL' || p.cat === catFilter;
      const matchQ = !q.trim() || (p.name + ' ' + p.tags + ' ' + p.cat).toLowerCase().includes(q.toLowerCase());
      return matchCat && matchQ;
    });

  const filteredShops = [...SHOPS]
    .sort((a, b) => (a.city === userCity ? -1 : 1) - (b.city === userCity ? -1 : 1) || a.distKm - b.distKm)
    .filter((s) => {
      if (!q.trim()) return true;
      const text = (s.name + ' ' + s.area + ' ' + s.pincode + ' ' + s.city + ' ' + s.type + ' ' + s.items.map((i) => i.tags).join(' ')).toLowerCase();
      return text.includes(q.toLowerCase());
    });

  function placeOrder() {
    if (!checkoutItem) return;
    const isInterCity = checkoutItem.shop.city !== userCity;
    const delCharge = isInterCity ? 90 : 0;
    const onlineDisc = payMode === 'ONLINE' ? -49 : 49;
    const finalTotal = Math.max(49, checkoutItem.price + delCharge + onlineDisc);
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderDone({
      id: 'ORD-' + Date.now().toString().slice(-5),
      item: checkoutItem.name,
      shop: checkoutItem.shop.name + ' (' + checkoutItem.shop.city + ')',
      eta: isInterCity ? '2–3 Days (Inter-City Courier)' : '15–20 Mins (Local Express)',
      total: finalTotal,
      payMode,
      pin,
      size: selSize
    });
    setCheckoutItem(null);
  }
  const inp = { width: '100%', padding: 9, marginBottom: 8, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: '12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <span style={{ background: '#16A34A', padding: '3px 8px', borderRadius: 9, fontSize: 10, fontWeight: 'bold' }}>📍 {userCity} Live</span>
        </div>
        <b style={{ fontSize: 15, color: '#FACC15' }}>🏪 GOVIND 15-MIN LOCAL MART</b><br />
        <small style={{ fontSize: 10.5, color: '#CBD5E1' }}>Slide 1: City Products (Nearest First) • Slide 2: Live Open/Closed Shops</small>
      </div>

      <div style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 9 }}>
          <button onClick={() => { setSlide('SLIDE1'); setActiveShop(null); }} style={{ padding: 9, borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: slide === 'SLIDE1' ? '#2563EB' : '#E2E8F0', color: slide === 'SLIDE1' ? '#fff' : '#1E293B' }}>📦 Slide 1: {userCity} Products</button>
          <button onClick={() => { setSlide('SLIDE2'); setActiveShop(null); }} style={{ padding: 9, borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 11.5, background: slide === 'SLIDE2' ? '#2563EB' : '#E2E8F0', color: slide === 'SLIDE2' ? '#fff' : '#1E293B' }}>🏪 Slide 2: Live Shops</button>
        </div>

        <input placeholder={slide === 'SLIDE1' ? '🔍 Search Baby, Kurti, Dudh, Anaj in Bhavnagar...' : '🔍 Search Shop Name, Area, Pincode or Ahmedabad Jewels...'} value={q} onChange={(e) => setQ(e.target.value)} style={inp} />

        {orderDone && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 12, padding: 11, marginBottom: 10, fontSize: 11.5 }}>
            <b style={{ color: '#15803D', fontSize: 13 }}>✅ Order Confirmed ({orderDone.id})!</b>
            <div><b>Item:</b> {orderDone.item} (Size: {orderDone.size})</div>
            <div><b>From:</b> {orderDone.shop}</div>
            <div><b>Delivery ETA:</b> {orderDone.eta}</div>
            <div><b>Paid/Payable:</b> ₹{orderDone.total} ({orderDone.payMode})</div>
            <div style={{ marginTop: 6, padding: 7, background: '#FEF3C7', borderRadius: 8, color: '#92400E', fontWeight: 'bold' }}>
              🔐 4-Digit Delivery PIN: {orderDone.pin} • 📦 Open-Box Check Available
            </div>
            <button onClick={() => setExchangeId(orderDone.id)} style={{ marginTop: 7, background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 7, padding: '6px 10px', fontSize: 11, fontWeight: 'bold' }}>🔄 Size Issue? Request Size Exchange Only (No Refund)</button>
            {exchangeId === orderDone.id && <div style={{ color: '#1D4ED8', fontSize: 11, marginTop: 4 }}>✅ Size Exchange Request Registered! Partner will swap size at doorstep.</div>}
          </div>
        )}

        {checkoutItem && (
          <div style={{ background: '#fff', border: '2px solid #2563EB', borderRadius: 12, padding: 11, marginBottom: 10 }}>
            <b style={{ fontSize: 13, color: '#1E3A8A' }}>⚡ Smart Checkout: {checkoutItem.name}</b>
            <div style={{ fontSize: 11, color: '#475569', margin: '4px 0' }}>
              Shop: <b>{checkoutItem.shop.name}</b> ({checkoutItem.shop.city}) • ETA: <b>{checkoutItem.shop.city === userCity ? '15–20 Mins' : '2–3 Days (Inter-City +₹90)'}</b>
            </div>
            <div style={{ margin: '6px 0', fontSize: 11 }}>
              Select Size: {['S', 'M', 'L', 'XL'].map((sz) => (
                <button key={sz} onClick={() => setSelSize(sz)} style={{ marginRight: 5, padding: '3px 9px', borderRadius: 6, border: '1px solid #94A3B8', background: selSize === sz ? '#1E3A8A' : '#fff', color: selSize === sz ? '#fff' : '#111' }}>{sz}</button>
              ))}
            </div>
            <div style={{ background: '#EFF6FF', padding: 8, borderRadius: 8, fontSize: 11, marginBottom: 7 }}>
              <label style={{ display: 'block', marginBottom: 4 }}>
                <input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> <b>⚡ Pay Online Now: ₹49 Instant Discount!</b>
              </label>
              <label style={{ display: 'block' }}>
                <input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> <b>💵 Cash on Delivery: +₹49 Extra Charge</b> (₹29 Advance Token)
              </label>
              <small style={{ color: '#DC2626', display: 'block', marginTop: 4 }}>* Anti-Fraud Policy: No Cash Refund on fashion/small items — Only Size Exchange available.</small>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={placeOrder} style={{ flex: 1, padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Confirm Order →</button>
              <button onClick={() => setCheckoutItem(null)} style={{ padding: '0 12px', background: '#E2E8F0', border: 'none', borderRadius: 8 }}>Cancel</button>
            </div>
          </div>
        )}
        {slide === 'SLIDE1' && (
          <div>
            <div style={{ display: 'flex', gap: 5, overflowX: 'auto', marginBottom: 8 }}>
              {['ALL', 'Baby', 'Grocery', 'Fashion', 'Parlour', 'Medical'].map((c) => (
                <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '5px 10px', borderRadius: 8, border: 'none', fontSize: 11, fontWeight: 'bold', background: catFilter === c ? '#0F172A' : '#E2E8F0', color: catFilter === c ? '#fff' : '#334155' }}>{c}</button>
              ))}
            </div>
            {allSameCityProducts.map((p) => (
              <div key={p.id} style={{ background: '#fff', borderRadius: 11, padding: 10, marginBottom: 8, border: '1px solid #CBD5E1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <b style={{ fontSize: 12.5 }}>{p.name}</b>
                  <span style={{ background: '#DCFCE7', color: '#166534', fontSize: 10, fontWeight: 'bold', padding: '2px 6px', borderRadius: 6 }}>📍 {p.shop.distKm} km</span>
                </div>
                <small style={{ color: '#64748B', fontSize: 10.5 }}>Sold by: {p.shop.name} ({p.shop.area}) • ⭐ {p.rating}</small>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 7 }}>
                  <div><b style={{ fontSize: 14, color: '#15803D' }}>₹{p.price}</b> <small style={{ textDecoration: 'line-through', color: '#94A3B8' }}>₹{p.offline}</small></div>
                  <button onClick={() => setCheckoutItem(p)} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 'bold', fontSize: 11.5 }}>Buy Now (₹49 Off Online)</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {slide === 'SLIDE2' && !activeShop && filteredShops.map((s) => {
          const open = isShopOpen(s);
          return (
            <div key={s.id} onClick={() => open && setActiveShop(s)} style={{ background: '#fff', borderRadius: 12, padding: 11, marginBottom: 8, border: '1px solid #CBD5E1', opacity: open ? 1 : 0.48, cursor: open ? 'pointer' : 'not-allowed' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 13 }}>{s.name}</b>
                <span style={{ background: open ? '#DCFCE7' : '#FEE2E2', color: open ? '#166534' : '#991B1B', fontSize: 9.5, fontWeight: 'bold', padding: '2px 7px', borderRadius: 7 }}>
                  {open ? '🟢 LIVE OPEN (' + s.openHour + ':00-' + s.closeHour + ':00)' : '🔴 CLOSED (Opens ' + s.openHour + ':00)'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
                📍 {s.area}, <b>{s.city} - {s.pincode}</b> • {s.type} • <b>{s.distKm} km</b>
              </div>
            </div>
          );
        })}

        {slide === 'SLIDE2' && activeShop && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <button onClick={() => setActiveShop(null)} style={{ background: '#E2E8F0', border: 'none', borderRadius: 7, padding: '4px 9px', fontSize: 11, fontWeight: 'bold', marginBottom: 7 }}>← All Shops</button>
            <div><b style={{ fontSize: 14, color: '#1E3A8A' }}>{activeShop.name}</b></div>
            <small style={{ color: '#64748B' }}>{activeShop.area}, {activeShop.city} - {activeShop.pincode}</small>
            <input placeholder="🔍 Search inside this shop (Kurti, Gold, Milk...)" value={inShopQ} onChange={(e) => setInShopQ(e.target.value)} style={{ ...inp, marginTop: 8 }} />
            {activeShop.items.filter((it) => !inShopQ.trim() || (it.name + ' ' + it.tags).toLowerCase().includes(inShopQ.toLowerCase())).map((it) => (
              <div key={it.id} style={{ borderTop: '1px solid #E2E8F0', paddingTop: 8, marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <b style={{ fontSize: 12.5 }}>{it.name}</b>
                  <b style={{ color: '#15803D' }}>₹{it.price}</b>
                </div>
                <div style={{ background: '#F8FAFC', padding: 6, borderRadius: 7, fontSize: 10.5, color: '#475569', margin: '5px 0' }}>
                  <b>⭐ {it.rating} Customer Reviews:</b> {it.reviews.join(' | ')}
                </div>
                <button onClick={() => setCheckoutItem({ ...it, shop: activeShop })} style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, fontWeight: 'bold' }}>Order Now (₹49 Online Discount) →</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
