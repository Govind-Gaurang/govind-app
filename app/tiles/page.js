'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MORBI, GOLD, detectCountry, haversine, etaDays } from './lib';
import CatalogSlide from './CatalogSlide';
import ShowroomsSlide from './ShowroomsSlide';
import CivilSlide from './CivilSlide';
import ColourSlide from './ColourSlide';
import FurnitureSlide from './FurnitureSlide';
import ProfileSlide from './ProfileSlide';
import TileSearch from './TileSearch';
import Showroom3D from './Showroom3D';
import WholeHouse3DModal from './WholeHouse3DModal';
import { normSize } from './itemUtils';
import { Icon, SlideGuard, TwoPager, arr } from './slideKit';
import { supabase } from '../../lib/supabase';
import {
  Home, LayoutGrid, Box, Package, User, Search, SlidersHorizontal,
  ShoppingCart, ShieldCheck, X, ChevronRight, Minus, Plus, Check,
  MapPin, CreditCard, Truck, Phone, FileText, Globe, Calculator,
  Navigation, Trash2, Lock, BadgeCheck, AlertTriangle,
} from 'lucide-react';

const TAB_LABELS = {
  en: { tiles: 'Tiles', civil: 'Civil', colour: 'Colour', furniture: 'Furniture', profile: 'My Orders' },
  gu: { tiles: 'ટાઇલ્સ', civil: 'સિવિલ', colour: 'કલર', furniture: 'ફર્નિચર', profile: 'મારા ઓર્ડર' },
  hi: { tiles: 'टाइल्स', civil: 'सिविल', colour: 'कलर', furniture: 'फर्नीचर', profile: 'मेरे ऑर्डर' },
};

const CATS = {
  tiles: ['Floor Tiles', 'Wall Tiles', 'Parking Tiles', 'Sanitaryware', 'Custom Size'],
  civil: ['Cement', 'Steel', 'Sand', 'Plumbing', 'Bricks'],
  colour: ['Interior Paint', 'Exterior Paint', 'Primer', 'Waterproofing'],
  furniture: ['Sofa', 'Bed', 'Wardrobe', 'Doors', 'Windows'],
};

function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v || fallback;
  } catch (e) {
    return fallback;
  }
}

