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
  MapPin, CreditCard, Truck, Phone, FileText
} from 'lucide-react';

const TAB_KEYS = ['tiles', 'civil', 'colour', 'furniture', 'profile'];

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

function CartSheet({ item, onClose, onPlaced }) {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(item.qty || 10);
  const [addr, setAddr] = useState({ name: '', phone: '', address: '', pincode: '' });
  const [terms, setTerms] = useState(false);
  const [pay, setPay] = useState('upi');
  const [legal, setLegal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem('tiles_address') || 'null');
      if (a) setAddr(a);
    } catch (e) {}
  }, []);

  const price = Number(item.sku?.price_inr ?? item.sku?.price_per_box_inr ?? 0);
  const sub = price * qty;
  const gst = Math.round(sub * 0.18);
  const transport = Math.max(250, Math.round(qty * 25));
  const total = sub + gst + transport;

  async function place() {
    if (!terms) {
      setErr('Please accept Buyer Terms, Transit & Unloading Policy.');
      return;
    }
    if (
      !addr.name ||
      String(addr.phone).replace(/D/g, '').length !== 10 ||
      !addr.address ||
      String(addr.pincode).length !== 6
    ) {
      setErr('Please enter a valid name, 10-digit mobile, full address and 6-digit pincode.');
      return;
    }

    setBusy(true);
    setErr('');
    localStorage.setItem('tiles_address', JSON.stringify(addr));

    const id = 'T' + Date.now().toString().slice(-8);

    const row = {
      factory_id: item.factory_id || item.tile_factories?.id || null,
      factory_name:
        item.tile_factories?.business_name ||
        item.tile_factories?.name ||
        'Morbi Factory',
      design_code: item.design_code || item.name || '',
      boxes: qty,
      total_inr: total,
      total_tonnes: (Number(item.sku?.kg_per_box || 0) * qty) / 1000,
      status: 'CONFIRMED',
      buyer_name: addr.name,
      buyer_phone: String(addr.phone).replace(/D/g, '').slice(-10),
      drop_address: addr.address + ', ' + addr.pincode,
      payment_mode: pay,
      order_code: id,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('tile_orders').insert(row);

    if (error) {
      setErr(error.message || 'Could not place order. Please retry.');
      setBusy(false);
      return;
    }

    setDone({ id, total, eta: '3–5 Days' });
    setBusy(false);
  }

  if (done) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 90,
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            background: '#dcfce7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
          }}
        >
          <Check size={56} color="#16a34a" strokeWidth={3} />
        </div>

        <h1 style={{ fontSize: 27, margin: 0 }}>Order Confirmed!</h1>
        <p style={{ color: '#475569', fontSize: 14 }}>
          Your order has been sent to the partner dashboard.
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: 16,
            width: '100%',
            maxWidth: 380,
            textAlign: 'left',
            marginTop: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span>Order ID</span>
            <b>#{done.id}</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span>Total</span>
            <b>₹{done.total.toLocaleString('en-IN')}</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span>Expected Delivery</span>
            <b>{done.eta}</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Seller</span>
            <b>{item.tile_factories?.business_name || 'Morbi Factory'}</b>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPlaced(done)}
          style={{
            marginTop: 20,
            width: '100%',
            maxWidth: 380,
            padding: 14,
            borderRadius: 12,
            border: 0,
            background: '#14110c',
            color: GOLD,
            fontWeight: 900,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          Track Order
        </button>

        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: 10,
            border: 0,
            background: 'none',
            color: '#64748b',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: '#f4f4f6',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          background: '#14110c',
          color: '#fff',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <button type="button" onClick={onClose} style={{ border: 0, background: 'none', color: GOLD }}>
          <X size={22} />
        </button>
        <b style={{ flex: 1 }}>Checkout</b>
        <span style={{ fontSize: 12, color: GOLD }}>Step {step} of 3</span>
      </div>

      <div style={{ display: 'flex', padding: '10px 14px', gap: 6, background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
        {['Address', 'Summary', 'Payment'].map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: 800, color: step >= i + 1 ? '#14110c' : '#94a3b8' }}>
            <div style={{ height: 4, borderRadius: 2, background: step >= i + 1 ? GOLD : '#e2e8f0', marginBottom: 5 }} />
            {s}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {step === 1 && (
          <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, marginBottom: 12 }}>
              <MapPin size={18} /> Delivery Address
            </div>

            {['name', 'phone', 'address', 'pincode'].map((k) => (
              <div key={k} style={{ marginBottom: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                  {k === 'name' ? 'Full Name' : k === 'phone' ? 'Mobile Number' : k === 'address' ? 'Full Drop Address' : 'Pincode'}
                </label>

                {k === 'address' ? (
                  <textarea
                    value={addr[k]}
                    onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                    rows={3}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1.5px solid #cbd5e1' }}
                  />
                ) : (
                  <input
                    value={addr[k]}
                    onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                    inputMode={k === 'phone' || k === 'pincode' ? 'numeric' : 'text'}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1.5px solid #cbd5e1' }}
                  />
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => setStep(2)}
              style={{ width: '100%', padding: 13, borderRadius: 11, border: 0, background: '#14110c', color: GOLD, fontWeight: 900, cursor: 'pointer' }}
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 10,
                    background: '#eee',
                    backgroundImage: `url(${item.faceUrl || ''})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <b style={{ fontSize: 14 }}>{item.name}</b>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {item.design_code} · {item.size_label || item.size_code} · {item.finish}
                  </div>
                  <div style={{ fontWeight: 900, marginTop: 6 }}>
                    ₹{price.toLocaleString('en-IN')} / box
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                <span style={{ fontWeight: 700, fontSize: 13 }}>Boxes</span>
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #cbd5e1', background: '#fff' }}>
                  <Minus size={16} />
                </button>
                <b style={{ minWidth: 30, textAlign: 'center' }}>{qty}</b>
                <button type="button" onClick={() => setQty(qty + 1)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #cbd5e1', background: '#fff' }}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
              {[['Subtotal', sub], ['GST 18%', gst], ['Transport / Weight Estimate', transport]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                  <span>{l}</span>
                  <b>₹{v.toLocaleString('en-IN')}</b>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 17 }}>
                <b>Total</b>
                <b>₹{total.toLocaleString('en-IN')}</b>
              </div>
              <div style={{ marginTop: 8, color: '#16a34a', fontWeight: 800, fontSize: 12 }}>
                You save ₹{Math.round(sub * 0.12).toLocaleString('en-IN')} vs retail
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="button" onClick={() => setStep(1)} style={{ flex: 1, padding: 13, borderRadius: 11, border: '1.5px solid #cbd5e1', background: '#fff', fontWeight: 800 }}>
                Back
              </button>
              <button type="button" onClick={() => setStep(3)} style={{ flex: 2, padding: 13, borderRadius: 11, border: 0, background: '#14110c', color: GOLD, fontWeight: 900 }}>
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div style={{ background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 10 }}>Payment Method</div>

              {[
                ['upi', 'UPI'],
                ['bank', 'Bank Transfer'],
                ['cod', 'Advance + Pay on Delivery'],
              ].map(([k, l]) => (
                <label
                  key={k}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 10,
                    borderRadius: 10,
                    border: '1.5px solid ' + (pay === k ? GOLD : '#e2e8f0'),
                    marginBottom: 8,
                  }}
                >
                  <input type="radio" checked={pay === k} onChange={() => setPay(k)} />
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{l}</span>
                </label>
              ))}
            </div>

            <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 12.5, lineHeight: 1.5 }}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ marginTop: 2 }} />
                <span>
                  I accept the{' '}
                  <button
                    type="button"
                    onClick={() => setLegal(true)}
                    style={{ border: 0, background: 'none', color: '#b45309', fontWeight: 900, textDecoration: 'underline', padding: 0, cursor: 'pointer' }}
                  >
                    Buyer Terms, Transit & Unloading Policy (PDF)
                  </button>
                </span>
              </label>
            </div>

            {err ? <div style={{ color: '#b91c1c', fontSize: 12.5, marginTop: 8 }}>{err}</div> : null}

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="button" onClick={() => setStep(2)} style={{ flex: 1, padding: 13, borderRadius: 11, border: '1.5px solid #cbd5e1', background: '#fff', fontWeight: 800 }}>
                Back
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={place}
                style={{
                  flex: 2,
                  padding: 13,
                  borderRadius: 11,
                  border: 0,
                  background: '#14110c',
                  color: GOLD,
                  fontWeight: 900,
                  opacity: busy ? 0.7 : 1,
                }}
              >
                {busy ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </div>
        )}
      </div>

      {legal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ background: '#fff', width: '100%', maxHeight: '90vh', overflowY: 'auto', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b>Buyer Terms & Transit Policy</b>
              <button type="button" onClick={() => setLegal(false)} style={{ border: 0, background: 'none' }}>
                <X size={20} />
              </button>
            </div>

            <ol style={{ fontSize: 12.5, lineHeight: 1.7, color: '#334155', paddingLeft: 18 }}>
              <li>Loading is done at Morbi weighbridge; weight and box count are recorded before dispatch.</li>
              <li>Breakage claims require a continuous unloading video from start to finish. Photos are not accepted.</li>
              <li>Digital shade variation of 5%–10% is normal and is not a manufacturing defect.</li>
              <li>E-Way Bill once generated cannot be cancelled or modified.</li>
              <li>All disputes are subject to Gujarat court jurisdiction only.</li>
            </ol>

            <button type="button" onClick={() => window.print()} style={{ width: '100%', padding: 12, borderRadius: 10, border: 0, background: GOLD, fontWeight: 900 }}>
              Print / Save PDF
            </button>
          </div>
        </div>
      )}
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
  const [activeFactory, setActiveFactory] = useState(null);
  const [jumpDesign, setJumpDesign] = useState('');
  const [jumpSize, setJumpSize] = useState('');
  const [cart, setCart] = useState([]);
  const [checkoutItem, setCheckoutItem] = useState(null);

  useEffect(() => {
    setLang(localStorage.getItem('tiles_lang') || 'en');

    try {
      setCart(JSON.parse(localStorage.getItem('tiles_cart') || '[]'));
    } catch (e) {}

    const c = detectCountry();
    setCountry(c);

    if (c !== 'IN') {
      setCity('Export');
      setEta('Export Mundra Port: $ USD');
    }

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
    const next = [...cart.filter((x) => x.id !== p.id), { ...p, qty }];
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
    { key: 'account', label: 'Account', icon: User, on: false },
  ];

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#f4f4f6', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`@keyframes blinkRed{0%,100%{opacity:1}50%{opacity:.25}} ::-webkit-scrollbar{display:none}`}</style>

      <header style={{ flexShrink: 0, background: '#14110c', color: '#fff', padding: '7px 10px 5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={() => router.push('/')} style={{ background: 'none', border: 'none', color: GOLD, fontSize: 20, cursor: 'pointer', fontWeight: 900 }}>
            ←
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 900, fontSize: 13, color: GOLD, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              MORBI TILES by Govind
            </div>
            <div style={{ fontSize: 10, opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {city} · {eta}
            </div>
          </div>

          <button type="button" aria-label="Search" onClick={() => setSearchOpen((s) => !s)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Search size={18} />
          </button>

          <button type="button" aria-label="Filter" onClick={() => setCatOpen(true)} style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <SlidersHorizontal size={18} />
          </button>

          <button type="button" aria-label="Cart" onClick={() => cart[0] && setCheckoutItem(cart[0])} style={{ position: 'relative', width: 34, height: 34, borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingCart size={18} />
            {cart.length ? (
              <span style={{ position: 'absolute', top: -4, right: -4, background: '#dc2626', color: '#fff', fontSize: 9, fontWeight: 900, minWidth: 16, height: 16, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cart.length}
              </span>
            ) : null}
          </button>

          <button type="button" onClick={() => setL(lang === 'en' ? 'gu' : lang === 'gu' ? 'hi' : 'en')} style={{ height: 34, padding: '0 8px', borderRadius: 17, border: '1px solid #3a3222', background: '#262117', color: GOLD, fontSize: 11, fontWeight: 800 }}>
            {lang === 'en' ? 'EN' : lang === 'gu' ? 'ગુજ' : 'हिं'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 10, color: '#d6c9a8', overflowX: 'auto' }}>
          <ShieldCheck size={13} color={GOLD} />
          <span style={{ whiteSpace: 'nowrap' }}>Verified Morbi Factories</span>
          <span>•</span>
          <span style={{ whiteSpace: 'nowrap' }}>GST Invoice</span>
          <span>•</span>
          <span style={{ whiteSpace: 'nowrap' }}>Door Delivery</span>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 6, paddingBottom: 2 }}>
          {['tiles', 'civil', 'colour', 'furniture', 'profile'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => openTab(k)}
              style={{
                flexShrink: 0,
                padding: '4px 10px',
                borderRadius: 14,
                border: '1px solid ' + (tab === k ? GOLD : '#3a3222'),
                background: tab === k ? GOLD : '#262117',
                color: tab === k ? '#111' : '#e5e5e5',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {labels[k]}
            </button>
          ))}
        </div>
      </header>

      {tab === 'tiles' && searchOpen && (
        <div style={{ background: '#14110c', borderBottom: `1px solid ${GOLD}`, maxHeight: '55vh', overflowY: 'auto' }}>
          <TileSearch
            onOpen={(fac, prod) => {
              if (!fac) return;
              setJumpDesign(prod ? prod.design_code || '' : '');
              setJumpSize(prod ? normSize(prod) : '');
              setActiveFactory(fac);
              setSearchOpen(false);
            }}
          />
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

      {visited.civil && (
        <div style={box('civil')}>
          <SlideGuard lang={lang}><CivilSlide {...slideProps('civil')} /></SlideGuard>
        </div>
      )}

      {visited.colour && (
        <div style={box('colour')}>
          <SlideGuard lang={lang}><ColourSlide {...slideProps('colour')} /></SlideGuard>
        </div>
      )}

      {visited.furniture && (
        <div style={box('furniture')}>
          <SlideGuard lang={lang}><FurnitureSlide {...slideProps('furniture')} /></SlideGuard>
        </div>
      )}

      {visited.profile && (
        <div style={box('profile')}>
          <SlideGuard lang={lang}><ProfileSlide lang={lang} /></SlideGuard>
        </div>
      )}

      {!activeFactory && (
        <nav style={{ flexShrink: 0, display: 'flex', background: '#14110c', borderTop: `1px solid ${GOLD}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {bottom.map((b) => {
            const Ic = b.icon;
            return (
              <button
                key={b.key}
                type="button"
                onClick={() => {
                  if (b.key === 'home') openTab('tiles');
                  else if (b.key === 'categories') setCatOpen(true);
                  else if (b.key === '3d') setHouseOpen(true);
                  else openTab('profile');
                }}
                style={{
                  flex: 1,
                  minHeight: 52,
                  padding: '5px 2px',
                  border: 'none',
                  background: b.on ? '#2a2418' : 'transparent',
                  color: b.on ? GOLD : '#d4d4d8',
                  cursor: 'pointer',
                  borderTop: b.on ? `3px solid ${GOLD}` : '3px solid transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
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
              <button type="button" onClick={() => setCatOpen(false)} style={{ border: 0, background: 'none' }}>
                <X size={20} />
              </button>
            </div>

            {Object.keys(CATS).map((dep) => (
              <div key={dep} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: '#b45309', textTransform: 'uppercase', marginBottom: 6 }}>
                  {labels[dep]}
                </div>

                {CATS[dep].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      openTab(dep);
                      setCatOpen(false);
                    }}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 2px', border: 0, borderBottom: '1px solid #f1f5f9', background: 'none', fontSize: 13, fontWeight: 600 }}
                  >
                    {c}
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {checkoutItem ? (
        <CartSheet
          item={checkoutItem}
          onClose={() => setCheckoutItem(null)}
          onPlaced={() => {
            setCheckoutItem(null);
            openTab('profile');
          }}
        />
      ) : null}

      {houseOpen ? <WholeHouse3DModal onClose={() => setHouseOpen(false)} /> : null}

      {activeFactory && (
        <Showroom3D
          factory={activeFactory}
          lang={lang}
          initialDesignCode={jumpDesign}
          initialSize={jumpSize}
          onClose={() => {
            setActiveFactory(null);
            setJumpDesign('');
            setJumpSize('');
          }}
        />
      )}
    </div>
  );
}
