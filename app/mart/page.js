'use client';
import { useState, useEffect, useRef } from 'react';

const SHOPS = [
  {
    id: 'S1', name: 'Shreeji Super Kirana & Snacks', area: 'Kaliyabid', pincode: '364002', city: 'Bhavnagar',
    type: 'Grocery', distKm: 0.8, status: 'LIVE', bg: '#1E3A8A', icon: '🏪',
    items: [
      { id: 'P1', name: 'Gopal Masala Wafer & Namkeen', tags: 'gopal wafer balaji 5 grocery kirana', cat: 'Grocery', price: 5, mrp: 5, rating: '4.9', bg: '#EA580C', icon: '🥔', varLabel: 'Pack', variants: [{ label: '₹5 Pack', stock: true }, { label: '₹10 Pack', stock: true }, { label: '500g', stock: false }], modes: [] },
      { id: 'P2', name: 'Amul Taaza Milk & Anaj Combo', tags: 'dudh milk amul anaj kirana grocery', cat: 'Grocery', price: 185, mrp: 200, rating: '4.9', bg: '#16A34A', icon: '🥛', varLabel: 'Weight', variants: [{ label: '1 Kg', stock: true }, { label: '5 Kg', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S2', name: 'Royal Fashion & Men Clothes', area: 'Waghawadi Rd', pincode: '364001', city: 'Bhavnagar',
    type: 'Fashion', distKm: 2.1, status: 'LIVE', bg: '#7C2D12', icon: '🏬',
    items: [
      { id: 'P3', name: 'Men Colorblock Casual Jacket', tags: 'men clothes jacket shirt kapda fashion', cat: 'Fashion', price: 475, mrp: 2999, rating: '4.6', bg: '#0284C7', icon: '🧥', varLabel: 'Size', variants: [{ label: 'S', stock: true }, { label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: false }], modes: [] },
      { id: 'P3B', name: 'Men Pure Cotton Formal Shirt', tags: 'men clothes shirt kapda fashion', cat: 'Fashion', price: 299, mrp: 1299, rating: '4.7', bg: '#1E293B', icon: '👔', varLabel: 'Size', variants: [{ label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S3', name: 'Mahadev Iron & Hardware Tools', area: 'Chitra GIDC', pincode: '364004', city: 'Bhavnagar',
    type: 'Hardware', distKm: 2.6, status: 'LIVE', bg: '#334155', icon: '🔧',
    items: [
      { id: 'P4', name: 'Chrome Ring Pana / Spanner', tags: 'pana spanner lokhand hardware', cat: 'Hardware', price: 140, mrp: 180, rating: '4.8', bg: '#475569', icon: '🔧', varLabel: 'Pana No.', variants: [{ label: '8mm', stock: true }, { label: '10mm', stock: true }, { label: '14mm', stock: false }], modes: [] }
    ]
  },
  {
    id: 'S4', name: 'Star Hair Salon & Barber Studio', area: 'Sardar Nagar', pincode: '364001', city: 'Bhavnagar',
    type: 'Salon', distKm: 1.4, status: 'LIVE', bg: '#6D28D9', icon: '💇',
    items: [
      { id: 'P5', name: 'Hair Cut + Beard + Facial', tags: 'hair cut salon barber beauty', cat: 'Salon', price: 249, mrp: 450, rating: '4.9', bg: '#7C3AED', icon: '💇', varLabel: 'Slot', variants: [{ label: '10:30 AM', stock: true }, { label: '12:00 PM', stock: false }, { label: '05:00 PM', stock: true }], modes: ['💺 Shop Seat (₹29 Adv)', '🏠 Home Visit (₹29 Adv)'] }
    ]
  },
  {
    id: 'S5', name: 'Surya Solar & Morbi Tiles Hub', area: 'Ghogha Circle', pincode: '364001', city: 'Bhavnagar',
    type: 'Solar & Tiles', distKm: 1.9, status: 'LIVE', bg: '#B45309', icon: '☀️',
    items: [
      { id: 'P6', name: 'Rooftop Solar System + Subsidy', tags: 'solar panel kw', cat: 'Solar', price: 48000, mrp: 65000, rating: '4.9', bg: '#D97706', icon: '☀️', varLabel: 'Capacity', variants: [{ label: '2 kW', stock: true }, { label: '3 kW', stock: true }, { label: '5 kW', stock: true }], modes: ['☀️ Solar Shop Install', '🛠️ Panel Clean (₹299)'] },
      { id: 'P7', name: 'Morbi Direct 2x4 Vitrified Tiles (Box)', tags: 'tiles ceramic morbi', cat: 'Tiles', price: 650, mrp: 850, rating: '4.8', bg: '#0F766E', icon: '🧱', varLabel: 'Finish', variants: [{ label: 'Glossy', stock: true }, { label: 'Matte', stock: true }], modes: ['🚚 Factory Direct'] }
    ]
  },
  {
    id: 'S6', name: 'GOVIND Petrol & Diesel Pump', area: 'Rammantra Circle', pincode: '364002', city: 'Bhavnagar',
    type: 'Fuel Pump', distKm: 1.1, status: 'LIVE', bg: '#DC2626', icon: '⛽',
    items: [
      { id: 'P8', name: '5 Litre Petrol / Diesel (Min 5L)', tags: 'petrol diesel fuel', cat: 'Fuel', price: 475, mrp: 475, rating: '4.9', bg: '#B91C1C', icon: '⛽', varLabel: 'Fuel', variants: [{ label: '5L Petrol', stock: true }, { label: '5L Diesel', stock: true }], modes: ['♻️ Returnable Can (₹0)', '🛢️ Buy Jerry Can (+₹249)'] }
    ]
  }
];

const FEE_TABLE = {
  1000: 49, 2000: 59, 3000: 69, 4000: 79, 5000: 89,
  6000: 95, 7000: 100, 8000: 105, 9000: 110, 10000: 120
};
export default function GovindLocalStoresPage() {
  const userCity = 'Bhavnagar';
  const [tab, setTab] = useState('ITEMS');
  const [catFilter, setCatFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [activeShop, setActiveShop] = useState(null);
  const [bazarMode, setBazarMode] = useState(false);
  const [bazarCart, setBazarCart] = useState([]);
  const [payMode, setPayMode] = useState('ONLINE');
  const [custAddr, setCustAddr] = useState('Sardar Nagar, Bhavnagar - 364001');
  const [editAddr, setEditAddr] = useState(false);
  const [sqft, setSqft] = useState(200);
  const [orderDone, setOrderDone] = useState(null);

  const [cashAmt, setCashAmt] = useState(2000);
  const [bankBooked, setBankBooked] = useState(null);

  const [camOpen, setCamOpen] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [scanCode, setScanCode] = useState('');
  const [scanRes, setScanRes] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const c = sp.get('cat');
      const m = sp.get('mode');
      if (m === 'scan') { setTab('SCAN'); }
      if (m === 'bazar') { setBazarMode(true); }
      if (c) {
        const low = c.toLowerCase();
        if (low.includes('men') || low.includes('cloth') || low.includes('fashion')) setCatFilter('Fashion');
        else if (low.includes('salon') || low.includes('beauty') || low.includes('hair')) setCatFilter('Salon');
        else if (low.includes('grocery') || low.includes('kirana')) setCatFilter('Grocery');
        else if (low.includes('hardware')) setCatFilter('Hardware');
        else if (low.includes('solar')) setCatFilter('Solar');
        else if (low.includes('tile')) setCatFilter('Tiles');
        else if (low.includes('fuel') || low.includes('petrol')) setCatFilter('Fuel');
        else setQ(c);
      }
    } catch {}
  }, []);

  const cityProducts = SHOPS
    .filter((s) => s.city === userCity && s.status === 'LIVE')
    .sort((a, b) => a.distKm - b.distKm)
    .flatMap((s) => s.items.map((it) => ({ ...it, shop: s })))
    .filter((p) => (catFilter === 'ALL' || p.cat === catFilter) && (!q.trim() || `${p.name} ${p.tags} ${p.cat}`.toLowerCase().includes(q.toLowerCase())));

  function evaluateQr(raw) {
    const code = String(raw || '').trim().toUpperCase();
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    if (code.startsWith('GOV-BNK-')) {
      setScanRes({ ok: true, role: 'GOVIND BANK AGENT', name: 'Rajesh Parmar', area: 'Bhavnagar Central', id: code, otp, msg: 'Our GOVIND Bank Agent Verified • Your money is totally safe — Give OTP: ' + otp });
    } else if (code.startsWith('GOV-DEL-')) {
      setScanRes({ ok: true, role: 'GOVIND DELIVERY BOY', name: 'Karan Makwana', area: 'Kaliyabid & Waghawadi', id: code, otp, msg: 'Our GOVIND Delivery Boy Verified • Your money is totally safe — Give OTP: ' + otp });
    } else {
      setScanRes({ ok: false, id: code || 'UNKNOWN', msg: 'FAKE / NOT VERIFIED! Do NOT give money or OTP!' });
    }
  }

  async function startCameraScanner() {
    setTab('SCAN');
    setCamOpen(true);
    setCamErr('');
    setScanRes(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      if ('BarcodeDetector' in window) {
        const det = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
        const t = setInterval(async () => {
          if (!videoRef.current || !streamRef.current) { clearInterval(t); return; }
          try {
            const found = await det.detect(videoRef.current);
            if (found && found.length > 0) {
              clearInterval(t);
              stopCameraScanner();
              evaluateQr(found[0].rawValue);
            }
          } catch {}
        }, 500);
      } else {
        setCamErr('Camera Active! Point at GOVIND I-Card QR or enter ID below.');
      }
    } catch {
      setCamErr('Please allow camera permission or enter Agent ID below to verify.');
    }
  }

  function stopCameraScanner() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCamOpen(false);
  }
  function handleOrder(list) {
    if (!list || list.length === 0) return;
    const subTotal = list.reduce((s, i) => s + i.price, 0);
    const hasSalon = list.some((i) => i.cat === 'Salon');
    const govFee = subTotal < 100 ? 0.5 : 5;
    const shopsCnt = new Set(list.map((i) => i.shopName)).size;
    const delFee = hasSalon || subTotal >= 499 ? 0 : (shopsCnt > 1 ? 45 : 20);
    const advNow = hasSalon ? 29 : (payMode === 'COD' ? 49 : 0);
    const grand = +(subTotal + govFee + delFee).toFixed(2);
    const dueLater = Math.max(0, +(grand - advNow).toFixed(2));
    const vehicle = list.length >= 4 || subTotal >= 1500 ? '🛺 Auto Rickshaw / Eeco' : (hasSalon ? '💇 Barber / Salon Slot' : '🏍️ Bike Rider');
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderDone({ id: 'GOV-' + Date.now().toString().slice(-5), subTotal, govFee, delFee, grand, advNow, dueLater, vehicle, pin });
    setBazarCart([]);
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: '11px 13px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <button onClick={startCameraScanner} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, padding: '4px 9px', fontWeight: 'bold', fontSize: 10.5 }}>📷 Scan Agent QR</button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <b style={{ fontSize: 13.5, color: '#fff' }}>📍 {userCity} Local Stores (0% Comm.)</b>
          <button onClick={() => { setBazarMode(!bazarMode); setTab('ITEMS'); }} style={{ background: bazarMode ? '#16A34A' : '#334155', color: '#fff', border: '1px solid #FACC15', borderRadius: 8, padding: '5px 9px', fontWeight: 'bold', fontSize: 10.5 }}>
            {bazarMode ? '✅ बाज़ार मोड चालू' : '🛍️ चलो बाज़ार चलते हैं!'}
          </button>
        </div>
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 5, marginBottom: 8 }}>
          {[['ITEMS', '📦 Items'], ['SHOPS', '🏪 Shops'], ['BANK', '🏛️ Banq'], ['SCAN', '📷 QR Verify']].map(([k, lbl]) => (
            <button key={k} onClick={() => { setTab(k); setActiveShop(null); }} style={{ padding: '7px 3px', borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#2563EB' : '#E2E8F0', color: tab === k ? '#fff' : '#1E293B' }}>{lbl}</button>
          ))}
        </div>

        <div style={{ background: '#fff', borderRadius: 9, padding: '7px 9px', border: '1px solid #CBD5E1', marginBottom: 8, fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>📍 <b>Deliver to:</b> {custAddr}</span>
            <button onClick={() => setEditAddr(!editAddr)} style={{ background: '#EFF6FF', color: '#2563EB', border: 'none', borderRadius: 5, padding: '2px 7px', fontWeight: 'bold', fontSize: 10 }}>{editAddr ? 'Save' : 'Change'}</button>
          </div>
          {editAddr && <input value={custAddr} onChange={(e) => setCustAddr(e.target.value)} style={{ width: '100%', padding: 6, marginTop: 5, borderRadius: 6, border: '1px solid #94A3B8', boxSizing: 'border-box' }} />}
        </div>

        {bazarMode && (
          <div style={{ background: '#FEF3C7', border: '1.5px solid #D97706', borderRadius: 10, padding: 9, marginBottom: 8, fontSize: 11 }}>
            <b>🛍️ चलो बाज़ार चलते हैं! ({bazarCart.length} items in Bag)</b>
            <div style={{ color: '#92400E', fontSize: 10, margin: '3px 0' }}>घर बैठे किराना, आटा, कपड़े अलग-अलग दुकानों से जोड़ें और 1 साथ ऑर्डर करें!</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 5 }}>
              <label><input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> Online</label>
              <label><input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> COD (₹49 Adv Minus)</label>
              <button onClick={() => handleOrder(bazarCart)} style={{ marginLeft: 'auto', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 10px', fontWeight: 'bold' }}>Order All ({bazarCart.length}) →</button>
            </div>
          </div>
        )}

        {orderDone && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 10, padding: 9, marginBottom: 8, fontSize: 11 }}>
            <b style={{ color: '#15803D' }}>✅ Order Confirmed ({orderDone.id}) • {orderDone.vehicle}</b>
            <div>Items: ₹{orderDone.subTotal} + Govind Fee: ₹{orderDone.govFee} + Delivery: ₹{orderDone.delFee} = <b>Total ₹{orderDone.grand}</b></div>
            <div><b>Advance Paid:</b> ₹{orderDone.advNow} • <b>Balance Due:</b> ₹{orderDone.dueLater} • <b>🔐 PIN:</b> {orderDone.pin}</div>
          </div>
        )}
        {tab === 'ITEMS' && (
          <div>
            <input placeholder="🔍 Search Gopal ₹5, Men Clothes, Pana, Salon, Solar, Petrol..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 8 }}>
              {['ALL', 'Fashion', 'Grocery', 'Hardware', 'Salon', 'Solar', 'Tiles', 'Fuel'].map((c) => (
                <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '4px 9px', borderRadius: 7, border: 'none', fontSize: 10.5, fontWeight: 'bold', background: catFilter === c ? '#0F172A' : '#E2E8F0', color: catFilter === c ? '#fff' : '#334155' }}>{c}</button>
              ))}
            </div>
            {catFilter === 'Tiles' && (
              <div style={{ background: '#ECFEFF', border: '1px solid #06B6D4', borderRadius: 9, padding: 8, marginBottom: 8, fontSize: 11 }}>
                <b>🧱 Morbi Tiles Sq.Ft → Box Calculator:</b>{' '}
                <input type="number" value={sqft} onChange={(e) => setSqft(Number(e.target.value))} style={{ width: 65, padding: 3, borderRadius: 5, border: '1px solid #94A3B8' }} /> Sq.Ft = <b>{Math.ceil((sqft || 0) / 16)} Boxes</b> (Tempo/Eicher Direct)
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {cityProducts.map((p) => (
                <div key={p.id} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <div style={{ height: 95, background: p.bg, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <span style={{ fontSize: 34 }}>{p.icon}</span>
                    <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#fff', color: '#111', padding: '1px 4px', borderRadius: 4, fontSize: 8.5, fontWeight: 'bold' }}>{p.rating} ★</span>
                    <span style={{ position: 'absolute', top: 4, right: 4, background: '#0F172A', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8 }}>{p.shop.distKm}km</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ margin: '3px 0' }}><b style={{ fontSize: 11.5 }}>₹{p.price}</b></div>
                    <button onClick={() => bazarMode ? setBazarCart([...bazarCart, { ...p, shopName: p.shop.name }]) : handleOrder([{ ...p, shopName: p.shop.name }])} style={{ width: '100%', padding: 4, background: bazarMode ? '#D97706' : '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>
                      {bazarMode ? '+ Bag' : (p.cat === 'Salon' ? 'Book (₹29 Adv)' : 'Buy Now')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'SHOPS' && !activeShop && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {SHOPS.map((s) => (
              <div key={s.id} onClick={() => setActiveShop(s)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #CBD5E1', cursor: 'pointer' }}>
                <div style={{ height: 95, background: s.bg, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <span style={{ fontSize: 34 }}>{s.icon}</span>
                  <span style={{ position: 'absolute', top: 4, left: 4, background: '#E11D48', color: '#fff', padding: '1px 5px', borderRadius: 4, fontSize: 8, fontWeight: 'bold' }}>🔴 LIVE</span>
                  <span style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.7)', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8 }}>{s.distKm}km</span>
                </div>
                <div style={{ padding: 6 }}>
                  <div style={{ fontSize: 10, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                  <div style={{ fontSize: 8.5, color: '#475569' }}>{s.area} • {s.pincode}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === 'SHOPS' && activeShop && (
          <div>
            <button onClick={() => setActiveShop(null)} style={{ background: '#E2E8F0', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 11, fontWeight: 'bold', marginBottom: 7 }}>← All Shops</button>
            <div style={{ background: '#fff', padding: 9, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 8 }}>
              <b>{activeShop.name}</b> • <small>{activeShop.area}, {activeShop.city}</small>
            </div>
            {activeShop.items.map((it) => (
              <div key={it.id} style={{ background: '#fff', padding: 9, borderRadius: 9, border: '1px solid #E2E8F0', marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><b>{it.name}</b><br /><small>₹{it.price} • {it.variants.map((v) => v.stock ? v.label : v.label + '(N/A)').join(', ')}</small></div>
                <button onClick={() => handleOrder([{ ...it, shopName: activeShop.name }])} style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, padding: '6px 10px', fontWeight: 'bold', fontSize: 11 }}>Order →</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'BANK' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 13.5, color: '#1E3A8A' }}>🏛️ Live Bank Doorstep Cash (₹1,000–₹10,000)</b>
            <select value={cashAmt} onChange={(e) => setCashAmt(Number(e.target.value))} style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #CBD5E1', margin: '8px 0' }}>
              {Object.keys(FEE_TABLE).map((amt) => <option key={amt} value={amt}>₹{amt} Cash (Service Charge: ₹{FEE_TABLE[amt]})</option>)}
            </select>
            <button onClick={() => setBankBooked({ amt: cashAmt, fee: FEE_TABLE[cashAmt], otp: Math.floor(1000 + Math.random() * 9000) })} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>Call GOVIND Bank Agent (Fee ₹{FEE_TABLE[cashAmt]}) →</button>
            {bankBooked && (
              <div style={{ marginTop: 8, padding: 9, background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 9, fontSize: 11 }}>
                <b>✅ Assigned:</b> Rajesh Parmar (GOV-BNK-001)<br />
                <b>🔐 First Scan Agent I-Card QR, Then Give OTP:</b> <span style={{ fontSize: 14, fontWeight: 'bold', color: '#15803D' }}>{bankBooked.otp}</span>
              </div>
            )}
          </div>
        )}

        {tab === 'SCAN' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <b style={{ fontSize: 13 }}>📷 Live Camera I-Card QR Scanner</b>
              {!camOpen ? <button onClick={startCameraScanner} style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, padding: '4px 9px', fontSize: 10.5, fontWeight: 'bold' }}>Start Camera</button> : <button onClick={stopCameraScanner} style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 7, padding: '4px 9px', fontSize: 10.5 }}>Stop</button>}
            </div>
            {camOpen && <video ref={videoRef} playsInline muted style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 9, background: '#000', border: '2px dashed #22C55E', marginBottom: 6 }} />}
            {camErr && <div style={{ fontSize: 10.5, color: '#B45309', marginBottom: 6 }}>{camErr}</div>}
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <input placeholder="Scan QR or Enter ID (GOV-BNK-001 / GOV-DEL-001)" value={scanCode} onChange={(e) => setScanCode(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11 }} />
              <button onClick={() => { stopCameraScanner(); evaluateQr(scanCode); }} style={{ padding: '0 12px', background: '#0F172A', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11 }}>Verify</button>
            </div>
            {scanRes && (
              <div style={{ padding: 12, borderRadius: 12, background: scanRes.ok ? '#DCFCE7' : '#FEE2E2', border: scanRes.ok ? '2.5px solid #16A34A' : '2.5px solid #DC2626', color: scanRes.ok ? '#14532D' : '#991B1B', textAlign: 'center' }}>
                <div style={{ fontSize: 40, lineHeight: 1 }}>{scanRes.ok ? '✅' : '❌'}</div>
                {scanRes.ok ? (
                  <div style={{ marginTop: 6, background: '#0F172A', color: '#fff', borderRadius: 10, padding: 9, textAlign: 'left', border: '1.5px solid #FACC15' }}>
                    <div style={{ color: '#FACC15', fontWeight: 'bold', fontSize: 12 }}>🆔 GOVIND OFFICIAL I-CARD</div>
                    <div style={{ fontSize: 11, marginTop: 3 }}><b>Name:</b> {scanRes.name} • <b>ID:</b> {scanRes.id}</div>
                    <div style={{ fontSize: 11 }}><b>Role:</b> {scanRes.role} • <b>Area:</b> {scanRes.area}</div>
                  </div>
                ) : null}
                <p style={{ fontSize: 12, fontWeight: 'bold', margin: '7px 0 0' }}>{scanRes.msg}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
