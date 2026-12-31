'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { getBuyer, saveBuyer } from './track';
import { useHousePlan } from './housePlanStore';
import { card, darkCard, btnDark, btnGold, inp, lbl, h2, G, arr, phone10, Icon, K } from './slideKit';

const L = {
  en: {
    title: 'My Profile', sub: 'Saved on this phone and used for all enquiries',
    name: 'Full name', phone: 'Mobile number (10 digits)', city: 'City', pin: 'PIN code', addr: 'Full delivery address',
    gps: 'Use my GPS location', gpsWait: 'Getting location...', gpsOk: 'Location saved.', gpsNo: 'Location is not available on this device.', gpsDenied: 'Location permission was denied.',
    save: 'Save profile', saved: 'Profile saved.', bad: 'Enter your name and a valid 10-digit mobile number.',
    plan: 'My 3D House plan', rooms: 'Rooms', area: 'Area (sq ft)', boxes: 'Tile boxes', tons: 'Load (ton)', short: 'Shortlisted tiles', noPlan: 'No house plan saved yet.',
    enq: 'My enquiries', noEnq: 'No enquiries found for this mobile number.', needPhone: 'Save your mobile number to see enquiries.',
    boxesWord: 'boxes', status: 'Status',
    ordTitle: 'My Orders & Live Delivery', ordSub: 'Track every factory order step by step',
    noOrd: 'No orders yet. Choose a tile, tap Book Truck - Direct Delivery and your order will appear here.', needPhoneOrd: 'Save your mobile number above to see your orders.',
    s1: 'Order Confirmed', s2: 'Packed at Factory', s3: 'Truck On The Way', s4: 'Delivered',
    eta: 'Estimated delivery', callDriver: '📞 Call Truck Driver', callShop: '🏭 Call Ceramic Showroom',
    findTruck: 'Finding a truck near the factory. The Call Truck Driver button appears as soon as a driver accepts.',
    noRide: 'The truck is not booked yet for this order.', bookTruck: 'Book Truck for this order',
    driverLbl: 'Driver', vehLbl: 'Vehicle', refresh: 'Refresh', cancelled: 'Cancelled', delivered: 'Delivered', dropTo: 'Deliver to', orderedOn: 'Ordered', kmWord: 'km', ordLoading: 'Loading orders...', ordErr: 'Could not load orders. Pull to refresh.',
  },
  gu: {
    title: 'મારી પ્રોફાઇલ', sub: 'આ ફોનમાં સચવાય છે અને બધી પૂછપરછમાં વપરાય છે',
    name: 'પૂરું નામ', phone: 'મોબાઇલ નંબર (10 અંક)', city: 'શહેર', pin: 'પિન કોડ', addr: 'ડિલિવરીનું પૂરું સરનામું',
    gps: 'મારું GPS લોકેશન વાપરો', gpsWait: 'લોકેશન મેળવાય છે...', gpsOk: 'લોકેશન સચવાયું.', gpsNo: 'આ ઉપકરણમાં લોકેશન ઉપલબ્ધ નથી.', gpsDenied: 'લોકેશનની પરવાનગી નકારાઈ.',
    save: 'પ્રોફાઇલ સાચવો', saved: 'પ્રોફાઇલ સચવાઈ.', bad: 'તમારું નામ અને સાચો 10 અંકનો મોબાઇલ નંબર ભરો.',
    plan: 'મારા 3D ઘરનો પ્લાન', rooms: 'રૂમ', area: 'એરિયા (ચો.ફૂટ)', boxes: 'ટાઇલ બોક્સ', tons: 'વજન (ટન)', short: 'શોર્ટલિસ્ટ ટાઇલ', noPlan: 'હજી કોઈ ઘરનો પ્લાન સચવાયો નથી.',
    enq: 'મારી પૂછપરછ', noEnq: 'આ મોબાઇલ નંબર માટે કોઈ પૂછપરછ મળી નથી.', needPhone: 'પૂછપરછ જોવા માટે મોબાઇલ નંબર સાચવો.',
    boxesWord: 'બોક્સ', status: 'સ્થિતિ',
    ordTitle: 'મારા ઓર્ડર અને લાઇવ ડિલિવરી', ordSub: 'ફેક્ટરીના દરેક ઓર્ડરને પગલે પગલે ટ્રેક કરો',
    noOrd: 'હજી કોઈ ઓર્ડર નથી. ટાઇલ પસંદ કરો, Book Truck - Direct Delivery દબાવો અને ઓર્ડર અહીં દેખાશે.', needPhoneOrd: 'ઓર્ડર જોવા ઉપર તમારો મોબાઇલ નંબર સાચવો.',
    s1: 'ઓર્ડર કન્ફર્મ', s2: 'ફેક્ટરીમાં પેક', s3: 'ટ્રક રસ્તામાં', s4: 'ડિલિવર થયું',
    eta: 'અંદાજિત ડિલિવરી', callDriver: '📞 ટ્રક ડ્રાઇવરને કૉલ કરો', callShop: '🏭 સિરામિક શોરૂમને કૉલ કરો',
    findTruck: 'ફેક્ટરી પાસે ટ્રક શોધાઈ રહી છે. ડ્રાઇવર સ્વીકારે કે તરત ડ્રાઇવરને કૉલનું બટન દેખાશે.',
    noRide: 'આ ઓર્ડર માટે હજી ટ્રક બુક થઈ નથી.', bookTruck: 'આ ઓર્ડર માટે ટ્રક બુક કરો',
    driverLbl: 'ડ્રાઇવર', vehLbl: 'વાહન', refresh: 'રિફ્રેશ', cancelled: 'રદ થયો', delivered: 'ડિલિવર થયું', dropTo: 'ડિલિવરી સ્થળ', orderedOn: 'ઓર્ડર તારીખ', kmWord: 'કિમી', ordLoading: 'ઓર્ડર લોડ થાય છે...', ordErr: 'ઓર્ડર લોડ થયા નથી. ફરી પ્રયત્ન કરો.',
  },
  hi: {
    title: 'मेरी प्रोफ़ाइल', sub: 'इस फ़ोन में सेव रहती है और सभी पूछताछ में काम आती है',
    name: 'पूरा नाम', phone: 'मोबाइल नंबर (10 अंक)', city: 'शहर', pin: 'पिन कोड', addr: 'डिलीवरी का पूरा पता',
    gps: 'मेरी GPS लोकेशन लें', gpsWait: 'लोकेशन ली जा रही है...', gpsOk: 'लोकेशन सेव हुई।', gpsNo: 'इस डिवाइस पर लोकेशन उपलब्ध नहीं है।', gpsDenied: 'लोकेशन की अनुमति नहीं मिली।',
    save: 'प्रोफ़ाइल सेव करें', saved: 'प्रोफ़ाइल सेव हो गई।', bad: 'अपना नाम और सही 10 अंकों का मोबाइल नंबर भरें।',
    plan: 'मेरे 3D घर का प्लान', rooms: 'कमरे', area: 'एरिया (वर्ग फुट)', boxes: 'टाइल बॉक्स', tons: 'वज़न (टन)', short: 'शॉर्टलिस्ट टाइल', noPlan: 'अभी कोई घर का प्लान सेव नहीं है।',
    enq: 'मेरी पूछताछ', noEnq: 'इस मोबाइल नंबर के लिए कोई पूछताछ नहीं मिली।', needPhone: 'पूछताछ देखने के लिए मोबाइल नंबर सेव करें।',
    boxesWord: 'बॉक्स', status: 'स्थिति',
    ordTitle: 'मेरे ऑर्डर और लाइव डिलीवरी', ordSub: 'फैक्ट्री के हर ऑर्डर को स्टेप-बाय-स्टेप ट्रैक करें',
    noOrd: 'अभी कोई ऑर्डर नहीं है। टाइल चुनें, Book Truck - Direct Delivery दबाएं और ऑर्डर यहां दिखेगा।', needPhoneOrd: 'ऑर्डर देखने के लिए ऊपर अपना मोबाइल नंबर सेव करें।',
    s1: 'ऑर्डर कन्फर्म', s2: 'फैक्ट्री में पैक', s3: 'ट्रक रास्ते में', s4: 'डिलीवर हुआ',
    eta: 'अनुमानित डिलीवरी', callDriver: '📞 ट्रक ड्राइवर को कॉल करें', callShop: '🏭 सिरेमिक शोरूम को कॉल करें',
    findTruck: 'फैक्ट्री के पास ट्रक ढूंढा जा रहा है। ड्राइवर के स्वीकार करते ही ड्राइवर को कॉल का बटन दिखेगा।',
    noRide: 'इस ऑर्डर के लिए अभी ट्रक बुक नहीं हुआ है।', bookTruck: 'इस ऑर्डर के लिए ट्रक बुक करें',
    driverLbl: 'ड्राइवर', vehLbl: 'वाहन', refresh: 'रिफ्रेश', cancelled: 'रद्द', delivered: 'डिलीवर हुआ', dropTo: 'डिलीवरी स्थान', orderedOn: 'ऑर्डर तारीख', kmWord: 'किमी', ordLoading: 'ऑर्डर लोड हो रहे हैं...', ordErr: 'ऑर्डर लोड नहीं हुए। फिर कोशिश करें।',
  },
};
const tenDigits = (v) => String(v || '').replace(/\D/g, '').slice(-10);

