'use client';
import { useState } from 'react';

const SHOPS = [
  {
    id: 'S1', name: 'Shreeji Super Kirana & Snacks', area: 'Kaliyabid', pincode: '364002', city: 'Bhavnagar',
    type: 'Kirana & Snacks', distKm: 0.8, status: 'LIVE', bg: '#1E3A8A', icon: '🏪',
    items: [
      { id: 'P1', name: 'Gopal Masala Wafer & Namkeen', tags: 'gopal wafer balaji 5', cat: 'Grocery', price: 5, mrp: 5, rating: '4.9', bg: '#EA580C', icon: '🥔', varLabel: 'Pack', variants: [{ label: '₹5 Pack', stock: true }, { label: '₹10 Pack', stock: true }, { label: '500g', stock: false }], modes: [] },
      { id: 'P2', name: 'Amul Taaza Milk & Anaj Combo', tags: 'dudh milk amul anaj kirana', cat: 'Grocery', price: 185, mrp: 200, rating: '4.9', bg: '#16A34A', icon: '🥛', varLabel: 'Weight', variants: [{ label: '1 Kg', stock: true }, { label: '5 Kg', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S2', name: 'Royal Fashion & Ladies Wear', area: 'Waghawadi Rd', pincode: '364001', city: 'Bhavnagar',
    type: 'Fashion', distKm: 2.1, status: 'LIVE', bg: '#7C2D12', icon: '🏬',
    items: [
      { id: 'P3', name: 'Men Colorblock Casual Jacket', tags: 'jacket shirt kapda fashion', cat: 'Fashion', price: 475, mrp: 2999, rating: '4.6', bg: '#0284C7', icon: '🧥', varLabel: 'Size', variants: [{ label: 'S', stock: true }, { label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: false }], modes: [] }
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
    id: 'S4', name: 'Star Hair Salon & Beauty Studio', area: 'Sardar Nagar', pincode: '364001', city: 'Bhavnagar',
    type: 'Salon', distKm: 1.4, status: 'LIVE', bg: '#6D28D9', icon: '💇',
    items: [
      { id: 'P5', name: 'Hair Cut + Beard + Facial', tags: 'hair cut salon barber', cat: 'Salon', price: 249, mrp: 450, rating: '4.9', bg: '#7C3AED', icon: '💇', varLabel: 'Slot', variants: [{ label: '10:30 AM', stock: true }, { label: '12:00 PM', stock: false }, { label: '05:00 PM', stock: true }], modes: ['💺 Shop Seat (₹29 Adv)', '🏠 Home Visit (₹29 Adv)'] }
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
  },
  {
    id: 'S7', name: 'HDFC / SBI & GOVIND Banq Hub', area: 'Waghawadi Rd', pincode: '364001', city: 'Bhavnagar',
    type: 'Live Bank & Loan', distKm: 1.5, status: 'LIVE', bg: '#0F172A', icon: '🏛️',
    items: []
  }
];

const FEE_TABLE = {
  1000: 49, 2000: 59, 3000: 69, 4000: 79, 5000: 89,
  6000: 95, 7000: 100, 8000: 105, 9000: 110, 10000: 120
};
export default function GovindSmartMartPage() {
  const userCity = 'Bhavnagar';
  const [tab, setTab] = useState('SLIDE1');
  const [catFilter, setCatFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [activeShop, setActiveShop] = useState(null);
  const [bazarCart, setBazarCart] = useState([]);
  const [payMode, setPayMode] = useState('ONLINE');
  const [orderDone, setOrderDone] = useState(null);

  const [cashAmt, setCashAmt] = useState(2000);
  const [bankMode, setBankMode] = useState('WITHDRAW');
  const [loanType, setLoanType] = useState('Shop / Business Loan');
  const [bankBooked, setBankBooked] = useState(null);

  const [scanCode, setScanCode] = useState('GOV-BNK-001');
  const [scanRes, setScanRes] = useState(null);

  const cityProducts = SHOPS
    .filter((s) => s.city === userCity && s.status === 'LIVE')
    .sort((a, b) => a.distKm - b.distKm)
    .flatMap((s) => s.items.map((it) => ({ ...it, shop: s })))
    .filter((p) => (catFilter === 'ALL' || p.cat === catFilter) && (!q.trim() || `${p.name} ${p.tags} ${p.cat}`.toLowerCase().includes(q.toLowerCase())));

  function addToBazarCart(item, shop) {
    setBazarCart([...bazarCart, { ...item, shopName: shop.name }]);
  }

  function checkoutBazarCart() {
    if (bazarCart.length === 0) return;
    const subTotal = bazarCart.reduce((s, i) => s + i.price, 0);
    const govFee = subTotal < 100 ? 0.5 : 5;
    const uniqueShops = new Set(bazarCart.map((i) => i.shopName)).size;
    const delFee = subTotal >= 499 ? 0 : (uniqueShops > 1 ? 35 : 15);
    const vehicle = bazarCart.length >= 4 || subTotal >= 1500 ? '🛺 Auto Rickshaw / Eeco' : '🏍️ Bike Rider';
    const advPaid = payMode === 'COD' ? 49 : 0;
    const grandTotal = +(subTotal + govFee + delFee).toFixed(2);
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setOrderDone({ id: 'GOV-' + Date.now().toString().slice(-5), count: bazarCart.length, shops: uniqueShops, vehicle, grandTotal, advPaid, balance: +(grandTotal - advPaid).toFixed(2), pin });
    setBazarCart([]);
  }

  function bookBankCash() {
    const fee = FEE_TABLE[cashAmt] || 49;
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    setBankBooked({ id: 'BNK-' + Date.now().toString().slice(-5), amt: cashAmt, fee, mode: bankMode, otp, agent: 'Rajesh Parmar (GOV-BNK-001)' });
  }

  function verifyQrAgent() {
    const code = scanCode.trim().toUpperCase();
    if (code === 'GOV-BNK-001') {
      setScanRes({ ok: true, role: 'GOVIND BANK AGENT', name: 'Rajesh Parmar', id: 'GOV-BNK-001', otp: '9870', msg: 'Our GOVIND Bank Agent Verified • Your money is totally safe — Give OTP: 9870' });
    } else if (code === 'GOV-DEL-001') {
      setScanRes({ ok: true, role: 'GOVIND DELIVERY PARTNER', name: 'Karan Makwana', id: 'GOV-DEL-001', otp: '9870', msg: 'Our GOVIND Delivery Partner Verified • Your money is totally safe — Give OTP: 9870' });
    } else {
      setScanRes({ ok: false, id: code || 'UNKNOWN', msg: 'FAKE / NOT VERIFIED! Do NOT give money or OTP!' });
    }
  }
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: '11px 13px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <button onClick={() => setTab('SCAN')} style={{ background: '#FACC15', color: '#111', border: 'none', borderRadius: 8, padding: '4px 9px', fontWeight: 'bold', fontSize: 10.5 }}>📷 Scan Agent QR</button>
        </div>
        <b style={{ fontSize: 14.5, color: '#FACC15' }}>🛍️ चलो बाज़ार चलते हैं! • GOVIND MART</b>
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 5, marginBottom: 8 }}>
          {[['SLIDE1', '📦 Items'], ['SLIDE2', '🏪 Shops'], ['BANK', '🏛️ Banq/Loan'], ['SCAN', '📷 QR Verify']].map(([k, lbl]) => (
            <button key={k} onClick={() => { setTab(k); setActiveShop(null); }} style={{ padding: '7px 3px', borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#2563EB' : '#E2E8F0', color: tab === k ? '#fff' : '#1E293B' }}>{lbl}</button>
          ))}
        </div>

        {bazarCart.length > 0 && (
          <div style={{ background: '#FEF3C7', border: '1.5px solid #D97706', borderRadius: 10, padding: 9, marginBottom: 8, fontSize: 11 }}>
            <b>🛒 Multi-Shop Bazar Bag ({bazarCart.length} items):</b> {bazarCart.map((i) => i.name).join(', ')}
            <div style={{ marginTop: 5, display: 'flex', gap: 8, alignItems: 'center' }}>
              <label><input type="radio" checked={payMode === 'ONLINE'} onChange={() => setPayMode('ONLINE')} /> Online</label>
              <label><input type="radio" checked={payMode === 'COD'} onChange={() => setPayMode('COD')} /> COD (₹49 Adv Minus)</label>
              <button onClick={checkoutBazarCart} style={{ marginLeft: 'auto', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 10px', fontWeight: 'bold' }}>Order All →</button>
            </div>
          </div>
        )}

        {orderDone && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 10, padding: 9, marginBottom: 8, fontSize: 11 }}>
            <b style={{ color: '#15803D' }}>✅ Combined Order ({orderDone.id}) • {orderDone.shops} Shop(s)</b>
            <div>Vehicle: <b>{orderDone.vehicle}</b> • Total: <b>₹{orderDone.grandTotal}</b> (Adv: ₹{orderDone.advPaid} | Due: ₹{orderDone.balance})</div>
            <div><b>🔐 Delivery PIN:</b> {orderDone.pin} • 📦 Open-Box</div>
          </div>
        )}
        {tab === 'SLIDE1' && (
          <div>
            <input placeholder="🔍 Search Gopal ₹5, Jacket, Pana, Salon, Solar, Tiles, Petrol..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 8 }}>
              {['ALL', 'Grocery', 'Fashion', 'Hardware', 'Salon', 'Solar', 'Tiles', 'Fuel'].map((c) => (
                <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '4px 9px', borderRadius: 7, border: 'none', fontSize: 10.5, fontWeight: 'bold', background: catFilter === c ? '#0F172A' : '#E2E8F0', color: catFilter === c ? '#fff' : '#334155' }}>{c}</button>
              ))}
            </div>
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
                    <button onClick={() => addToBazarCart(p, p.shop)} style={{ width: '100%', padding: 4, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontSize: 9.5, fontWeight: 'bold' }}>+ Add Bag</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'SLIDE2' && !activeShop && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {SHOPS.map((s) => (
              <div key={s.id} onClick={() => s.id === 'S7' ? setTab('BANK') : setActiveShop(s)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #CBD5E1', cursor: 'pointer' }}>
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

        {tab === 'SLIDE2' && activeShop && (
          <div>
            <button onClick={() => setActiveShop(null)} style={{ background: '#E2E8F0', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 11, fontWeight: 'bold', marginBottom: 7 }}>← All Shops</button>
            <div style={{ background: '#fff', padding: 9, borderRadius: 10, border: '1px solid #CBD5E1', marginBottom: 8 }}>
              <b>{activeShop.name}</b> • <small>{activeShop.area}, {activeShop.city}</small>
            </div>
            {activeShop.items.map((it) => (
              <div key={it.id} style={{ background: '#fff', padding: 9, borderRadius: 9, border: '1px solid #E2E8F0', marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><b>{it.name}</b><br /><small>₹{it.price} • {it.variants.map((v) => v.stock ? v.label : v.label + '(N/A)').join(', ')}</small></div>
                <button onClick={() => addToBazarCart(it, activeShop)} style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: 7, padding: '6px 10px', fontWeight: 'bold', fontSize: 11 }}>+ Add</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'BANK' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 13.5, color: '#1E3A8A' }}>🏛️ Live Bank Doorstep Cash &amp; Loan Desk</b>
            <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
              {['WITHDRAW', 'DEPOSIT', 'LOAN'].map((m) => (
                <button key={m} onClick={() => setBankMode(m)} style={{ flex: 1, padding: 7, borderRadius: 8, border: 'none', fontWeight: 'bold', fontSize: 11, background: bankMode === m ? '#0F172A' : '#E2E8F0', color: bankMode === m ? '#fff' : '#111' }}>{m}</button>
              ))}
            </div>
            {bankMode !== 'LOAN' ? (
              <div>
                <select value={cashAmt} onChange={(e) => setCashAmt(Number(e.target.value))} style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #CBD5E1', marginBottom: 8 }}>
                  {Object.keys(FEE_TABLE).map((amt) => <option key={amt} value={amt}>₹{amt} Cash (Service Charge: ₹{FEE_TABLE[amt]})</option>)}
                </select>
                <button onClick={bookBankCash} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>Call GOVIND Bank Agent (Fee ₹{FEE_TABLE[cashAmt]}) →</button>
                {bankBooked && (
                  <div style={{ marginTop: 8, padding: 9, background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 9, fontSize: 11 }}>
                    <b>✅ Assigned:</b> {bankBooked.agent}<br />
                    <b>🔐 First Scan Agent QR, Then Give OTP:</b> <span style={{ fontSize: 14, fontWeight: 'bold', color: '#15803D' }}>{bankBooked.otp}</span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: 11.5 }}>
                <select value={loanType} onChange={(e) => setLoanType(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #CBD5E1', marginBottom: 7 }}>
                  <option>Shop / Business Loan (Udyam)</option>
                  <option>Personal Loan (Instant KYC)</option>
                  <option>Home / Gold Loan</option>
                </select>
                <div style={{ background: '#EFF6FF', padding: 8, borderRadius: 8, marginBottom: 7 }}>
                  <b>📋 Required Documents for {loanType}:</b><br />
                  1. Aadhaar Card &amp; PAN Card<br />
                  2. Last 6-Month Bank Statement<br />
                  3. Shop Udyam / Salary Slip
                </div>
                <button onClick={() => alert('✅ Loan Application Sent to Live Partner Bank!')} style={{ width: '100%', padding: 10, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Apply Online Loan →</button>
              </div>
            )}
          </div>
        )}

        {tab === 'SCAN' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 13.5, color: '#0F172A' }}>📷 Anti-Fake GOVIND Agent / Delivery QR Scanner</b>
            <p style={{ fontSize: 11, color: '#475569', margin: '4px 0 8px' }}>Test IDs: <b>GOV-BNK-001</b> (Bank Agent), <b>GOV-DEL-001</b> (Delivery), or type any fake ID:</p>
            <div style={{ display: 'flex', gap: 6, marginBottom: 9 }}>
              <input value={scanCode} onChange={(e) => setScanCode(e.target.value)} style={{ flex: 1, padding: 9, borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <button onClick={verifyQrAgent} style={{ padding: '0 14px', background: '#0F172A', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Scan / Check</button>
            </div>
            {scanRes && (
              <div style={{ padding: 12, borderRadius: 11, textAlign: 'center', background: scanRes.ok ? '#DCFCE7' : '#FEE2E2', border: scanRes.ok ? '2px solid #16A34A' : '2px solid #DC2626', color: scanRes.ok ? '#14532D' : '#991B1B' }}>
                <div style={{ fontSize: 36 }}>{scanRes.ok ? '✅' : '❌'}</div>
                <b style={{ fontSize: 13.5 }}>{scanRes.ok ? scanRes.role + ' (' + scanRes.id + ')' : 'UNVERIFIED / FAKE AGENT'}</b>
                <p style={{ fontSize: 12, fontWeight: 'bold', margin: '6px 0 0' }}>{scanRes.msg}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
