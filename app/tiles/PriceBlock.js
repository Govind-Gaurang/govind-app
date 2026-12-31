'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { priceInCurrency, formatMoney } from '../../lib/currency';
import { G, priceInfo, normSize, waLink, specText, skuOf } from './itemUtils';
import { getBuyer, saveBuyer, trackActivity } from './track';

const inp = { width: '100%', boxSizing: 'border-box', padding: '12px', fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff', marginBottom: 10 };
const DEFAULT_KG_PER_BOX = 27;

export function QuoteForm({ item, factory, defaultBoxes, onClose }) {
  const b = getBuyer();
  const [name, setName] = useState(b.name || '');
  const [phone, setPhone] = useState(b.phone || '');
  const [city, setCity] = useState(b.city || '');
  const [boxes, setBoxes] = useState(String(defaultBoxes || ''));
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  function submit() {
    const ph = phone.replace(/\D/g, '');
    if (!name.trim() || ph.length < 8 || !city.trim() || !(Number(boxes) > 0)) {
      setErr('Please fill name, valid phone, city and required boxes.');
      return;
    }
    setErr('');
    saveBuyer({ name: name.trim(), phone: ph, city: city.trim() });
    const row = {
      factory_id: factory && factory.id !== undefined ? String(factory.id) : null,
      factory_name: factory ? (factory.business_name || factory.name) : null,
      buyer_name: name.trim(), buyer_phone: ph, buyer_city: city.trim(),
      design_code: item ? (item.design_code || item.name) : null,
      size_key: item ? normSize(item) : null,
      finish: item ? item.finish || null : null,
      boxes: Number(boxes), estimated_total: null, status: 'new',
    };
    try { Promise.resolve(supabase.from('tile_enquiries').insert(row)).then(function () {}, function () {}); } catch (e) {}
    trackActivity(factory, item, 'enquiry', { boxes: Number(boxes) });
    const text = specText(item, factory, { boxes: Number(boxes), buyer: name.trim(), city: city.trim() });
    try { window.open(waLink(factory && factory.whatsapp, text), '_blank'); } catch (e) {}
    setDone(true);
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, background: '#1a1a1a', color: '#fff', borderRadius: '16px 16px 0 0', padding: 18, maxHeight: '90vh', overflowY: 'auto', borderTop: '2px solid ' + G }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <strong style={{ fontSize: 17, color: G }}>Get Live Factory Rate</strong>
          <button onClick={onClose} style={{ background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, padding: '8px 12px', fontSize: 14 }}>Close</button>
        </div>
        <div style={{ fontSize: 13, color: '#bbb', marginBottom: 12 }}>
          {(factory && (factory.business_name || factory.name)) || ''} - {(item && (item.design_code || item.name)) || ''} - {normSize(item)} mm
        </div>
        {done ? (
          <div style={{ padding: 14, background: '#12331a', borderRadius: 10, color: '#9fe0ae' }}>
            Enquiry saved. WhatsApp has been opened with the full specs. The factory will reply with the live rate.
          </div>
        ) : (
          <div>
            <input style={inp} placeholder="Buyer name" value={name} onChange={(e) => setName(e.target.value)} />
            <input style={inp} placeholder="Phone (with country code if export)" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input style={inp} placeholder="City / Country" value={city} onChange={(e) => setCity(e.target.value)} />
            <input style={inp} placeholder="Required boxes" inputMode="numeric" value={boxes} onChange={(e) => setBoxes(e.target.value)} />
            {err ? <div style={{ color: '#ff8a80', fontSize: 13, marginBottom: 8 }}>{err}</div> : null}
            <button onClick={submit} style={{ width: '100%', padding: 14, fontSize: 16, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 10 }}>
              Send Enquiry on WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
export function TruckOrderForm({ item, factory, boxes, totalInr, tonnes, onClose }) {
  const b = getBuyer();
  const [name, setName] = useState(b.name || '');
  const [phone, setPhone] = useState(b.phone ? String(b.phone).replace(/\D/g, '').slice(-10) : '');
  const [city, setCity] = useState(b.city || '');
  const [address, setAddress] = useState(b.address || '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const factoryName = (factory && (factory.business_name || factory.name)) || '';
  const design = (item && (item.design_code || item.name)) || '';

  async function submit() {
    if (busy) return;
    const ph = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim() || ph.length !== 10) {
      setErr('Enter your name and a valid 10-digit mobile number.');
      return;
    }
    setBusy(true);
    setErr('');
    saveBuyer({ ...getBuyer(), name: name.trim(), phone: ph, city: city.trim(), address: address.trim() });
    try {
      const res = await fetch('/api/tiles/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          factoryId: factory && factory.id !== undefined ? String(factory.id) : '',
          factoryName,
          buyerName: name.trim(),
          buyerPhone: ph,
          designCode: design,
          boxes,
          totalTonnes: tonnes,
          totalInr,
          dropAddress: [address.trim(), city.trim()].filter(Boolean).join(', ')
        })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.order) throw new Error(d.error || 'Could not save the order. Please try again.');
      trackActivity(factory, item, 'book_truck', { boxes });

      const f = d.factory || {};
      const tons = Math.max(0.01, Math.round(Number(tonnes || 0) * 100) / 100);
      const cargo = boxes + ' boxes ' + design + ' Ceramic Tiles';
      const pickupName = (f.name || factoryName || 'Morbi Factory') + ', ' + (f.address || 'Morbi, Gujarat');
      const url = '/rider?tab=truck&ton=' + tons
        + '&source=construction'
        + '&cargo=' + encodeURIComponent(cargo)
        + '&pickupName=' + encodeURIComponent(pickupName)
        + '&pickupLat=' + (f.lat !== '' && f.lat != null ? encodeURIComponent(f.lat) : '')
        + '&pickupLon=' + (f.lon !== '' && f.lon != null ? encodeURIComponent(f.lon) : '')
        + '&dropGps=1'
        + '&orderId=' + encodeURIComponent(d.order.id);
      window.location.assign(url);
    } catch (e) {
      setErr(e.message || 'Could not save the order. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, background: '#1a1a1a', color: '#fff', borderRadius: '16px 16px 0 0', padding: 18, maxHeight: '92vh', overflowY: 'auto', borderTop: '2px solid ' + G }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <strong style={{ fontSize: 17, color: G }}>Confirm Order &amp; Book Truck</strong>
          <button type="button" onClick={onClose} disabled={busy} style={{ background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, padding: '8px 12px', fontSize: 14 }}>Close</button>
        </div>
        <div style={{ background: '#151515', border: '1px solid #333', borderRadius: 10, padding: 10, fontSize: 13, marginBottom: 12, lineHeight: 1.6 }}>
          <div><b>{factoryName}</b></div>
          <div>{design} | {boxes} boxes | about {Math.round(Number(tonnes || 0) * 100) / 100} ton</div>
          <div>Order total: <b style={{ color: G }}>{formatMoney(totalInr, 'INR')}</b> (incl. 18% GST)</div>
        </div>
        <div style={{ fontSize: 12.5, color: '#bbb', marginBottom: 10, lineHeight: 1.5 }}>
          Your order is saved in My Orders and the factory sees it in Direct Orders. Next, the truck booking opens with the pickup set to the factory and the drop set to your live location.
        </div>
        <input style={inp} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <input style={inp} placeholder="10-digit mobile number" inputMode="tel" maxLength={13} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
        <input style={inp} placeholder="Delivery city" value={city} onChange={(e) => setCity(e.target.value)} />
        <input style={inp} placeholder="Delivery address / site name (optional)" value={address} onChange={(e) => setAddress(e.target.value)} />
        {err ? <div style={{ color: '#ff8a80', fontSize: 13, marginBottom: 8 }}>{err}</div> : null}
        <button type="button" onClick={submit} disabled={busy} style={{ width: '100%', padding: 14, fontSize: 16, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 10, opacity: busy ? 0.6 : 1 }}>
          {busy ? 'Saving order...' : 'Confirm Order & Book Truck'}
        </button>
      </div>
    </div>
  );
}
export default function PriceBlock({ item, factory, boxes, code, rates, onTrackOrder }) {
  const [quote, setQuote] = useState(false);
  const [truckOpen, setTruckOpen] = useState(false);
  const info = priceInfo(item);
  const per = priceInCurrency(info, code, rates);
  const nBoxes = Number(boxes) || 0;
  const box = { background: '#151515', border: '1px solid #333', borderRadius: 10, padding: 12, color: '#fff', fontSize: 14 };
  const row = { display: 'flex', justifyContent: 'space-between', padding: '3px 0' };

  if (!(per > 0)) {
    return (
      <div style={box}>
        <div style={{ fontWeight: 700, color: G, fontSize: 16 }}>Factory Price: On Request</div>
        <div style={{ color: '#aaa', fontSize: 12, margin: '4px 0 10px' }}>
          Morbi factories quote live rates by size, quantity and destination.
        </div>
        <button onClick={() => setQuote(true)} style={{ width: '100%', padding: 12, fontSize: 15, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 8, minHeight: 44 }}>
          Get Live Factory Rate
        </button>
        {quote ? <QuoteForm item={item} factory={factory} defaultBoxes={nBoxes || ''} onClose={() => setQuote(false)} /> : null}
      </div>
    );
  }

  const sub = per * (nBoxes || 1);
  const gst = code === 'INR' ? sub * 0.18 : 0;
  const total = sub + gst;
  const sku = skuOf(item) || {};
  const kgPerBox = Number(sku.kg_per_box) || Number(item && item.kg_per_box) || DEFAULT_KG_PER_BOX;
  const tonnes = Math.round(((nBoxes || 1) * kgPerBox / 1000) * 100) / 100;
  const text = specText(item, factory, { boxes: nBoxes || 1 }) + String.fromCharCode(10) + 'Quoted: ' + formatMoney(per, code) + ' per box';
  const canBookTruck = code === 'INR' && nBoxes > 0 && factory && factory.id !== undefined && factory.id !== null;
  return (
    <div style={box}>
      <div style={row}><span>Price per box</span><strong style={{ color: G }}>{formatMoney(per, code)}</strong></div>
      <div style={row}><span>Boxes</span><span>{nBoxes || 1}</span></div>
      <div style={row}><span>Subtotal</span><span>{formatMoney(sub, code)}</span></div>
      {code === 'INR' ? <div style={row}><span>GST 18%</span><span>{formatMoney(gst, code)}</span></div> : null}
      <div style={{ ...row, borderTop: '1px solid #333', marginTop: 4, paddingTop: 6, fontWeight: 700 }}><span>Total</span><span>{formatMoney(total, code)}</span></div>
      <div style={row}><span>Coverage</span><span>{Math.round(info.sqft * (nBoxes || 1) * 10) / 10} sq.ft</span></div>
      <div style={row}><span>Approx. weight</span><span>{tonnes} ton</span></div>
      {code !== 'INR' && code !== 'USD' ? <div style={{ fontSize: 11, color: '#888' }}>Converted from factory price. Final invoice currency is agreed with the factory.</div> : null}
      <a
        href={waLink(factory && factory.whatsapp, text)}
        target="_blank" rel="noreferrer"
        onClick={() => { if (onTrackOrder) onTrackOrder(); }}
        style={{ display: 'block', textAlign: 'center', marginTop: 10, padding: 12, background: '#25D366', color: '#000', fontWeight: 700, borderRadius: 8, textDecoration: 'none', minHeight: 20 }}
      >
        Order on WhatsApp
      </a>
      {canBookTruck ? (
        <button
          type="button"
          onClick={() => setTruckOpen(true)}
          style={{ display: 'block', width: '100%', textAlign: 'center', marginTop: 8, padding: 12, background: '#111', color: G, fontWeight: 800, fontSize: 14.5, borderRadius: 8, border: '1.5px solid ' + G, minHeight: 44, cursor: 'pointer' }}
        >
          Book Truck - Direct Delivery
        </button>
      ) : null}
      {truckOpen ? (
        <TruckOrderForm item={item} factory={factory} boxes={nBoxes} totalInr={Math.round(total)} tonnes={tonnes} onClose={() => setTruckOpen(false)} />
      ) : null}
    </div>
  );
}