function LegalModal({ onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 110, background: 'rgba(0,0,0,.72)', display: 'flex', alignItems: 'flex-end' }}>
      <div id="legal-print" style={{ background: '#fff', width: '100%', maxHeight: '94vh', overflowY: 'auto', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>Legal Terms, Rules & Buyer FAQ</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>GOVIND ENTERPRISE · govind.shop · Updated 02 Jan 2027</div>
          </div>
          <button type="button" onClick={onClose} style={{ border: 0, background: '#f1f5f9', width: 34, height: 34, borderRadius: 17 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ fontSize: 12.5, lineHeight: 1.7, color: '#1e293b' }}>
          <h3>1. Buyer FAQ</h3>
          <p><b>What if a factory is fake?</b> Every factory on Govind is KYC-verified. Your 20% advance is held in Govind Safe-Pay, not released to the factory until loading photos, GST invoice, E-Way Bill and weighbridge slip are uploaded.</p>
          <p><b>Why pay 20% via Govind Safe-Pay instead of direct?</b> Safe-Pay protects the buyer. If the factory fails to dispatch, the full advance is refunded. Direct factory payments are not covered by this protection.</p>
          <p><b>Why add 10% extra pieces?</b> Corner cutting, breakage and wastage during installation typically need 5–10% extra. Buying extra in the same batch avoids a later freight cost for a small quantity and prevents shade mismatch.</p>

          <h3>2. Pre-Dispatch Photo Verification</h3>
          <p>Before paying the remaining 80%, the buyer can view loading photos showing design code, batch/tone code, box count and weighbridge slip inside My Orders. Please verify these before releasing balance.</p>

          <h3>3. No Cash Refund — Verified Replacement Only</h3>
          <p>After dispatch, no cash refund is available. If a wrong design or material is delivered, the buyer must upload a continuous, unedited unloading video of sealed boxes. Once verified against the ordered design code, a free replacement is arranged. Opened, installed, cut or used material is not eligible.</p>

          <h3>4. Category Rules</h3>
          <p><b>Tiles & Sanitary:</b> Same batch and tone is guaranteed only within one order. A 5%–10% screen/print shade variation is normal. Inspect tiles before laying; laying confirms acceptance.</p>
          <p><b>Civil (Cement, Steel, Sand, Bricks):</b> Weighbridge slip weight is final. Moisture protection after unloading is the buyer's responsibility.</p>
          <p><b>Colour / Paint:</b> Only factory-sealed cans are eligible for complaint. Tinted, custom-shade or opened cans are non-returnable.</p>
          <p><b>Furniture / Plywood / Doors:</b> Custom-size orders are non-cancellable. Natural wood grain, colour and texture variation is normal.</p>
          <p><b>Other Materials:</b> Manufacturer warranty and GST invoice terms apply.</p>

          <h3>5. Payment, GST & E-Way Bill</h3>
          <p>Prices are ex-factory Morbi unless stated. GST is charged at the applicable rate. Freight and unloading are extra unless included in the order summary. An E-Way Bill once generated cannot be cancelled or modified.</p>

          <h3>6. Privacy & Data Protection</h3>
          <p>We collect only the name, mobile number, address and order data needed to fulfil your order. Data is handled in line with the Digital Personal Data Protection Act, 2023. We do not sell personal data. OTP and account access logs may be retained for fraud prevention.</p>

          <h3>7. Fraud & Tampering</h3>
          <p>Fake claims, edited videos, repeated wrongful chargebacks or tampering with invoices may lead to account suspension and recovery of losses. Govind may share evidence with law enforcement.</p>

          <h3>8. Force Majeure</h3>
          <p>Govind is not liable for delay caused by strikes, transport bans, natural calamity, government restrictions, raw material shortage or events beyond reasonable control.</p>

          <h3>9. Jurisdiction</h3>
          <p>All disputes are subject exclusively to the courts of Gujarat, India. Indian law applies.</p>

          <h3>10. Contact</h3>
          <p>GOVIND ENTERPRISE · Morbi, Gujarat · govind.shop · Owner: 8401426326</p>
        </div>

        <button type="button" onClick={() => window.print()} style={{ width: '100%', padding: 13, borderRadius: 11, border: 0, background: GOLD, color: '#111', fontWeight: 900, marginTop: 14 }}>
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}

function AccountSheet({ onClose, onLegal, onExport }) {
  const [profile, setProfile] = useState({ name: '', phone: '', city: '' });
  const [addresses, setAddresses] = useState([]);
  const [addr, setAddr] = useState({ label: 'Home', name: '', phone: '', address: '', pincode: '' });
  const [msg, setMsg] = useState('');
  const [gpsBusy, setGpsBusy] = useState(false);

  useEffect(() => {
    setProfile(readJson('tiles_profile', { name: '', phone: '', city: '' }));
    setAddresses(readJson('tiles_addresses', []));
  }, []);

  function saveProfile() {
    localStorage.setItem('tiles_profile', JSON.stringify(profile));
    setMsg('Profile saved.');
  }

  function saveAddress() {
    if (!addr.name || String(addr.phone).replace(/D/g, '').length !== 10 || !addr.address || String(addr.pincode).length !== 6) {
      setMsg('Enter name, 10-digit mobile, full address and 6-digit pincode.');
      return;
    }
    const next = [...addresses.filter((a) => a.label !== addr.label), addr];
    setAddresses(next);
    localStorage.setItem('tiles_addresses', JSON.stringify(next));
    localStorage.setItem('tiles_address', JSON.stringify(addr));
    setMsg('Address saved.');
  }

  function removeAddress(label) {
    const next = addresses.filter((a) => a.label !== label);
    setAddresses(next);
    localStorage.setItem('tiles_addresses', JSON.stringify(next));
  }

  function useGps() {
    if (!navigator.geolocation) {
      setMsg('GPS is not available on this device.');
      return;
    }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = Number(coords.latitude).toFixed(5);
        const lon = Number(coords.longitude).toFixed(5);
        let city = profile.city || '';
        try {
          const r = await fetch(`/api/geo/reverse?lat=${lat}&lon=${lon}`);
          const j = await r.json();
          city = j.city || j.town || j.village || city;
        } catch (e) {}
        setProfile((p) => ({ ...p, city, lat, lon }));
        setMsg('GPS location filled. Save profile to keep it.');
        setGpsBusy(false);
      },
      () => {
        setMsg('Location permission denied.');
        setGpsBusy(false);
      },
      { timeout: 8000 }
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 90, background: '#f4f4f6', overflowY: 'auto' }}>
      <div style={{ background: '#14110c', color: '#fff', padding: '13px 14px', display: 'flex', alignItems: 'center', gap: 10, position: 'sticky', top: 0, zIndex: 2 }}>
        <button type="button" onClick={onClose} style={{ border: 0, background: 'none', color: GOLD }}>
          <X size={22} />
        </button>
        <b style={{ flex: 1 }}>My Account</b>
        <User size={20} color={GOLD} />
      </div>

      <div style={{ padding: 14 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>Buyer Profile</div>
          {[['name', 'Full Name'], ['phone', 'Mobile Number'], ['city', 'City']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 9 }}>
              <label style={{ fontSize: 11.5, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 4 }}>{l}</label>
              <input value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 9, border: '1.5px solid #cbd5e1' }} />
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={useGps} style={{ flex: 1, padding: 10, borderRadius: 9, border: '1.5px solid #14110c', background: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Navigation size={15} /> {gpsBusy ? 'Locating...' : 'Use GPS'}
            </button>
            <button type="button" onClick={saveProfile} style={{ flex: 1, padding: 10, borderRadius: 9, border: 0, background: '#14110c', color: GOLD, fontWeight: 900 }}>Save Profile</button>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>Saved Delivery Addresses</div>
          {addresses.map((a) => (
            <div key={a.label} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 12 }}>{a.label}</b>
                <button type="button" onClick={() => removeAddress(a.label)} style={{ border: 0, background: 'none', color: '#dc2626' }}><Trash2 size={15} /></button>
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{a.name} · {a.phone}<br />{a.address}, {a.pincode}</div>
            </div>
          ))}

          {[['label', 'Label'], ['name', 'Name'], ['phone', 'Mobile'], ['address', 'Full Address'], ['pincode', 'Pincode']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 8 }}>
              <label style={{ fontSize: 11, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 3 }}>{l}</label>
              <input value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: 9, borderRadius: 8, border: '1.5px solid #cbd5e1' }} />
            </div>
          ))}
          <button type="button" onClick={saveAddress} style={{ width: '100%', padding: 11, borderRadius: 9, border: 0, background: GOLD, fontWeight: 900 }}>Add / Update Address</button>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <button type="button" onClick={onLegal} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: 13, borderRadius: 11, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 800, textAlign: 'left' }}>
            <FileText size={18} color="#b45309" /> Legal Terms, Rules & Buyer FAQ (PDF)
          </button>
          <button type="button" onClick={onExport} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: 13, borderRadius: 11, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 800, textAlign: 'left' }}>
            <Globe size={18} color="#0369a1" /> Export Inquiry & Container Calculator
          </button>
        </div>

        {msg ? <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: '#ecfdf5', color: '#166534', fontSize: 12, fontWeight: 700 }}>{msg}</div> : null}
      </div>
    </div>
  );
}