function distKm(a, b) {
  const la1 = parseFloat(a && a.lat), lo1 = parseFloat(a && a.lon), la2 = parseFloat(b && b.lat), lo2 = parseFloat(b && b.lon);
  if (![la1, lo1, la2, lo2].every((x) => isFinite(x))) return 0;
  const R = 6371, rad = Math.PI / 180;
  const dLa = (la2 - la1) * rad, dLo = (lo2 - lo1) * rad;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * rad) * Math.cos(la2 * rad) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function stageOf(o) {
  const os = String(o.status || '').toUpperCase();
  const rs = o.ride ? String(o.ride.status || '').toLowerCase() : '';
  if (os === 'DELIVERED' || rs === 'completed') return 4;
  if (os === 'DISPATCHED' || os === 'ON_THE_WAY' || rs === 'started') return 3;
  if (os === 'PACKED' || rs === 'accepted' || rs === 'arrived') return 2;
  return 1;
}

function etaText(o, buyer) {
  let km = o.ride && o.ride.km ? Number(o.ride.km) : 0;
  if (!km) km = Math.round(distKm(o.factory, buyer) * 1.25);
  if (!km) return '2–4 Days';
  if (km <= 60) return 'Same day – 1 Day';
  if (km <= 200) return '1–2 Days';
  if (km <= 600) return '2–3 Days';
  return '3–5 Days';
}

