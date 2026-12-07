'use client';
import { useState } from 'react';

function makeThumb(bg, emoji, label) {
  const svg = '<svg xmlns="http://w3.org" width="320" height="360"><rect width="320" height="360" fill="' + bg + '"/><text x="160" y="165" font-size="95" text-anchor="middle">' + emoji + '</text><text x="160" y="245" font-size="22" font-family="sans-serif" font-weight="bold" fill="#fff" text-anchor="middle">' + label + '</text></svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const SHOPS = [
  {
    id: 'S1', name: 'Shreeji Super Kirana & Snacks', area: 'Kaliyabid', pincode: '364002', city: 'Bhavnagar',
    type: 'Kirana & Snacks', distKm: 0.8, status: 'LIVE', boardImg: makeThumb('#1E3A8A', '🏪', 'SHREEJI KIRANA'),
    items: [
      { id: 'P1', name: 'Gopal Masala Wafer & Namkeen Pack', tags: 'gopal wafer balaji namkeen 5', cat: 'Grocery', price: 5, mrp: 5, rating: '4.9', revCount: '9.8K+', variantLabel: 'Select Pack', variants: [{ label: '₹5 Pack', stock: true }, { label: '₹10 Pack', stock: true }, { label: 'Family 500g', stock: false }], colors: [{ name: 'Masala Magic', img: makeThumb('#EA580C', '🥔', 'GOPAL ₹5 PACK') }], modeOptions: [] },
      { id: 'P2', name: 'Amul Taaza Fresh Milk & Grocery', tags: 'dudh milk amul anaj kirana', cat: 'Grocery', price: 33, mrp: 34, rating: '4.9', revCount: '4.5K+', variantLabel: 'Select Weight', variants: [{ label: '500 ml', stock: true }, { label: '1 Litre', stock: true }, { label: '5 Litre', stock: false }], colors: [{ name: 'Fresh Pouch', img: makeThumb('#16A34A', '🥛', 'AMUL MILK') }], modeOptions: [] }
    ]
  },
  {
    id: 'S2', name: 'Royal Men & Ladies Fashion Hub', area: 'Waghawadi Rd', pincode: '364001', city: 'Bhavnagar',
    type: 'Fashion & Wear', distKm: 2.1, status: 'LIVE', boardImg: makeThumb('#7C2D12', '🏬', 'ROYAL FASHION'),
    items: [
      {
        id: 'P3', name: 'Men Colorblock Casual Jacket', tags: 'jacket shirt men kapda fashion', cat: 'Fashion', price: 475, mrp: 2999, rating: '4.6', revCount: '6.3K+',
        variantLabel: 'Select Size (Dimmed = Out of Stock)',
        variants: [{ label: 'S', stock: true }, { label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: false }, { label: 'XXL', stock: false }],
        colors: [{ name: 'Ice Blue & White', img: makeThumb('#0284C7', '🧥', 'ICE BLUE JACKET') }, { name: 'Jet Black & Red', img: makeThumb('#1E293B', '🧥', 'BLACK JACKET') }],
        modeOptions: []
      }
    ]
  },
  {
    id: 'S3', name: 'Mahadev Iron & Hardware Tools', area: 'Chitra GIDC', pincode: '364004', city: 'Bhavnagar',
    type: 'Hardware & Iron', distKm: 2.6, status: 'LIVE', boardImg: makeThumb('#334155', '🔧', 'MAHADEV HARDWARE'),
    items: [
      {
        id: 'P4', name: 'Chrome Vanadium Ring Pana / Spanner', tags: 'pana spanner lokhand hardware tools', cat: 'Hardware', price: 140, mrp: 180, rating: '4.8', revCount: '1.4K+',
        variantLabel: 'Select Pana Number (mm)',
        variants: [{ label: '8mm', stock: true }, { label: '10mm', stock: true }, { label: '12mm', stock: true }, { label: '14mm', stock: false }, { label: '17mm', stock: true }],
        colors: [{ name: 'Heavy Steel', img: makeThumb('#475569', '🔧', 'RING PANA SET') }],
        modeOptions: []
      }
    ]
  },
  {
    id: 'S4', name: 'Star Hair Salon & Beauty Studio', area: 'Sardar Nagar', pincode: '364001', city: 'Bhavnagar',
    type: 'Hair & Salon', distKm: 1.4, status: 'LIVE', boardImg: makeThumb('#6D28D9', '💇', 'STAR HAIR SALON'),
    items: [
      {
        id: 'P5', name: 'Hair Cut + Beard + Charcoal Facial', tags: 'hair cut salon barber facial', cat: 'Salon', price: 249, mrp: 450, rating: '4.9', revCount: '3.1K+',
        variantLabel: 'Select Time Slot',
        variants: [{ label: '10:30 AM', stock: true }, { label: '12:00 PM', stock: false }, { label: '05:00 PM', stock: true }, { label: '07:30 PM', stock: true }],
        colors: [{ name: 'Salon Package', img: makeThumb('#7C3AED', '💇', 'HAIR & FACIAL') }],
        modeOptions: ['💺 Shop Seat Booking', '🏠 Home Visit Barber']
      }
    ]
  },
  {
    id: 'S5', name: 'Surya Shakti Solar Shop & Service', area: 'Ghogha Circle', pincode: '364001', city: 'Bhavnagar',
    type: 'Solar Shop & Service', distKm: 1.9, status: 'LIVE', boardImg: makeThumb('#D97706', '☀️', 'SURYA SOLAR'),
    items: [
      {
        id: 'P6', name: 'Rooftop Solar System + Govt Subsidy', tags: 'solar panel kW subsidy', cat: 'Solar', price: 48000, mrp: 65000, rating: '4.9', revCount: '890+',
        variantLabel: 'Select Solar Capacity (kW)',
        variants: [{ label: '2 kW', stock: true }, { label: '3 kW (Best)', stock: true }, { label: '5 kW', stock: true }, { label: '10 kW', stock: true }],
        colors: [{ name: 'On-Grid System', img: makeThumb('#B45309', '☀️', '3KW SOLAR') }],
        modeOptions: ['☀️ New Solar Shop Install', '🛠️ Panel Cleaning & Repair (₹299)']
      }
    ]
  },
  {
    id: 'S6', name: 'CarePlus Medical & Pharmacy', area: 'Nilambaug', pincode: '364001', city: 'Bhavnagar',
    type: 'Medical Store', distKm: 3.4, status: 'LUNCH', boardImg: makeThumb('#991B1B', '🏥', 'CAREPLUS MED'),
    items: []
  }
];
export default function GovindSmartMartPage() {
  const userCity = 'Bhavnagar';
  const [slide, setSlide] = useState('SLIDE1');
  const [catFilter, setCatFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [activeShop, setActiveShop] = useState(null);
  const [inShopQ, setInShopQ] = useState('');

  const [detailItem, setDetailItem] = useState(null);
  const [colorIdx, setColorIdx] = useState(0);
  const [selVar, setSelVar] = useState('');
  const [selMode, setSelMode] = useState('');
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState('BROWSE');

  const [custName, setCustName] = useState('Gaurang Chavda');
  const [custPhone, setCustPhone] = useState('8401426326');
  const [custAddr, setCustAddr] = useState('Sardar Nagar, Bhavnagar, Gujarat');
  const [editAddr, setEditAddr] = useState(false);
  const [payMode, setPayMode] = useState('ONLINE');
  const [orderDone, setOrderDone] = useState(null);

  const cityProducts = SHOPS
    .filter((s) => s.city === userCity && s.status === 'LIVE')
    .sort((a, b) => a.distKm - b.distKm)
    .flatMap((s) => s.items.map((it) => ({ ...it, shop: s })))
    .filter((p) => (catFilter === 'ALL' || p.cat === catFilter) && (!q.trim() || `${p.name} ${p.tags} ${p.cat}`.toLowerCase().includes(q.toLowerCase())));

  const shopList = [...SHOPS]
    .sort((a, b) => (a.city === userCity ? -1 : 1) - (b.city === userCity ? -1 : 1) || a.distKm - b.distKm)
    .filter((s) => !q.trim() || `${s.name} ${s.area} ${s.pincode} ${s.city} ${s.type} ${s.items.map((i) => i.tags).join(' ')}`.toLowerCase().includes(q.toLowerCase()));

  function openProductDetail(p) {
    setDetailItem(p);
    setColorIdx(0);
    const firstAvail = (p.variants || []).find((v) => v.stock);
    setSelVar(firstAvail ? firstAvail.label : '');
    setSelMode((p.modeOptions && p.modeOptions[0]) || '');
    setQty(1);
    setStep('DETAIL');
  }

  function confirmFinalOrder() {
    if (!detailItem) return;
    const total = detailItem.price * qty;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderDone({
      id: 'GOV-' + Date.now().toString().slice(-5),
      item: detailItem.name,
      variant: selVar + (selMode ? ' • ' + selMode : ''),
      qty,
      total,
      pin
    });
    setStep('BROWSE');
    setDetailItem(null);
  }
  if (step === 'DETAIL' && detailItem) {
    const activeColor = detailItem.colors[colorIdx] || detailItem.colors[0];
    const discPct = detailItem.mrp > detailItem.price ? Math.round(((detailItem.mrp - detailItem.price) / detailItem.mrp) * 100) : 0;
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#fff', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 70 }}>
        <div style={{ padding: '10px 12px', background: '#0F172A', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => setStep('BROWSE')} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '5px 10px', fontWeight: 'bold', fontSize: 11.5 }}>← Back</button>
          <b style={{ fontSize: 12.5, color: '#FACC15' }}>{detailItem.shop.name}</b>
        </div>
        <div style={{ position: 'relative', height: 240, background: '#F8FAFC' }}>
          <img src={activeColor.img} alt={detailItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <span style={{ position: 'absolute', bottom: 10, left: 10, background: '#fff', padding: '4px 9px', borderRadius: 8, fontSize: 11.5, fontWeight: 'bold' }}>{detailItem.rating} ★ | {detailItem.revCount}</span>
        </div>
        <div style={{ padding: 12 }}>
          {detailItem.colors.length > 1 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, marginBottom: 5 }}>Option: <b>{activeColor.name}</b></div>
              <div style={{ display: 'flex', gap: 8 }}>
                {detailItem.colors.map((c, idx) => (
                  <div key={c.name} onClick={() => setColorIdx(idx)} style={{ width: 52, height: 58, borderRadius: 8, overflow: 'hidden', border: colorIdx === idx ? '2.5px solid #2563EB' : '1px solid #CBD5E1', cursor: 'pointer' }}>
                    <img src={c.img} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {detailItem.modeOptions && detailItem.modeOptions.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 5 }}>Choose Service Type:</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {detailItem.modeOptions.map((m) => (
                  <button key={m} onClick={() => setSelMode(m)} style={{ padding: '6px 11px', borderRadius: 8, border: selMode === m ? '2px solid #2563EB' : '1px solid #CBD5E1', background: selMode === m ? '#EFF6FF' : '#fff', fontWeight: 'bold', fontSize: 11.5 }}>{m}</button>
                ))}
              </div>
            </div>
          )}

          <div style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 6 }}>{detailItem.variantLabel}:</div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 12 }}>
            {(detailItem.variants || []).map((v) => (
              <button key={v.label} disabled={!v.stock} onClick={() => v.stock && setSelVar(v.label)} style={{ padding: '7px 12px', borderRadius: 8, border: selVar === v.label ? '2px solid #0F172A' : '1px solid #CBD5E1', background: !v.stock ? '#F1F5F9' : (selVar === v.label ? '#0F172A' : '#fff'), color: !v.stock ? '#94A3B8' : (selVar === v.label ? '#fff' : '#0F172A'), textDecoration: !v.stock ? 'line-through' : 'none', opacity: !v.stock ? 0.5 : 1, fontWeight: 'bold', fontSize: 11.5, cursor: v.stock ? 'pointer' : 'not-allowed' }}>
                {v.label} {!v.stock && '(N/A)'}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 4 }}>{detailItem.name}</div>
          <div style={{ marginBottom: 10 }}>
            {discPct > 0 && <span style={{ color: '#16A34A', fontWeight: 'bold', fontSize: 15, marginRight: 6 }}>↓{discPct}%</span>}
            {detailItem.mrp > detailItem.price && <span style={{ textDecoration: 'line-through', color: '#94A3B8', fontSize: 14, marginRight: 6 }}>₹{detailItem.mrp}</span>}
            <b style={{ fontSize: 20 }}>₹{detailItem.price}</b>
          </div>

          <div style={{ background: '#F8FAFC', padding: 9, borderRadius: 9, border: '1px solid #E2E8F0', fontSize: 11.5, lineHeight: 1.6 }}>
            <div>📍 <b>Delivering to:</b> {custAddr}</div>
            <div>🏪 <b>Sold By:</b> {detailItem.shop.name} ({detailItem.shop.area}) • <b>0% Commission</b></div>
            <div style={{ color: '#DC2626', fontWeight: 'bold' }}>🔄 Exchange / Re-Service Policy • 📦 Open-Box Check</div>
          </div>
          <button onClick={() => setStep('CHECKOUT')} style={{ width: '100%', marginTop: 12, padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 10, fontWeight: '900', fontSize: 14 }}>Buy / Book Now →</button>
        </div>
      </main>
    );
  }
  if (step === 'CHECKOUT' && detailItem) {
    const activeColor = detailItem.colors[colorIdx] || detailItem.colors[0];
    const total = detailItem.price * qty;
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 30 }}>
        <div style={{ padding: '11px 13px', background: '#0F172A', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setStep('DETAIL')} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 7, padding: '4px 9px', fontWeight: 'bold' }}>←</button>
          <b style={{ fontSize: 14 }}>Confirm Details &amp; Address</b>
        </div>
        <div style={{ padding: 11 }}>
          <div style={{ background: '#fff', borderRadius: 11, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <b style={{ fontSize: 13 }}>Delivering to: {custName}</b>
              <button onClick={() => setEditAddr(!editAddr)} style={{ background: '#EFF6FF', color: '#2563EB', border: '1px solid #93C5FD', borderRadius: 6, padding: '3px 9px', fontWeight: 'bold', fontSize: 11 }}>{editAddr ? 'Save' : 'Change'}</button>
            </div>
            {!editAddr ? (
              <div style={{ fontSize: 11.5, color: '#475569' }}>{custAddr}<br />📞 {custPhone}</div>
            ) : (
              <div>
                <input value={custName} onChange={(e) => setCustName(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 5, borderRadius: 7, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 5, borderRadius: 7, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                <input value={custAddr} onChange={(e) => setCustAddr(e.target.value)} style={{ width: '100%', padding: 7, borderRadius: 7, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: 11, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9, display: 'flex', gap: 10 }}>
            <img src={activeColor.img} alt={detailItem.name} style={{ width: 65, height: 75, borderRadius: 8, objectFit: 'cover' }} />
            <div style={{ flex: 1, fontSize: 11.5 }}>
              <b>{detailItem.name}</b><br />
              <small style={{ color: '#2563EB', fontWeight: 'bold' }}>{selVar} {selMode && ('• ' + selMode)}</small><br />
              <div style={{ marginTop: 5, display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ padding: '2px 8px' }}>-</button>
                <b>{qty}</b>
                <button onClick={() => setQty(qty + 1)} style={{ padding: '2px 8px' }}>+</button>
                <b style={{ marginLeft: 'auto', fontSize: 14 }}>₹{total}</b>
              </div>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 11, padding: 10, border: '1px solid #CBD5E1', marginBottom: 10, fontSize: 11.5 }}>
            <label style={{ marginRight: 12 }}><input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> UPI / Online Pay</label>
            <label><input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> Cash on Delivery</label>
          </div>

          <button onClick={confirmFinalOrder} style={{ width: '100%', padding: 13, background: '#FACC15', color: '#111', border: 'none', borderRadius: 10, fontWeight: '900', fontSize: 14 }}>Place Order • ₹{total} →</button>
        </div>
      </main>
    );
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

        <input placeholder={slide === 'SLIDE1' ? '🔍 Search Gopal ₹5, Jacket, Pana, Salon, Solar...' : '🔍 Search Shop, Hardware, Salon, Solar, Area...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 8, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' }} />

        {orderDone && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 11, padding: 10, marginBottom: 9, fontSize: 11.5 }}>
            <b style={{ color: '#15803D' }}>✅ Order Confirmed ({orderDone.id})!</b>
            <div>{orderDone.item} ({orderDone.variant} × {orderDone.qty}) • <b>₹{orderDone.total}</b></div>
            <div><b>🔐 Delivery PIN:</b> {orderDone.pin} • 📦 Open-Box Check</div>
          </div>
        )}

        {slide === 'SLIDE1' && (
          <div>
            <div style={{ display: 'flex', gap: 5, overflowX: 'auto', marginBottom: 8 }}>
              {['ALL', 'Grocery', 'Fashion', 'Hardware', 'Salon', 'Solar'].map((c) => (
                <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '4px 10px', borderRadius: 8, border: 'none', fontSize: 11, fontWeight: 'bold', background: catFilter === c ? '#0F172A' : '#E2E8F0', color: catFilter === c ? '#fff' : '#334155' }}>{c}</button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {cityProducts.map((p) => (
                <div key={p.id} onClick={() => openProductDetail(p)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', height: 110 }}>
                    <img src={p.colors[0].img} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#fff', padding: '1px 5px', borderRadius: 5, fontSize: 9, fontWeight: 'bold' }}>{p.rating} ★</span>
                    <span style={{ position: 'absolute', top: 4, right: 4, background: '#0F172A', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8.5 }}>{p.shop.distKm}km</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ marginTop: 2 }}><b style={{ fontSize: 11.5, color: '#0F172A' }}>₹{p.price}</b></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide === 'SLIDE2' && !activeShop && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {shopList.map((s) => {
              const live = s.status === 'LIVE';
              return (
                <div key={s.id} onClick={() => live && setActiveShop(s)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #CBD5E1', opacity: live ? 1 : 0.45, cursor: live ? 'pointer' : 'not-allowed' }}>
                  <div style={{ position: 'relative', height: 110 }}>
                    <img src={s.boardImg} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', top: 4, left: 4, background: live ? '#E11D48' : '#334155', color: '#fff', padding: '1px 5px', borderRadius: 4, fontSize: 8.5, fontWeight: 'bold' }}>
                      {live ? '🔴 LIVE' : '🍽️ LUNCH'}
                    </span>
                    <span style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(15,23,42,0.85)', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8 }}>{s.distKm}km</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                    <div style={{ fontSize: 9, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.area}</div>
                    <div style={{ fontSize: 9, fontWeight: 'bold', color: '#1E3A8A' }}>{s.city} - {s.pincode}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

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
                <div key={it.id} onClick={() => openProductDetail({ ...it, shop: activeShop })} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', height: 110 }}>
                    <img src={it.colors[0].img} alt={it.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#fff', padding: '1px 5px', borderRadius: 5, fontSize: 9, fontWeight: 'bold' }}>{it.rating} ★</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.name}</div>
                    <div style={{ marginTop: 2 }}><b style={{ fontSize: 11.5, color: '#0F172A' }}>₹{it.price}</b></div>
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