function ExportModal({ onClose }) {
  const [tons, setTons] = useState(27);
  const [mode, setMode] = useState('FOB');
  const boxes20 = Math.floor((tons * 1000) / 27);
  const boxes40 = boxes20 * 2;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'flex-end' }}>
      <div style={{ background: '#fff', width: '100%', maxHeight: '90vh', overflowY: 'auto', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <b style={{ fontSize: 17 }}>Export Inquiry</b>
            <div style={{ fontSize: 11, color: '#64748b' }}>Mundra Port · FOB / CIF</div>
          </div>
          <button type="button" onClick={onClose} style={{ border: 0, background: '#f1f5f9', width: 34, height: 34, borderRadius: 17 }}><X size={18} /></button>
        </div>

        <label style={{ fontSize: 12, fontWeight: 800 }}>Container load (tons)</label>
        <input type="number" min="1" max="54" value={tons} onChange={(e) => setTons(Math.max(1, Number(e.target.value) || 1))} style={{ width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 9, border: '1.5px solid #cbd5e1', margin: '5px 0 12px' }} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {['FOB', 'CIF'].map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} style={{ padding: 11, borderRadius: 9, border: '1.5px solid ' + (mode === m ? GOLD : '#cbd5e1'), background: mode === m ? '#fff7e6' : '#fff', fontWeight: 900 }}>{m} Mundra</button>
          ))}
        </div>

        <div style={{ background: '#f8fafc', borderRadius: 11, padding: 12, marginTop: 12, fontSize: 13, lineHeight: 1.8 }}>
          <div>20ft container: <b>~{boxes20.toLocaleString('en-IN')} boxes</b> (approx 27 ton)</div>
          <div>40ft container: <b>~{boxes40.toLocaleString('en-IN')} boxes</b></div>
          <div>Terms: <b>{mode}</b> · Mundra Port</div>
        </div>

        <div style={{ marginTop: 12, fontSize: 12.5, lineHeight: 1.8 }}>
          <b>Export checklist</b>
          <div>IEC Code · GST LUT · Commercial Invoice · Packing List · Certificate of Origin · Bill of Lading · Fumigation Certificate (if required)</div>
        </div>

        <a href={`https://wa.me/${process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || ''}?text=${encodeURIComponent(`Export Inquiry: ${tons} ton, ${mode} Mundra. Please share quotation and container plan.`)}`} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', marginTop: 14, padding: 13, borderRadius: 10, background: '#14110c', color: GOLD, fontWeight: 900, textDecoration: 'none' }}>
          Send Export Inquiry
        </a>
      </div>
    </div>
  );
}