function truckUrl(o) {
  const f = o.factory || {};
  const tons = Math.max(0.01, Math.round(Number(o.total_tonnes || 0) * 100) / 100);
  const cargo = o.boxes + ' boxes ' + (o.design_code || '') + ' Ceramic Tiles';
  const pickupName = (f.name || o.factory_name || 'Morbi Factory') + ', ' + (f.address || 'Morbi, Gujarat');
  return '/rider?tab=truck&ton=' + tons
    + '&source=construction'
    + '&cargo=' + encodeURIComponent(cargo)
    + '&pickupName=' + encodeURIComponent(pickupName)
    + '&pickupLat=' + (f.lat !== '' && f.lat != null ? encodeURIComponent(f.lat) : '')
    + '&pickupLon=' + (f.lon !== '' && f.lon != null ? encodeURIComponent(f.lon) : '')
    + '&dropGps=1&orderId=' + encodeURIComponent(o.id);
}

function Steps({ stage, labels }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', margin: '14px 0 8px' }}>
      {labels.map((lb, i) => {
        const n = i + 1;
        const done = n < stage || stage === 4;
        const cur = n === stage && stage < 4;
        const bg = done ? '#16A34A' : cur ? '#F59E0B' : '#E2E8F0';
        return (
          <div key={lb} style={{ flex: 1, position: 'relative', textAlign: 'center', minWidth: 0 }}>
            {i < labels.length - 1 ? <div style={{ position: 'absolute', top: 12, left: '50%', right: '-50%', height: 3, background: n < stage ? '#16A34A' : '#E2E8F0' }} /> : null}
            <div style={{ position: 'relative', zIndex: 1, width: 27, height: 27, borderRadius: '50%', margin: '0 auto', background: bg, color: done || cur ? '#fff' : '#64748B', fontWeight: 900, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: cur ? '0 0 0 4px rgba(245,158,11,.25)' : 'none' }}>
              {done ? '✓' : n}
            </div>
            <div style={{ fontSize: 10.5, lineHeight: 1.25, marginTop: 5, fontWeight: done || cur ? 800 : 600, color: done || cur ? '#0F172A' : '#94A3B8', padding: '0 2px' }}>{lb}</div>
          </div>
        );
      })}
    </div>
  );
}
export default function ProfileSlide({ lang }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { ready, totals, shortlist } = useHousePlan();
  const [f, setF] = useState({ name: '', phone: '', city: '', pincode: '', address: '', lat: '', lon: '' });
  const [msg, setMsg] = useState('');
  const [msgBad, setMsgBad] = useState(false);
  const [gpsMsg, setGpsMsg] = useState('');
  const [savedPhone, setSavedPhone] = useState('');
  const [enq, setEnq] = useState([]);
  const [enqLoading, setEnqLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordLoading, setOrdLoading] = useState(false);
  const [ordErr, setOrdErr] = useState(false);
  const liveRef = useRef(false);

  const loadOrders = useCallback(async (silent) => {
    if (!savedPhone) { setOrders([]); return; }
    if (!silent) setOrdLoading(true);
    try {
      const r = await fetch('/api/tiles/orders?phone=' + encodeURIComponent(savedPhone), { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error('bad');
      const list = Array.isArray(j.orders) ? j.orders : [];
      setOrders(list);
      setOrdErr(false);
      liveRef.current = list.some((o) => {
        const s = String(o.status || '').toUpperCase();
        return s !== 'DELIVERED' && s !== 'CANCELLED' && stageOf(o) < 4;
      });
    } catch (e) {
      setOrdErr(true);
    }
    setOrdLoading(false);
  }, [savedPhone]);

  useEffect(() => {
    loadOrders(false);
    const iv = setInterval(() => {
      if (liveRef.current && typeof document !== 'undefined' && document.visibilityState === 'visible') loadOrders(true);
    }, 20000);
    return () => clearInterval(iv);
  }, [loadOrders]);

  useEffect(() => {
    const b = getBuyer() || {};
    setF({ name: b.name || '', phone: b.phone || '', city: b.city || '', pincode: b.pincode || '', address: b.address || '', lat: b.lat || '', lon: b.lon || '' });
    setSavedPhone(phone10(b.phone));
  }, []);

  useEffect(() => {
    if (!savedPhone) { setEnq([]); return undefined; }
    let dead = false;
    (async () => {
      setEnqLoading(true);
      try {
        const r = await supabase.from('tile_enquiries')
          .select('id,factory_name,design_code,size_key,boxes,estimated_total,status')
          .in('buyer_phone', [savedPhone, '91' + savedPhone, '+91' + savedPhone])
          .order('id', { ascending: false })
          .limit(20);
        if (!dead) setEnq(!r.error && Array.isArray(r.data) ? r.data : []);
      } catch (e) {
        if (!dead) setEnq([]);
      }
      if (!dead) setEnqLoading(false);
    })();
    return () => { dead = true; };
  }, [savedPhone]);

  const set = (key, v) => setF((p) => ({ ...p, [key]: v }));

  function save() {
    const ph = phone10(f.phone);
    if (!f.name.trim() || !ph) {
      setMsg(t.bad);
      setMsgBad(true);
      return;
    }
    saveBuyer({ ...(getBuyer() || {}), name: f.name.trim(), phone: ph, city: f.city.trim(), pincode: f.pincode.trim(), address: f.address.trim(), lat: f.lat, lon: f.lon });
    setSavedPhone(ph);
    setF((p) => ({ ...p, phone: ph }));
    setMsg(t.saved);
    setMsgBad(false);
  }

  function useGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsMsg(t.gpsNo);
      return;
    }
    setGpsMsg(t.gpsWait);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = Number(coords.latitude).toFixed(5);
        const lon = Number(coords.longitude).toFixed(5);
        setF((p) => ({ ...p, lat, lon }));
        try {
          const r = await fetch('/api/geo/reverse?lat=' + lat + '&lon=' + lon);
          const j = await r.json();
          const c = j.city || j.town || j.village || '';
          if (c) setF((p) => ({ ...p, city: p.city || c }));
        } catch (e) {}
        setGpsMsg(t.gpsOk);
      },
      () => setGpsMsg(t.gpsDenied),
      { timeout: 8000 }
    );
  }

  const stat = (label, val) => (
    <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
      <div style={{ fontSize: 17, fontWeight: 900 }}>{val}</div>
      <div style={{ fontSize: 12, color: '#555' }}>{label}</div>
    </div>
  );
  const hasPlan = ready && totals && totals.entries > 0;
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12 }}>
      <div style={darkCard}>
        <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
      </div>

      <div style={card}>
        <label style={lbl}>{t.name}</label>
        <input value={f.name} onChange={(e) => set('name', e.target.value)} style={inp} autoComplete="name" />
        <label style={{ ...lbl, marginTop: 10 }}>{t.phone}</label>
        <input value={f.phone} onChange={(e) => set('phone', e.target.value)} style={inp} inputMode="tel" maxLength={13} autoComplete="tel" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
          <div><label style={lbl}>{t.city}</label><input value={f.city} onChange={(e) => set('city', e.target.value)} style={inp} /></div>
          <div><label style={lbl}>{t.pin}</label><input value={f.pincode} onChange={(e) => set('pincode', e.target.value)} style={inp} inputMode="numeric" maxLength={6} /></div>
        </div>
        <label style={{ ...lbl, marginTop: 10 }}>{t.addr}</label>
        <textarea value={f.address} onChange={(e) => set('address', e.target.value)} rows={3} style={{ ...inp, resize: 'vertical' }} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
          <button type="button" onClick={useGps} style={btnDark}><Icon name="pin" size={18} />{t.gps}</button>
          {gpsMsg ? <span style={{ fontSize: 12.5, color: '#475569' }}>{gpsMsg}</span> : null}
        </div>
        <button type="button" onClick={save} style={{ ...btnGold, width: '100%', marginTop: 12 }}>{t.save}</button>
        {msg ? <div style={{ fontSize: 13, marginTop: 8, fontWeight: 700, color: msgBad ? '#b91c1c' : '#166534' }}>{msg}</div> : null}
      </div>

      <div style={{ ...darkCard, marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.ordTitle}</div>
            <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>{t.ordSub}</div>
          </div>
          <button type="button" onClick={() => loadOrders(false)} style={{ ...btnDark, padding: '8px 12px', fontSize: 12, border: '1px solid ' + G }}>{t.refresh}</button>
        </div>
      </div>
      {!savedPhone ? <div style={{ ...card, fontSize: 13 }}>{t.needPhoneOrd}</div> : null}
      {savedPhone && ordLoading && arr(orders).length === 0 ? <div style={{ ...card, fontSize: 13 }}>{t.ordLoading}</div> : null}
      {savedPhone && ordErr && arr(orders).length === 0 ? <div style={{ ...card, fontSize: 13, color: '#b91c1c' }}>{t.ordErr}</div> : null}
      {savedPhone && !ordLoading && !ordErr && arr(orders).length === 0 ? <div style={{ ...card, fontSize: 13 }}>{t.noOrd}</div> : null}
      {arr(orders).map((o) => {
        const stage = stageOf(o);
        const cancelled = String(o.status || '').toUpperCase() === 'CANCELLED';
        const ride = o.ride || null;
        const drv = ride && ride.driver ? ride.driver : null;
        const dPh = tenDigits(drv && drv.phone);
        const sPh = tenDigits(o.factory && o.factory.phone);
        const when = o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '';
        const callBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 12, fontSize: 14.5, fontWeight: 900, textDecoration: 'none', padding: '0 12px', textAlign: 'center' };
        return (
          <div key={o.id} style={{ ...card, border: cancelled ? '1.5px solid #FCA5A5' : stage === 4 ? '1.5px solid #86EFAC' : '1.5px solid #FDE68A' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 900 }}>{o.factory_name || '-'}</div>
                <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>
                  {(o.design_code || '-') + ' | ' + o.boxes + ' ' + t.boxesWord + (o.total_tonnes ? ' | ' + o.total_tonnes + ' ton' : '')}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#166534' }}>{o.total_inr ? '₹' + Number(o.total_inr).toLocaleString('en-IN') : ''}</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>#{String(o.id).slice(-6)} {when ? '| ' + when : ''}</div>
              </div>
            </div>

            {cancelled ? (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 800, fontSize: 13 }}>{t.cancelled}</div>
            ) : (
              <Steps stage={stage} labels={[t.s1, t.s2, t.s3, t.s4]} />
            )}

            {!cancelled && stage < 4 ? (
              <div style={{ padding: '8px 10px', borderRadius: 10, background: '#FFFBEB', fontSize: 13, fontWeight: 800 }}>
                {t.eta}: <span style={{ color: '#B45309' }}>{etaText(o, { lat: f.lat, lon: f.lon })}</span>
              </div>
            ) : null}
            {!cancelled && stage === 4 ? (
              <div style={{ padding: '8px 10px', borderRadius: 10, background: '#F0FDF4', fontSize: 13, fontWeight: 800, color: '#166534' }}>{t.delivered}</div>
            ) : null}

            {o.drop_address ? <div style={{ fontSize: 12.5, color: '#475569', marginTop: 8 }}>{t.dropTo}: {ride && ride.drop_text ? ride.drop_text : o.drop_address}</div> : null}
            {ride && ride.km ? <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{ride.km} {t.kmWord}</div> : null}

            {drv ? (
              <div style={{ fontSize: 12.5, marginTop: 6 }}>
                <b>{t.driverLbl}:</b> {drv.name}{drv.vehicleNo ? ' | ' + t.vehLbl + ': ' + drv.vehicleNo : ''}
              </div>
            ) : null}
            {!cancelled && stage < 4 && ride && !drv && String(ride.status).toLowerCase() === 'searching' ? (
              <div style={{ fontSize: 12.5, color: '#475569', marginTop: 6 }}>{t.findTruck}</div>
            ) : null}

            {!cancelled && stage < 4 && !ride ? (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 12.5, color: '#475569', marginBottom: 6 }}>{t.noRide}</div>
                <a href={truckUrl(o)} style={{ ...callBtn, background: G, color: '#000' }}>{t.bookTruck}</a>
              </div>
            ) : null}

            <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
              {dPh ? <a href={'tel:+91' + dPh} style={{ ...callBtn, background: '#16A34A', color: '#fff' }}>{t.callDriver}</a> : null}
              {sPh ? <a href={'tel:+91' + sPh} style={{ ...callBtn, background: '#14110c', color: G, border: '1.5px solid ' + G }}>{t.callShop}</a> : null}
            </div>
          </div>
        );
      })}

      <div style={h2}>{t.plan}</div>
      {hasPlan ? (
        <div style={{ ...card, display: 'flex', gap: 6 }}>
          {stat(t.rooms, totals.rooms)}
          {stat(t.area, totals.sqft)}
          {stat(t.boxes, totals.boxes)}
          {stat(t.tons, totals.tons)}
        </div>
      ) : (
        <div style={{ ...card, fontSize: 13 }}>{t.noPlan}</div>
      )}
      <div style={{ ...card, fontSize: 13 }}>{t.short}: <b>{arr(shortlist).length}</b></div>

      <div style={h2}>{t.enq}</div>
      {!savedPhone ? <div style={{ ...card, fontSize: 13 }}>{t.needPhone}</div> : null}
      {savedPhone && enqLoading ? <div style={{ ...card, fontSize: 13 }}>{k.loading}</div> : null}
      {savedPhone && !enqLoading && arr(enq).length === 0 ? <div style={{ ...card, fontSize: 13 }}>{t.noEnq}</div> : null}
      {arr(enq).map((e) => (
        <div key={e.id} style={card}>
          <div style={{ fontSize: 14, fontWeight: 800 }}>{e.factory_name || '-'}</div>
          <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>
            {(e.design_code || '-') + (e.size_key ? ' | ' + e.size_key : '') + (e.boxes ? ' | ' + e.boxes + ' ' + t.boxesWord : '')}
          </div>
          <div style={{ fontSize: 12.5, marginTop: 2 }}>
            {e.estimated_total ? '₹' + Number(e.estimated_total).toLocaleString('en-IN') + ' | ' : ''}{t.status}: {e.status || '-'}
          </div>
        </div>
      ))}
    </div>
  );
}
