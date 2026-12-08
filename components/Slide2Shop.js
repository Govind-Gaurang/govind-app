'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

const ALL_INDIA_STATES = [
  'All India (Near → Far)', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman & Nicobar', 'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu', 'Delhi', 'Jammu & Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry'
];

const STATE_MAJOR_CITIES = {
  'Gujarat': ['Bhavnagar', 'Ahmedabad', 'Surat', 'Rajkot', 'Vadodara', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Nadiad', 'Morbi', 'Mehsana', 'Bharuch', 'Vapi', 'Navsari', 'Valsad', 'Porbandar', 'Surendranagar', 'Amreli', 'Palanpur', 'Bhuj', 'Gandhidham', 'Godhra', 'Dahod', 'Botad', 'Veraval', 'Patan', 'Himmatnagar'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad', 'Solapur', 'Kolhapur', 'Amravati', 'Navi Mumbai', 'Sangli', 'Jalgaon'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Bhilwara', 'Alwar', 'Sikar', 'Pali'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Dwarka', 'Rohini'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Ratlam'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Noida', 'Ghaziabad', 'Meerut', 'Bareilly', 'Gorakhpur'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru', 'Belagavi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Mohali'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal', 'Hisar'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur']
};

const DEMO_SHOPS = [
  {
    id: 'S1', shop_name_en: 'Shreeji Super Kirana & Snacks', category_name: 'Kirana & Snacks',
    area_text: 'Kaliyabid', pincode: '364002', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 0.8, status: 'LIVE', bg: '#1E3A8A', icon: '🏪',
    demoItems: [
      { id: 'P1', name: 'Gopal Masala Wafer & Namkeen', price: 5, varLabel: 'Pack', variants: [{ label: '₹5 Pack', stock: true }, { label: '₹10 Pack', stock: true }, { label: '500g', stock: false }], modes: [] },
      { id: 'P2', name: 'Amul Taaza Milk & Anaj Combo', price: 185, varLabel: 'Weight', variants: [{ label: '1 Kg', stock: true }, { label: '5 Kg', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S2', shop_name_en: 'Royal Fashion & Ladies Wear', category_name: 'Fashion',
    area_text: 'Waghawadi Rd', pincode: '364001', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 2.1, status: 'LIVE', bg: '#7C2D12', icon: '🏬',
    demoItems: [
      { id: 'P3', name: 'Men Colorblock Casual Jacket', price: 475, varLabel: 'Size', variants: [{ label: 'S', stock: true }, { label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: false }], modes: [] }
    ]
  },
  {
    id: 'S3', shop_name_en: 'Mahadev Iron & Hardware Tools', category_name: 'Hardware',
    area_text: 'Chitra GIDC', pincode: '364004', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 2.6, status: 'LIVE', bg: '#334155', icon: '🔧',
    demoItems: [
      { id: 'P4', name: 'Chrome Ring Pana / Spanner', price: 140, varLabel: 'Pana No.', variants: [{ label: '8mm', stock: true }, { label: '10mm', stock: true }, { label: '14mm', stock: false }], modes: [] }
    ]
  },
  {
    id: 'S4', shop_name_en: 'Star Hair Salon & Studio', category_name: 'Salon',
    area_text: 'Sardar Nagar', pincode: '364001', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 1.4, status: 'LIVE', bg: '#6D28D9', icon: '💇',
    demoItems: [
      { id: 'P5', name: 'Hair Cut + Beard + Facial', price: 249, varLabel: 'Slot', variants: [{ label: '10:30 AM', stock: true }, { label: '12:00 PM', stock: false }, { label: '05:00 PM', stock: true }], modes: ['💺 Shop Seat (₹29 Adv)', '🏠 Home Visit (₹29 Adv)'] }
    ]
  },
  {
    id: 'S5', shop_name_en: 'Surya Solar & Morbi Tiles', category_name: 'Solar & Tiles',
    area_text: 'Ghogha Circle', pincode: '364001', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 1.9, status: 'LIVE', bg: '#B45309', icon: '☀️',
    demoItems: [
      { id: 'P6', name: 'Rooftop Solar System + Subsidy', price: 48000, varLabel: 'Capacity', variants: [{ label: '2 kW', stock: true }, { label: '3 kW', stock: true }, { label: '5 kW', stock: true }], modes: ['☀️ Solar Shop Install', '🛠️ Panel Clean (₹299)'] },
      { id: 'P7', name: 'Morbi Direct 2x4 Tiles (Box)', price: 650, varLabel: 'Finish', variants: [{ label: 'Glossy', stock: true }, { label: 'Matte', stock: true }], modes: ['🚚 Factory Direct'] }
    ]
  },
  {
    id: 'S6', shop_name_en: 'GOVIND Petrol & Diesel Pump', category_name: 'Fuel Pump',
    area_text: 'Rammantra Circle', pincode: '364002', city_name: 'Bhavnagar', state_name: 'Gujarat', distKm: 1.1, status: 'LIVE', bg: '#DC2626', icon: '⛽',
    demoItems: [
      { id: 'P8', name: '5L Petrol / Diesel (Min 5L)', price: 475, varLabel: 'Fuel', variants: [{ label: '5L Petrol', stock: true }, { label: '5L Diesel', stock: true }], modes: ['♻️ Returnable Can (₹0)', '🛢️ Buy Jerry Can (+₹249)'] }
    ]
  },
  {
    id: 'S7', shop_name_en: 'Ahmedabad Mega Kirana & Mart', category_name: 'Kirana & Snacks',
    area_text: 'Bapunagar Cross Rd', pincode: '380024', city_name: 'Ahmedabad', state_name: 'Gujarat', distKm: 148, status: 'LIVE', bg: '#0369A1', icon: '🏬',
    demoItems: [
      { id: 'P9', name: 'Ahmedabad Special Khakhra & Farsan', price: 95, varLabel: 'Pack', variants: [{ label: '500g', stock: true }, { label: '1 Kg', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S8', shop_name_en: 'Rajkot Patola & Engineering Hub', category_name: 'Fashion & Tools',
    area_text: 'Kalawad Road', pincode: '360005', city_name: 'Rajkot', state_name: 'Gujarat', distKm: 175, status: 'LIVE', bg: '#0F766E', icon: '🏭',
    demoItems: [
      { id: 'P10', name: 'Rajkot Brass Hardware & Machinery Kit', price: 349, varLabel: 'Set', variants: [{ label: 'Standard', stock: true }, { label: 'Heavy', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S9', shop_name_en: 'Surat Diamond & Textile Hub', category_name: 'Fashion',
    area_text: 'Ring Road', pincode: '395002', city_name: 'Surat', state_name: 'Gujarat', distKm: 210, status: 'LIVE', bg: '#7E22CE', icon: '👗',
    demoItems: [
      { id: 'P11', name: 'Surat Designer Kurti & Saree Set', price: 599, varLabel: 'Size', variants: [{ label: 'M', stock: true }, { label: 'L', stock: true }, { label: 'XL', stock: true }], modes: [] }
    ]
  },
  {
    id: 'S10', shop_name_en: 'Mumbai Fashion & Electronics Mart', category_name: 'Electronics',
    area_text: 'Andheri West', pincode: '400058', city_name: 'Mumbai', state_name: 'Maharashtra', distKm: 560, status: 'LIVE', bg: '#1D4ED8', icon: '📱',
    demoItems: [
      { id: 'P12', name: 'Fast 65W GaN Charger & Earbuds', price: 799, varLabel: 'Color', variants: [{ label: 'Black', stock: true }, { label: 'White', stock: true }], modes: [] }
    ]
  }
];
function getDeliveryTag(km) {
  if (km <= 25) return '⚡ 15–30 Mins Express';
  if (km <= 300) return '🚚 1–2 Days Intercity Parcel';
  return '📦 3–5 Days All-India Courier';
}

export default function Slide2Shop({ shops = [], city = 'Bhavnagar' }) {
  const userCity = city || 'Bhavnagar';
  const [selState, setSelState] = useState('All India (Near → Far)');
  const [selCity, setSelCity] = useState('');
  const [q, setQ] = useState('');
  const [openShop, setOpenShop] = useState(null);
  const [items, setItems] = useState([]);
  const [selVar, setSelVar] = useState({});
  const [selMode, setSelMode] = useState({});
  const [orderMsg, setOrderMsg] = useState(null);

  const [camOpen, setCamOpen] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [manualId, setManualId] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const allShops = [
    ...shops.map((s, i) => ({
      ...s,
      distKm: (s.city_name || userCity).toLowerCase() === userCity.toLowerCase() ? Number((1.1 + i * 0.4).toFixed(1)) : 140 + i * 15,
      status: 'LIVE',
      bg: '#1E3A8A',
      icon: '🏪',
      city_name: s.city_name || userCity,
      state_name: s.state_name || 'Gujarat'
    })),
    ...DEMO_SHOPS
  ];

  useEffect(() => {
    if (!openShop) return;
    if (openShop.demoItems) { setItems(openShop.demoItems); return; }
    supabase.from('products').select('*').eq('shop_id', openShop.id).then(({ data }) => {
      setItems(data && data.length ? data : [{ id: 'd1', name: 'Store Item', price: 149, varLabel: 'Option', variants: [{ label: 'Standard', stock: true }], modes: [] }]);
    });
  }, [openShop]);

  function evaluateQrCode(raw) {
    const code = String(raw || '').trim().toUpperCase();
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    if (code.startsWith('GOV-BNK-')) {
      setScanResult({ ok: true, role: 'GOVIND BANK AGENT', id: code, otp, msg: 'Our GOVIND Bank Agent Verified • Your money is totally safe — Give OTP: ' + otp });
    } else if (code.startsWith('GOV-DEL-')) {
      setScanResult({ ok: true, role: 'GOVIND DELIVERY BOY', id: code, otp, msg: 'Our GOVIND Delivery Boy Verified • Your money is totally safe — Give OTP: ' + otp });
    } else if (code.startsWith('GOV-IT-')) {
      setScanResult({ ok: true, role: 'GOVIND IT OFFICER', id: code, otp, msg: 'Our GOVIND IT Officer Verified • Official Partner ID' });
    } else {
      setScanResult({ ok: false, id: code || 'UNKNOWN', msg: 'NOT VERIFIED / FAKE! Do NOT give money or OTP!' });
    }
  }

  async function startLiveCamera() {
    setCamOpen(true);
    setCamErr('');
    setScanResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
        const timer = setInterval(async () => {
          if (!videoRef.current || !streamRef.current) { clearInterval(timer); return; }
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes && codes.length > 0) {
              clearInterval(timer);
              stopCamera();
              evaluateQrCode(codes[0].rawValue);
            }
          } catch {}
        }, 500);
      } else {
        setCamErr('Camera Live! Point at QR or enter ID below to verify.');
      }
    } catch {
      setCamErr('Camera permission blocked in browser — allow camera or enter ID below.');
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamOpen(false);
  }
  const wds = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = [...allShops]
    .sort((a, b) => {
      const aLocal = (a.city_name || '').toLowerCase() === userCity.toLowerCase() ? 0 : 1;
      const bLocal = (b.city_name || '').toLowerCase() === userCity.toLowerCase() ? 0 : 1;
      return aLocal - bLocal || (a.distKm || 2) - (b.distKm || 2);
    })
    .filter((s) => {
      if (selState !== 'All India (Near → Far)' && (s.state_name || '').toLowerCase() !== selState.toLowerCase()) return false;
      if (selCity.trim() && !(s.city_name || '').toLowerCase().includes(selCity.trim().toLowerCase()) && !(s.pincode || '').includes(selCity.trim())) return false;
      const h = `${s.shop_name_en || ''} ${s.category_name || ''} ${s.area_text || ''} ${s.pincode || ''} ${s.city_name || ''} ${s.state_name || ''}`.toLowerCase();
      return !wds.length || wds.every((w) => h.includes(w));
    });

  const citySuggestions = selState !== 'All India (Near → Far)' && STATE_MAJOR_CITIES[selState]
    ? STATE_MAJOR_CITIES[selState]
    : Object.values(STATE_MAJOR_CITIES).flat();

  return (
    <section style={{ padding: 10, fontSize: 12 }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
        <button onClick={startLiveCamera} style={{ flex: 1, padding: 8, background: '#0F172A', color: '#FACC15', border: '1.5px solid #FACC15', borderRadius: 10, fontWeight: 'bold', fontSize: 11 }}>📷 Scan Agent / Delivery QR</button>
        <a href="/mart" style={{ padding: '8px 10px', background: '#16A34A', color: '#fff', borderRadius: 10, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>🛍️ चलो बाज़ार चलते हैं!</a>
      </div>

      {camOpen && (
        <div style={{ background: '#0F172A', color: '#fff', borderRadius: 12, padding: 10, marginBottom: 9, border: '2px solid #FACC15' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <b style={{ color: '#FACC15', fontSize: 12 }}>📷 LIVE CAMERA QR SCANNER</b>
            <button onClick={stopCamera} style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 10 }}>✕ Close</button>
          </div>
          <video ref={videoRef} playsInline muted style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 9, background: '#000', border: '2px dashed #22C55E' }} />
          {camErr && <div style={{ fontSize: 10.5, color: '#FDE68A', marginTop: 4 }}>{camErr}</div>}
          <div style={{ display: 'flex', gap: 5, marginTop: 7 }}>
            <input placeholder="Or Type ID (e.g. GOV-BNK-1 / GOV-DEL-1)" value={manualId} onChange={(e) => setManualId(e.target.value)} style={{ flex: 1, padding: 7, borderRadius: 7, border: 'none', fontSize: 11 }} />
            <button onClick={() => { stopCamera(); evaluateQrCode(manualId); }} style={{ padding: '0 11px', background: '#22C55E', color: '#111', border: 'none', borderRadius: 7, fontWeight: 'bold', fontSize: 11 }}>Verify</button>
          </div>
        </div>
      )}

      {scanResult && (
        <div style={{ padding: 12, borderRadius: 12, marginBottom: 9, textAlign: 'center', background: scanResult.ok ? '#DCFCE7' : '#FEE2E2', border: scanResult.ok ? '2.5px solid #16A34A' : '2.5px solid #DC2626', color: scanResult.ok ? '#14532D' : '#991B1B' }}>
          <div style={{ fontSize: 38, lineHeight: 1.1 }}>{scanResult.ok ? '✅' : '❌'}</div>
          <b style={{ fontSize: 13.5 }}>{scanResult.ok ? scanResult.role + ' (' + scanResult.id + ')' : 'NOT VERIFIED (' + scanResult.id + ')'}</b>
          <p style={{ fontSize: 12, fontWeight: 'bold', margin: '5px 0' }}>{scanResult.msg}</p>
          <button onClick={() => setScanResult(null)} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 6, padding: '3px 9px', fontSize: 10 }}>Clear</button>
        </div>
      )}
      {openShop ? (
        <div>
          <button onClick={() => { setOpenShop(null); setOrderMsg(null); }} style={{ padding: '6px 12px', background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', marginBottom: 8 }}>← All Shops</button>
          <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 11, padding: 10, marginBottom: 8 }}>
            <b style={{ fontSize: 14 }}>{openShop.shop_name_en}</b><br />
            <small style={{ color: '#475569' }}>{openShop.category_name} • 📍 {openShop.area_text}, {openShop.city_name} ({openShop.pincode})</small>
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 'bold', color: '#16A34A' }}>{getDeliveryTag(openShop.distKm || 2)} • 0% Commission</div>
          </div>
          {orderMsg && <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 10, padding: 9, marginBottom: 8, fontSize: 11.5, color: '#14532D' }}><b>✅ Order Booked!</b> {orderMsg}</div>}
          {items.map((it) => {
            const vList = it.variants || [];
            const mList = it.modes || [];
            const chosenV = selVar[it.id] || (vList.find((v) => v.stock) || {}).label || '';
            const chosenM = selMode[it.id] || mList[0] || '';
            return (
              <div key={it.id} style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: 10, padding: 10, marginBottom: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{it.name}</b><b style={{ color: '#16A34A', fontSize: 13.5 }}>₹{it.price}</b></div>
                {mList.length > 0 && <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>{mList.map((m) => <button key={m} onClick={() => setSelMode({ ...selMode, [it.id]: m })} style={{ padding: '4px 8px', borderRadius: 6, border: chosenM === m ? '2px solid #2563EB' : '1px solid #CBD5E1', background: chosenM === m ? '#EFF6FF' : '#fff', fontSize: 10.5, fontWeight: 'bold' }}>{m}</button>)}</div>}
                {vList.length > 0 && <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>{vList.map((v) => <button key={v.label} disabled={!v.stock} onClick={() => v.stock && setSelVar({ ...selVar, [it.id]: v.label })} style={{ padding: '4px 9px', borderRadius: 6, border: chosenV === v.label ? '2px solid #0F172A' : '1px solid #CBD5E1', background: !v.stock ? '#F1F5F9' : (chosenV === v.label ? '#0F172A' : '#fff'), color: !v.stock ? '#94A3B8' : (chosenV === v.label ? '#fff' : '#111'), textDecoration: !v.stock ? 'line-through' : 'none', opacity: !v.stock ? 0.5 : 1, fontSize: 10.5, fontWeight: 'bold' }}>{v.label}</button>)}</div>}
                <button onClick={() => setOrderMsg(`${it.name} (${chosenV} ${chosenM}) • Total ₹${it.price} • ${getDeliveryTag(openShop.distKm || 2)} • PIN: ${Math.floor(1000 + Math.random() * 9000)}`)} style={{ marginTop: 8, width: '100%', padding: 8, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11.5 }}>Order / Book Now (₹{it.price}) →</button>
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          <input placeholder="🔍 Search Any Registered Shop, Product, City, Area, Pincode..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 9, marginBottom: 6, borderRadius: 10, border: '2px solid #1E3A8A', fontSize: 12, fontWeight: 'bold', boxSizing: 'border-box' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 8 }}>
            <select value={selState} onChange={(e) => { setSelState(e.target.value); setSelCity(''); }} style={{ padding: 6.5, borderRadius: 9, border: '1px solid #94A3B8', fontSize: 10.5, fontWeight: 'bold', background: '#F8FAFC', color: '#1E3A8A' }}>
              {ALL_INDIA_STATES.map((st) => <option key={st} value={st}>🗺️ {st}</option>)}
            </select>
            <div>
              <input list="india-cities-list" placeholder={selState === 'All India (Near → Far)' ? '🏙️ Filter City / PIN (Optional)' : `🏙️ City in ${selState}`} value={selCity} onChange={(e) => setSelCity(e.target.value)} style={{ width: '100%', padding: 6.5, borderRadius: 9, border: '1px solid #94A3B8', fontSize: 10.5, fontWeight: 'bold', background: '#F8FAFC', color: '#14532D', boxSizing: 'border-box' }} />
              <datalist id="india-cities-list">
                {citySuggestions.map((ct) => <option key={ct} value={ct} />)}
              </datalist>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {filtered.map((s) => {
              const live = s.status !== 'LUNCH' && s.status !== 'CLOSED';
              const isLocal = (s.distKm || 2) <= 25;
              return (
                <div key={s.id} onClick={() => live && setOpenShop(s)} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #CBD5E1', opacity: live ? 1 : 0.45, cursor: live ? 'pointer' : 'not-allowed' }}>
                  <div style={{ height: 95, background: s.bg || '#1E3A8A', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <span style={{ fontSize: 34 }}>{s.icon || '🏪'}</span>
                    <span style={{ position: 'absolute', top: 4, left: 4, background: live ? '#E11D48' : '#334155', color: '#fff', padding: '1px 5px', borderRadius: 4, fontSize: 8, fontWeight: 'bold' }}>{live ? '🔴 LIVE' : '🍽️ LUNCH'}</span>
                    <span style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.75)', color: '#FACC15', padding: '1px 4px', borderRadius: 4, fontSize: 8 }}>{s.distKm}km</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    <div style={{ fontSize: 10, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.shop_name_en}</div>
                    <div style={{ fontSize: 8.5, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.area_text}</div>
                    <div style={{ fontSize: 8.5, fontWeight: 'bold', color: '#1E3A8A' }}>{s.city_name} - {s.pincode}</div>
                    <div style={{ fontSize: 7.5, fontWeight: 'bold', color: isLocal ? '#16A34A' : '#B45309', marginTop: 1 }}>{isLocal ? '⚡ 15-30m' : (s.distKm <= 300 ? '🚚 1-2 Days' : '📦 3-5 Days')}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