function CartSheet({ item, platformFee, onClose, onPlaced, onLegal }) {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(item.qty || 10);
  const [buffer, setBuffer] = useState(true);
  const [addr, setAddr] = useState({ name: '', phone: '', address: '', pincode: '' });
  const [terms, setTerms] = useState(false);
  const [payMode, setPayMode] = useState('advance');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const saved = readJson('tiles_address', null);
    const profile = readJson('tiles_profile', null);
    if (saved) setAddr(saved);
    else if (profile) setAddr({ name: profile.name || '', phone: profile.phone || '', address: '', pincode: '' });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.Razorpay) return;
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    document.body.appendChild(s);
  }, []);

  const price = Number(item.sku?.price_inr ?? item.sku?.price_per_box_inr ?? 0);
  const extra = buffer ? Math.ceil(qty * 0.1) : 0;
  const totalBoxes = qty + extra;
  const sub = price * totalBoxes;
  const gst = Math.round(sub * 0.18);
  const freight = Math.max(250, Math.round(totalBoxes * 25));
  const fee = Number(platformFee) || 0;
  const total = sub + gst + freight + fee;
  const payable = payMode === 'advance' ? Math.round(total * 0.2) : total;

  async function place() {
    if (!terms) {
      setErr('Please accept the Buyer Terms, Transit & Unloading Policy.');
      return;
    }
    if (!addr.name || String(addr.phone).replace(/D/g, '').length !== 10 || !addr.address || String(addr.pincode).length !== 6) {
      setErr('Enter name, 10-digit mobile, full address and 6-digit pincode.');
      return;
    }

    setBusy(true);
    setErr('');
    localStorage.setItem('tiles_address', JSON.stringify(addr));

    try {
      const orderRes = await fetch('/api/tiles/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          factoryId: item.factory_id || item.tile_factories?.id || '',
          factoryName: item.tile_factories?.business_name || item.tile_factories?.name || 'Morbi Factory',
          buyerName: addr.name,
          buyerPhone: String(addr.phone).replace(/D/g, '').slice(-10),
          designCode: item.design_code || item.name || '',
          boxes: totalBoxes,
          totalTonnes: (Number(item.sku?.kg_per_box || 27) * totalBoxes) / 1000,
          totalInr: total,
          dropAddress: addr.address + ', ' + addr.pincode,
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.order) throw new Error(orderData.error || 'Could not save order.');

      const oid = orderData.order.id;
      setOrderId(oid);

      const payRes = await fetch('/api/tiles/safepay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', orderId: oid, amount: payable, mode: payMode, total }),
      });

      const payData = await payRes.json().catch(() => ({}));

      if (!payRes.ok || !payData.razorpayOrderId) {
        setDone({ id: oid, total, payable: 0, eta: '3–5 Days', pending: true });
        setBusy(false);
        return;
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      if (!window.Razorpay) throw new Error('Razorpay checkout could not load.');

      const rzp = new window.Razorpay({
        key,
        amount: payData.amount,
        currency: 'INR',
        name: 'GOVIND ENTERPRISE',
        description: payMode === 'advance' ? '20% Safe-Pay Advance' : 'Full Payment',
        order_id: payData.razorpayOrderId,
        prefill: { name: addr.name, contact: '+91' + String(addr.phone).replace(/D/g, '').slice(-10) },
        theme: { color: '#14110c' },
        handler: async (response) => {
          try {
            const verify = await fetch('/api/tiles/safepay', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'verify', ...response, orderId: oid, amount: payable, mode: payMode, total }),
            });
            const v = await verify.json().catch(() => ({}));
            if (!verify.ok || !v.ok) throw new Error(v.error || 'Payment verification failed.');
            setDone({ id: oid, total, payable, eta: '3–5 Days', pending: false });
          } catch (e) {
            setErr(e.message || 'Payment verification failed. Contact support.');
          }
          setBusy(false);
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setErr('Payment closed. Your order is saved but payment is pending.');
          },
        },
      });

      rzp.open();
    } catch (e) {
      setErr(e.message || 'Could not place order.');
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <Check size={56} color="#16a34a" strokeWidth={3} />
        </div>
        <h1 style={{ fontSize: 27, margin: 0 }}>Order Confirmed!</h1>
        <p style={{ color: '#475569', fontSize: 13 }}>{done.pending ? 'Order saved. Payment is pending.' : 'Payment received in Govind Safe-Pay.'}</p>

        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 16, width: '100%', maxWidth: 380, textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Order ID</span><b>#{String(done.id).slice(-8)}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Total</span><b>₹{done.total.toLocaleString('en-IN')}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>{done.pending ? 'Pending' : 'Paid now'}</span><b>₹{done.payable.toLocaleString('en-IN')}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Expected Delivery</span><b>{done.eta}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Seller</span><b>{item.tile_factories?.business_name || 'Morbi Factory'}</b></div>
        </div>

        <button type="button" onClick={() => onPlaced(done)} style={{ marginTop: 18, width: '100%', maxWidth: 380, padding: 14, borderRadius: 12, border: 0, background: '#14110c', color: GOLD, fontWeight: 900, cursor: 'pointer' }}>
          Track Order
        </button>
        <button type="button" onClick={onClose} style={{ marginTop: 10, border: 0, background: 'none', color: '#64748b', fontWeight: 700 }}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 90, background: '#f4f4f6', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: '#14110c', color: '#fff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" onClick={onClose} style={{ border: 0, background: 'none', color: GOLD }}><X size={22} /></button>
        <b style={{ flex: 1 }}>Cart & Checkout</b>
        <span style={{ fontSize: 12, color: GOLD }}>Step {step} of 3</span>
      </div>

      <div style={{ display: 'flex', padding: '10px 14px', gap: 6, background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
        {['Address', 'Summary', 'Payment'].map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: 800, color: step >= i + 1 ? '#14110c' : '#94a3b8' }}>
            <div style={{ height: 4, borderRadius: 2, background: step >= i + 1 ? GOLD : '#e2e8f0', marginBottom: 5 }} />{s}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {step === 1 && (
          <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, marginBottom: 12 }}><MapPin size={18} /> Delivery Address</div>
            {[['name', 'Full Name'], ['phone', 'Mobile Number'], ['address', 'Full Drop Address'], ['pincode', 'Pincode']].map(([k, l]) => (
              <div key={k} style={{ marginBottom: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>{l}</label>
                {k === 'address' ? (
                  <textarea rows={3} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1.5px solid #cbd5e1' }} />
                ) : (
                  <input value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} inputMode={k === 'phone' || k === 'pincode' ? 'numeric' : 'text'} style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1.5px solid #cbd5e1' }} />
                )}
              </div>
            ))}
            <button type="button" onClick={() => setStep(2)} style={{ width: '100%', padding: 13, borderRadius: 11, border: 0, background: '#14110c', color: GOLD, fontWeight: 900 }}>Continue</button>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 84, height: 84, borderRadius: 10, background: '#eee', backgroundImage: `url(${item.faceUrl || ''})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                <div>
                  <b style={{ fontSize: 14 }}>{item.name}</b>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{item.design_code} · {item.size_label || item.size_code} · {item.finish}</div>
                  <div style={{ fontWeight: 900, marginTop: 6 }}>₹{price.toLocaleString('en-IN')} / box</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                <span style={{ fontWeight: 700, fontSize: 13 }}>Boxes</span>
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #cbd5e1', background: '#fff' }}><Minus size={16} /></button>
                <b style={{ minWidth: 30, textAlign: 'center' }}>{qty}</b>
                <button type="button" onClick={() => setQty(qty + 1)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #cbd5e1', background: '#fff' }}><Plus size={16} /></button>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 13, background: '#fff7e6', padding: 10, borderRadius: 9 }}>
                <input type="checkbox" checked={buffer} onChange={(e) => setBuffer(e.target.checked)} style={{ marginTop: 2 }} />
                <span style={{ fontSize: 12.5 }}>
                  <b>+10% Extra Cutting & Breakage Buffer</b><br />
                  Adds {extra} boxes (~10–15 pcs) for corner cutting and wastage.
                </span>
              </label>
            </div>

            <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
              {[['Subtotal (' + totalBoxes + ' boxes)', sub], ['GST 18%', gst], ['Freight / Weight Estimate', freight], ['Platform Fee', fee]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}><span>{l}</span><b>₹{v.toLocaleString('en-IN')}</b></div>
              ))}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 17 }}><b>Payable</b><b>₹{total.toLocaleString('en-IN')}</b></div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="button" onClick={() => setStep(1)} style={{ flex: 1, padding: 13, borderRadius: 11, border: '1.5px solid #cbd5e1', background: '#fff', fontWeight: 800 }}>Back</button>
              <button type="button" onClick={() => setStep(3)} style={{ flex: 2, padding: 13, borderRadius: 11, border: 0, background: '#14110c', color: GOLD, fontWeight: 900 }}>Continue</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 10 }}>Govind Safe-Pay</div>
              {[['advance', '20% Advance via Razorpay', 'Balance 80% after loading photo verification'], ['full', '100% Full Payment', 'Pay full amount securely']].map(([k, l, sub]) => (
                <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: 10, borderRadius: 10, border: '1.5px solid ' + (payMode === k ? GOLD : '#e2e8f0'), marginBottom: 8 }}>
                  <input type="radio" checked={payMode === k} onChange={() => setPayMode(k)} style={{ marginTop: 2 }} />
                  <span><b style={{ fontSize: 13 }}>{l}</b><br /><small style={{ color: '#64748b' }}>{sub}</small></span>
                </label>
              ))}
              <div style={{ background: '#f0fdf4', padding: 10, borderRadius: 9, fontSize: 12, color: '#166534', lineHeight: 1.5 }}>
                Funds are held by Govind Enterprise until the factory uploads E-Way Bill, GST Invoice, Weighbridge Slip and Loading Photos. If dispatch fails, 100% refund.
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 12.5, lineHeight: 1.5 }}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ marginTop: 2 }} />
                <span>I accept the <button type="button" onClick={onLegal} style={{ border: 0, background: 'none', color: '#b45309', fontWeight: 900, textDecoration: 'underline', padding: 0 }}>Buyer Terms, Transit & Unloading Policy (PDF)</button></span>
              </label>
            </div>

            {err ? <div style={{ color: '#b91c1c', fontSize: 12.5, marginTop: 8 }}>{err}</div> : null}

            <div style={{ background: '#14110c', color: '#fff', borderRadius: 12, padding: 12, marginTop: 12, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12 }}>{payMode === 'advance' ? '20% payable now' : 'Full payable now'}</span>
              <b style={{ color: GOLD }}>₹{payable.toLocaleString('en-IN')}</b>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="button" onClick={() => setStep(2)} style={{ flex: 1, padding: 13, borderRadius: 11, border: '1.5px solid #cbd5e1', background: '#fff', fontWeight: 800 }}>Back</button>
              <button type="button" disabled={busy} onClick={place} style={{ flex: 2, padding: 13, borderRadius: 11, border: 0, background: '#14110c', color: GOLD, fontWeight: 900, opacity: busy ? 0.7 : 1 }}>{busy ? 'Please wait...' : 'Pay & Place Order'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TilesPage() {
  const router = useRouter();
  const [lang, setLang] = useState('en');
  const [country, setCountry] = useState('IN');
  const [city, setCity] = useState('Locating…');
  const [eta, setEta] = useState('');
  const [tab, setTab] = useState('tiles');
  const [visited, setVisited] = useState({ tiles: true });
  const [slides, setSlides] = useState({ tiles: 0, civil: 0, colour: 0, furniture: 0 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [houseOpen, setHouseOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [activeFactory, setActiveFactory] = useState(null);
  const [jumpDesign, setJumpDesign] = useState('');
  const [jumpSize, setJumpSize] = useState('');
  const [cart, setCart] = useState([]);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [platformFee, setPlatformFee] = useState(0);

  useEffect(() => {
    setLang(localStorage.getItem('tiles_lang') || 'en');
    setCart(readJson('tiles_cart', []));
    const c = detectCountry();
    setCountry(c);

    if (c !== 'IN') {
      setCity('Export');
      setEta('Export Mundra Port: $ USD');
    }

    supabase.from('tile_settings').select('platform_fee_inr').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data && Number(data.platform_fee_inr) > 0) setPlatformFee(Number(data.platform_fee_inr));
    });

    if (!navigator.geolocation) {
      setCity('India');
      setEta('Morbi → Your city: 1–3 Days');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const km = haversine(MORBI, { lat: coords.latitude, lon: coords.longitude });
        try {
          const r = await fetch(`/api/geo/reverse?lat=${coords.latitude}&lon=${coords.longitude}`);
          const j = await r.json();
          const name = j.city || j.town || j.village || 'Your city';
          setCity(name);
          setEta(`Morbi → ${name}: ${etaDays(km)} Day${etaDays(km) > 1 ? 's' : ''}`);
        } catch {
          setCity('Nearby');
          setEta(`Morbi → You: ${etaDays(km)} Day`);
        }
      },
      () => {
        setCity('India');
        setEta('Morbi → Your city: 1–3 Days');
      },
      { timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    try {
      const q = String(new URLSearchParams(window.location.search).get('tab') || '').toLowerCase();
      if (q === 'orders' || q === 'profile') {
        setTab('profile');
        setVisited((v) => ({ ...v, profile: true }));
      }
    } catch (e) {}
  }, []);

  const setL = (l) => {
    setLang(l);
    localStorage.setItem('tiles_lang', l);
  };

  const setSlide = (key, i) => setSlides((s) => ({ ...s, [key]: i }));

  const openTab = (key) => {
    setTab(key);
    setVisited((v) => ({ ...v, [key]: true }));
    if (key !== 'tiles') setSearchOpen(false);
  };

  function addCart(p, qty) {
    const next = [...cart.filter((x) => x.id !== p.id), { ...p, qty, faceUrl: p.faceUrl || '' }];
    setCart(next);
    localStorage.setItem('tiles_cart', JSON.stringify(next));
  }

  function buyNow(p, qty) {
    setCheckoutItem({ ...p, qty });
  }

  const labels = TAB_LABELS[lang] || TAB_LABELS.en;
  const cur = slides[tab] || 0;

  const box = (key) => ({
    flex: 1,
    minHeight: 0,
    display: tab === key ? 'flex' : 'none',
    flexDirection: 'column',
  });

  const slideProps = (key) => ({
    lang,
    slide: slides[key] || 0,
    onSlide: (i) => setSlide(key, i),
    active: tab === key,
  });

  const bottom = [
    { key: 'home', label: 'Home', icon: Home, on: tab === 'tiles' },
    { key: 'categories', label: 'Categories', icon: LayoutGrid, on: catOpen },
    { key: '3d', label: '3D House', icon: Box, on: houseOpen },
    { key: 'orders', label: 'Orders', icon: Package, on: tab === 'profile' },
    { key: 'account', label: 'Account', icon: User, on: accountOpen },
  ];

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#f4f4f6', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`@keyframes blinkRed{0%,100%{opacity:1}50%{opacity:.25}} ::-webkit-scrollbar{display:none}`}</style>

      <header style={{ flexShrink: 0, background: '#14110c', color: '#fff', padding: '7px 10px 5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={() => router.push('/')} style={{ background: 'none', border: 'none', color: GOLD, fontSize: 20, fontWeight: 900 }}>←</button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 900, fontSize: 13, color: GOLD, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>MORBI TILES by Govind</div>
            <div style={{ fontSize: 10, opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{city} · {eta}</div>
          </div>

          <button type="button" aria-label="Search" onClick={() => setSearchOpen((s) => !s)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Search size={18} /></button>
          <button type="button" aria-label="Filter" onClick={() => setCatOpen(true)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SlidersHorizontal size={18} /></button>

          <button type="button" aria-label="Cart" onClick={() => cart[0] && setCheckoutItem(cart[0])} style={{ position: 'relative', width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingCart size={18} />
            {cart.length ? <span style={{ position: 'absolute', top: -4, right: -4, background: '#dc2626', color: '#fff', fontSize: 9, fontWeight: 900, minWidth: 16, height: 16, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cart.length}</span> : null}
          </button>

          <button type="button" onClick={() => setL(lang === 'en' ? 'gu' : lang === 'gu' ? 'hi' : 'en')} style={{ height: 34, padding: '0 8px', borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, fontSize: 11, fontWeight: 800 }}>
            {lang === 'en' ? 'EN' : lang === 'gu' ? 'ગુજ' : 'हिं'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 10, color: '#d6c9a8', overflowX: 'auto' }}>
          <ShieldCheck size={13} color={GOLD} />
          <span style={{ whiteSpace: 'nowrap' }}>Verified Morbi Factories</span><span>•</span>
          <span style={{ whiteSpace: 'nowrap' }}>GST Invoice</span><span>•</span>
          <span style={{ whiteSpace: 'nowrap' }}>Door Delivery</span>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 6, paddingBottom: 2 }}>
          {['tiles', 'civil', 'colour', 'furniture', 'profile'].map((k) => (
            <button key={k} type="button" onClick={() => openTab(k)} style={{ flexShrink: 0, padding: '4px 10px', borderRadius: 14, border: '1px solid ' + (tab === k ? GOLD : '#3a3222'), background: tab === k ? GOLD : '#262117', color: tab === k ? '#111' : '#e5e5e5', fontSize: 11, fontWeight: 800 }}>{labels[k]}</button>
          ))}
        </div>
      </header>

      {tab === 'tiles' && searchOpen && (
        <div style={{ background: '#14110c', borderBottom: `1px solid ${GOLD}`, maxHeight: '55vh', overflowY: 'auto' }}>
          <TileSearch onOpen={(fac, prod) => {
            if (!fac) return;
            setJumpDesign(prod ? prod.design_code || '' : '');
            setJumpSize(prod ? normSize(prod) : '');
            setActiveFactory(fac);
            setSearchOpen(false);
          }} />
        </div>
      )}

      <div style={box('tiles')}>
        <SlideGuard lang={lang}>
          <TwoPager index={slides.tiles} onIndex={(i) => setSlide('tiles', i)} active={tab === 'tiles'}>
            <CatalogSlide lang={lang} country={country} onBuy={buyNow} onAdd={addCart} />
            <ShowroomsSlide lang={lang} country={country} />
          </TwoPager>
        </SlideGuard>
      </div>

      {visited.civil && <div style={box('civil')}><SlideGuard lang={lang}><CivilSlide {...slideProps('civil')} /></SlideGuard></div>}
      {visited.colour && <div style={box('colour')}><SlideGuard lang={lang}><ColourSlide {...slideProps('colour')} /></SlideGuard></div>}
      {visited.furniture && <div style={box('furniture')}><SlideGuard lang={lang}><FurnitureSlide {...slideProps('furniture')} /></SlideGuard></div>}
      {visited.profile && <div style={box('profile')}><SlideGuard lang={lang}><ProfileSlide lang={lang} /></SlideGuard></div>}

      {!activeFactory && (
        <nav style={{ flexShrink: 0, display: 'flex', background: '#14110c', borderTop: `1px solid ${GOLD}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {bottom.map((b) => {
            const Ic = b.icon;
            return (
              <button key={b.key} type="button"
                onClick={() => {
                  if (b.key === 'home') openTab('tiles');
                  else if (b.key === 'categories') setCatOpen(true);
                  else if (b.key === '3d') setHouseOpen(true);
                  else if (b.key === 'orders') openTab('profile');
                  else setAccountOpen(true);
                }}
                style={{ flex: 1, minHeight: 52, padding: '5px 2px', border: 'none', background: b.on ? '#2a2418' : 'transparent', color: b.on ? GOLD : '#d4d4d8', borderTop: b.on ? `3px solid ${GOLD}` : '3px solid transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <Ic size={20} />
                <span style={{ fontSize: 10, fontWeight: 800 }}>{b.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {catOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,.55)' }} onClick={() => setCatOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: '82%', maxWidth: 340, height: '100%', padding: 16, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <b>Categories</b>
              <button type="button" onClick={() => setCatOpen(false)} style={{ border: 0, background: 'none' }}><X size={20} /></button>
            </div>
            {Object.keys(CATS).map((dep) => (
              <div key={dep} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: '#b45309', textTransform: 'uppercase', marginBottom: 6 }}>{labels[dep]}</div>
                {CATS[dep].map((c) => (
                  <button key={c} type="button" onClick={() => { openTab(dep); setCatOpen(false); }} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 2px', border: 0, borderBottom: '1px solid #f1f5f9', background: 'none', fontSize: 13, fontWeight: 600 }}>
                    {c} <ChevronRight size={15} />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {accountOpen ? <AccountSheet onClose={() => setAccountOpen(false)} onLegal={() => setLegalOpen(true)} onExport={() => setExportOpen(true)} /> : null}
      {legalOpen ? <LegalModal onClose={() => setLegalOpen(false)} /> : null}
      {exportOpen ? <ExportModal onClose={() => setExportOpen(false)} /> : null}

      {checkoutItem ? (
        <CartSheet
          item={checkoutItem}
          platformFee={platformFee}
          onClose={() => setCheckoutItem(null)}
          onLegal={() => setLegalOpen(true)}
          onPlaced={() => {
            setCheckoutItem(null);
            openTab('profile');
          }}
        />
      ) : null}

      {houseOpen ? <WholeHouse3DModal onClose={() => setHouseOpen(false)} /> : null}

      {activeFactory && (
        <Showroom3D factory={activeFactory} lang={lang} initialDesignCode={jumpDesign} initialSize={jumpSize}
          onClose={() => { setActiveFactory(null); setJumpDesign(''); setJumpSize(''); }} />
      )}
    </div>
  );
}
