'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { getBuyer } from './track';
import { useHousePlan } from './housePlanStore';
import { card, darkCard, btnDark, btnGold, inp, lbl, h2, G, arr, phone10, K } from './slideKit';
import {
  Camera, CreditCard, RefreshCw, AlertTriangle, Upload, X,
  CheckCircle2, Truck, MapPin, Phone, FileText,
} from 'lucide-react';

const L = {
  en: {
    ordTitle: 'My Orders & Live Delivery',
    ordSub: 'Track every factory order step by step',
    noOrd: 'No orders yet. Choose a tile and place an order.',
    needPhoneOrd: 'Save your mobile number in Account to see your orders.',
    s1: 'Order Confirmed', s2: 'Packed at Factory', s3: 'Truck On The Way', s4: 'Delivered',
    eta: 'Estimated delivery', callDriver: 'Call Truck Driver', callShop: 'Call Ceramic Showroom',
    findTruck: 'Finding a truck near the factory. The Call Truck Driver button appears once a driver accepts.',
    noRide: 'The truck is not booked yet for this order.', bookTruck: 'Book Truck for this order',
    driverLbl: 'Driver', vehLbl: 'Vehicle', refresh: 'Refresh', cancelled: 'Cancelled',
    delivered: 'Delivered', dropTo: 'Deliver to', orderedOn: 'Ordered', kmWord: 'km',
    ordLoading: 'Loading orders...', ordErr: 'Could not load orders. Pull to refresh.',
    payTitle: 'Govind Safe-Pay', paidAdvance: '20% advance paid', payBalance: 'Pay 80% Balance',
    loadingProof: 'Pre-Dispatch Loading Photos', loadingWait: 'Photos and weighbridge slip will appear here before dispatch.',
    weighbridge: 'Weighbridge Slip', invoice: 'GST Invoice', eway: 'E-Way Bill',
    claim: 'Wrong design? Raise Replacement Claim', claimNote: 'Upload a continuous, unedited unloading video of sealed boxes. Opened or installed material is not eligible.',
    claimSent: 'Claim submitted for verification.', noCash: 'No cash refund after dispatch. Verified replacement only.',
    plan: 'My 3D House plan', rooms: 'Rooms', area: 'Area (sq ft)', boxes: 'Tile boxes', tons: 'Load (ton)', short: 'Shortlisted tiles', noPlan: 'No house plan saved yet.',
    enq: 'My enquiries', noEnq: 'No enquiries found for this mobile number.', needPhone: 'Save your mobile number to see enquiries.',
    boxesWord: 'boxes', status: 'Status',
  },
  gu: {
    ordTitle: 'મારા ઓર્ડર અને લાઇવ ડિલિવરી', ordSub: 'ફેક્ટરીના દરેક ઓર્ડરને પગલે પગલે ટ્રેક કરો',
    noOrd: 'હજી કોઈ ઓર્ડર નથી. ટાઇલ પસંદ કરીને ઓર્ડર કરો.',
    needPhoneOrd: 'ઓર્ડર જોવા Account માં મોબાઇલ નંબર સાચવો.',
    s1: 'ઓર્ડર કન્ફર્મ', s2: 'ફેક્ટરીમાં પેક', s3: 'ટ્રક રસ્તામાં', s4: 'ડિલિવર થયું',
    eta: 'અંદાજિત ડિલિવરી', callDriver: 'ટ્રક ડ્રાઇવરને કૉલ કરો', callShop: 'સિરામિક શોરૂમને કૉલ કરો',
    findTruck: 'ફેક્ટરી પાસે ટ્રક શોધાઈ રહી છે. ડ્રાઇવર સ્વીકારે કે તરત કૉલ બટન દેખાશે.',
    noRide: 'આ ઓર્ડર માટે હજી ટ્રક બુક થઈ નથી.', bookTruck: 'આ ઓર્ડર માટે ટ્રક બુક કરો',
    driverLbl: 'ડ્રાઇવર', vehLbl: 'વાહન', refresh: 'રિફ્રેશ', cancelled: 'રદ થયો', delivered: 'ડિલિવર થયું',
    dropTo: 'ડિલિવરી સ્થળ', orderedOn: 'ઓર્ડર તારીખ', kmWord: 'કિમી',
    ordLoading: 'ઓર્ડર લોડ થાય છે...', ordErr: 'ઓર્ડર લોડ થયા નથી. ફરી પ્રયત્ન કરો.',
    payTitle: 'ગોવિંદ સેફ-પે', paidAdvance: '20% એડવાન્સ ચૂકવાયું', payBalance: '80% બાકી ચૂકવો',
    loadingProof: 'ડિસ્પેચ પહેલાના લોડિંગ ફોટા', loadingWait: 'ડિસ્પેચ પહેલા ફોટા અને વેઈબ્રિજ સ્લિપ અહીં દેખાશે.',
    weighbridge: 'વેઈબ્રિજ સ્લિપ', invoice: 'GST ઇન્વોઇસ', eway: 'ઈ-વે બિલ',
    claim: 'ખોટી ડિઝાઇન? રિપ્લેસમેન્ટ ક્લેમ કરો', claimNote: 'સીલબંધ બોક્સનું સતત, અનએડિટેડ અનલોડિંગ વિડિયો અપલોડ કરો. ખોલેલી કે લગાવેલી સામગ્રી પાત્ર નથી.',
    claimSent: 'ક્લેમ ચકાસણી માટે મોકલાયો.', noCash: 'ડિસ્પેચ પછી કેશ રિફંડ નહીં. ચકાસાયેલ રિપ્લેસમેન્ટ જ.',
    plan: 'મારા 3D ઘરનો પ્લાન', rooms: 'રૂમ', area: 'એરિયા (ચો.ફૂટ)', boxes: 'ટાઇલ બોક્સ', tons: 'વજન (ટન)', short: 'શોર્ટલિસ્ટ ટાઇલ', noPlan: 'હજી કોઈ ઘરનો પ્લાન સાચવાયો નથી.',
    enq: 'મારી પૂછપરછ', noEnq: 'આ મોબાઇલ નંબર માટે કોઈ પૂછપરછ મળી નથી.', needPhone: 'પૂછપરછ જોવા મોબાઇલ નંબર સાચવો.',
    boxesWord: 'બોક્સ', status: 'સ્થિતિ',
  },
  hi: {
    ordTitle: 'मेरे ऑर्डर और लाइव डिलीवरी', ordSub: 'फैक्ट्री के हर ऑर्डर को स्टेप-बाय-स्टेप ट्रैक करें',
    noOrd: 'अभी कोई ऑर्डर नहीं है। टाइल चुनें और ऑर्डर करें.',
    needPhoneOrd: 'ऑर्डर देखने के लिए Account में मोबाइल नंबर सेव करें.',
    s1: 'ऑर्डर कन्फर्म', s2: 'फैक्ट्री में पैक', s3: 'ट्रक रास्ते में', s4: 'डिलीवर हुआ',
    eta: 'अनुमानित डिलीवरी', callDriver: 'ट्रक ड्राइवर को कॉल करें', callShop: 'सिरेमिक शोरूम को कॉल करें',
    findTruck: 'फैक्ट्री के पास ट्रक ढूंढा जा रहा है। ड्राइवर के स्वीकार करते ही कॉल बटन दिखेगा.',
    noRide: 'इस ऑर्डर के लिए अभी ट्रक बुक नहीं हुआ.', bookTruck: 'इस ऑर्डर के लिए ट्रक बुक करें',
    driverLbl: 'ड्राइवर', vehLbl: 'वाहन', refresh: 'रिफ्रेश', cancelled: 'रद्द', delivered: 'डिलीवर हुआ',
    dropTo: 'डिलीवरी स्थान', orderedOn: 'ऑर्डर तारीख', kmWord: 'किमी',
    ordLoading: 'ऑर्डर लोड हो रहे हैं...', ordErr: 'ऑर्डर लोड नहीं हुए. फिर कोशिश करें.',
    payTitle: 'गोविंद सेफ-पे', paidAdvance: '20% एडवांस चुकाया', payBalance: '80% बकाया चुकाएं',
    loadingProof: 'डिस्पैच से पहले की लोडिंग फोटो', loadingWait: 'डिस्पैच से पहले फोटो और वेब्रिज स्लिप यहां दिखेंगे.',
    weighbridge: 'वेब्रिज स्लिप', invoice: 'GST इनवॉइस', eway: 'ई-वे बिल',
    claim: 'गलत डिज़ाइन? रिप्लेसमेंट क्लेम करें', claimNote: 'सीलबंद बॉक्स का लगातार, बिना एडिट किया अनलोडिंग वीडियो अपलोड करें. खोली या लगाई गई सामग्री पात्र नहीं है.',
    claimSent: 'क्लेम जांच के लिए भेजा गया.', noCash: 'डिस्पैच के बाद कैश रिफंड नहीं. सत्यापित रिप्लेसमेंट ही.',
    plan: 'मेरे 3D घर का प्लान', rooms: 'कमरे', area: 'एरिया (वर्ग फुट)', boxes: 'टाइल बॉक्स', tons: 'वज़न (टन)', short: 'शॉर्टलिस्ट टाइल', noPlan: 'अभी कोई घर का प्लान सेव नहीं है.',
    enq: 'मेरी पूछताछ', noEnq: 'इस मोबाइल नंबर के लिए कोई पूछताछ नहीं मिली.', needPhone: 'पूछताछ देखने के लिए मोबाइल नंबर सेव करें.',
    boxesWord: 'बॉक्स', status: 'स्थिति',
  },
};

const tenDigits = (v) => String(v || '').replace(/D/g, '').slice(-10);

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
  if (!km) return '2-4 Days';
  if (km <= 60) return 'Same day - 1 Day';
  if (km <= 200) return '1-2 Days';
  if (km <= 600) return '2-3 Days';
  return '3-5 Days';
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
            {i < labels.length - 1 ? (
              <div style={{ position: 'absolute', top: 12, left: '50%', right: '-50%', height: 3, background: n < stage ? '#16A34A' : '#E2E8F0' }} />
            ) : null}
            <div style={{ position: 'relative', zIndex: 1, width: 27, height: 27, borderRadius: '50%', margin: '0 auto', background: bg, color: done || cur ? '#fff' : '#64748B', fontWeight: 900, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {done ? <CheckCircle2 size={15} /> : n}
            </div>
            <div style={{ fontSize: 10.5, lineHeight: 1.25, marginTop: 5, fontWeight: done || cur ? 800 : 600, color: done || cur ? '#0F172A' : '#94A3B8' }}>
              {lb}
            </div>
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

  const [buyer, setBuyer] = useState({});
  const [orders, setOrders] = useState([]);
  const [ordLoading, setOrdLoading] = useState(false);
  const [ordErr, setOrdErr] = useState(false);
  const [enq, setEnq] = useState([]);
  const [enqLoading, setEnqLoading] = useState(false);
  const [busyPay, setBusyPay] = useState('');
  const [claimId, setClaimId] = useState('');
  const [claimFile, setClaimFile] = useState(null);
  const [claimBusy, setClaimBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const savedPhone = phone10(buyer.phone);

  const loadOrders = useCallback(async (silent) => {
    if (!savedPhone) {
      setOrders([]);
      return;
    }
    if (!silent) setOrdLoading(true);
    try {
      const r = await fetch('/api/tiles/orders?phone=' + encodeURIComponent(savedPhone), { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error('bad');
      setOrders(Array.isArray(j.orders) ? j.orders : []);
      setOrdErr(false);
    } catch (e) {
      setOrdErr(true);
    }
    setOrdLoading(false);
  }, [savedPhone]);

  useEffect(() => {
    const b = getBuyer() || {};
    setBuyer(b);
  }, []);

  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  useEffect(() => {
    if (!savedPhone) {
      setEnq([]);
      return;
    }
    let dead = false;
    (async () => {
      setEnqLoading(true);
      try {
        const r = await supabase
          .from('tile_enquiries')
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
    return () => {
      dead = true;
    };
  }, [savedPhone]);

  async function payBalance(o) {
    const due = Math.max(1, Math.round(Number(o.total_inr || 0) - Number(o.advance_paid_inr || 0)));
    setBusyPay(String(o.id));
    setMsg('');
    try {
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://checkout.razorpay.com/v1/checkout.js';
          s.onload = resolve;
          s.onerror = reject;
          document.body.appendChild(s);
        });
      }

      const create = await fetch('/api/tiles/safepay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', orderId: o.id, amount: due, mode: 'balance' }),
      });
      const c = await create.json().catch(() => ({}));
      if (!create.ok || !c.razorpayOrderId) throw new Error(c.error || 'Could not start payment.');

      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: c.amount,
        currency: 'INR',
        name: 'GOVIND ENTERPRISE',
        description: '80% Balance Payment',
        order_id: c.razorpayOrderId,
        prefill: { name: o.buyer_name || buyer.name || '', contact: '+91' + savedPhone },
        theme: { color: '#14110c' },
        handler: async (response) => {
          const verify = await fetch('/api/tiles/safepay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'verify', ...response, orderId: o.id, amount: due, mode: 'balance' }),
          });
          const v = await verify.json().catch(() => ({}));
          if (!verify.ok || !v.ok) {
            setMsg(v.error || 'Payment verified but update failed.');
          } else {
            setMsg('Balance paid. Order is fully paid.');
            loadOrders(true);
          }
          setBusyPay('');
        },
        modal: { ondismiss: () => setBusyPay('') },
      });
      rzp.open();
    } catch (e) {
      setMsg(e.message || 'Could not start payment.');
      setBusyPay('');
    }
  }

  async function submitClaim(o) {
    if (!claimFile) {
      setMsg('Select the continuous unloading video first.');
      return;
    }
    setClaimBusy(true);
    setMsg('');
    try {
      const ext = String(claimFile.name.split('.').pop() || 'mp4').toLowerCase();
      const path = `claims/${o.id}-${Date.now()}.${ext}`;
      const up = await supabase.storage.from('tile-disputes').upload(path, claimFile, { upsert: false });
      if (up.error) throw new Error(up.error.message);
      const url = supabase.storage.from('tile-disputes').getPublicUrl(path).data.publicUrl;
      const patch = {
        dispute_status: 'PENDING_REVIEW',
        dispute_video_url: url,
        dispute_reason: 'Wrong design / material replacement claim',
      };
      let res = await supabase.from('tile_orders').update(patch).eq('id', o.id);
      if (res.error) {
        res = await supabase.from('tile_orders').update({ status: 'DISPUTED' }).eq('id', o.id);
      }
      if (res.error) throw new Error(res.error.message);
      setMsg(t.claimSent);
      setClaimId('');
      setClaimFile(null);
      loadOrders(true);
    } catch (e) {
      setMsg(e.message || 'Could not submit claim.');
    }
    setClaimBusy(false);
  }

  const stat = (label, val) => (
    <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
      <div style={{ fontSize: 17, fontWeight: 900 }}>{val}</div>
      <div style={{ fontSize: 12, color: '#555' }}>{label}</div>
    </div>
  );

  const hasPlan = ready && totals && totals.entries > 0;
  const callBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: 11, fontSize: 13.5, fontWeight: 900, textDecoration: 'none', padding: '0 10px', textAlign: 'center', gap: 6 };

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12 }}>
      <div style={darkCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.ordTitle}</div>
            <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>{t.ordSub}</div>
          </div>
          <button type="button" onClick={() => loadOrders(false)} style={{ ...btnDark, padding: '8px 11px', fontSize: 11.5, border: '1px solid ' + G }}>
            <RefreshCw size={14} /> {t.refresh}
          </button>
        </div>
      </div>

      {msg ? (
        <div style={{ ...card, fontSize: 12.5, color: '#166534', background: '#F0FDF4' }}>{msg}</div>
      ) : null}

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
        const payStatus = String(o.payment_status || '').toUpperCase();
        const due = Math.max(0, Math.round(Number(o.total_inr || 0) - Number(o.advance_paid_inr || 0)));
        const photos = arr(o.loading_photos || o.loading_images || o.dispatch_photos);
        const weigh = o.weighbridge_slip_url || o.weighbridge_url || '';
        const invoice = o.invoice_url || o.gst_invoice_url || '';
        const eway = o.eway_bill_url || o.ewaybill_url || '';
        const canClaim = stage >= 3 || String(o.status || '').toUpperCase() === 'DELIVERED';

        return (
          <div key={o.id} style={{ ...card, border: cancelled ? '1.5px solid #FCA5A5' : stage === 4 ? '1.5px solid #86EFAC' : '1.5px solid #FDE68A' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 900 }}>{o.factory_name || '-'}</div>
                <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>
                  {(o.design_code || '-') + ' | ' + o.boxes + ' ' + t.boxesWord + (o.total_tonnes ? ' | ' + o.total_tonnes + ' ton' : '')}
                </div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>#{String(o.id).slice(-8)} {when ? '| ' + when : ''}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#166534' }}>{o.total_inr ? '₹' + Number(o.total_inr).toLocaleString('en-IN') : ''}</div>
                <div style={{ fontSize: 10, fontWeight: 800, color: payStatus === 'PAID' ? '#166534' : payStatus === 'ADVANCE_PAID' ? '#B45309' : '#64748B' }}>
                  {payStatus || 'PENDING'}
                </div>
              </div>
            </div>

            {cancelled ? (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 800, fontSize: 13 }}>{t.cancelled}</div>
            ) : (
              <Steps stage={stage} labels={[t.s1, t.s2, t.s3, t.s4]} />
            )}

            {!cancelled && stage < 4 ? (
              <div style={{ padding: '8px 10px', borderRadius: 10, background: '#FFFBEB', fontSize: 12.5, fontWeight: 800 }}>
                {t.eta}: <span style={{ color: '#B45309' }}>{etaText(o, { lat: buyer.lat, lon: buyer.lon })}</span>
              </div>
            ) : null}

            {!cancelled && stage === 4 ? (
              <div style={{ padding: '8px 10px', borderRadius: 10, background: '#F0FDF4', fontSize: 12.5, fontWeight: 800, color: '#166534' }}>{t.delivered}</div>
            ) : null}

            {o.drop_address ? <div style={{ fontSize: 12, color: '#475569', marginTop: 8 }}>{t.dropTo}: {o.drop_address}</div> : null}
            {ride && ride.km ? <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{ride.km} {t.kmWord}</div> : null}

            {drv ? (
              <div style={{ fontSize: 12, marginTop: 6 }}>
                <b>{t.driverLbl}:</b> {drv.name}{drv.vehicleNo ? ' | ' + t.vehLbl + ': ' + drv.vehicleNo : ''}
              </div>
            ) : null}

            {payStatus === 'ADVANCE_PAID' && due > 0 && stage < 3 ? (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                <div style={{ fontSize: 12, color: '#9A3412', fontWeight: 800, marginBottom: 6 }}>
                  {t.paidAdvance} · Balance ₹{due.toLocaleString('en-IN')}
                </div>
                <button type="button" disabled={busyPay === String(o.id)} onClick={() => payBalance(o)} style={{ width: '100%', padding: 11, borderRadius: 9, border: 0, background: '#14110c', color: G, fontWeight: 900 }}>
                  {busyPay === String(o.id) ? 'Opening Razorpay...' : t.payBalance}
                </button>
              </div>
            ) : null}

            <div style={{ marginTop: 10, border: '1px solid #E2E8F0', borderRadius: 10, padding: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 900 }}>
                <Camera size={15} /> {t.loadingProof}
              </div>

              {photos.length ? (
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 8 }}>
                  {photos.map((p, idx) => {
                    const url = typeof p === 'string' ? p : p.url || p.image_url;
                    return <img key={idx} src={url} alt="Loading proof" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid #CBD5E1' }} />;
                  })}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 4 }}>{t.loadingWait}</div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {weigh ? <a href={weigh} target="_blank" rel="noreferrer" style={{ ...btnDark, padding: '7px 10px', fontSize: 11 }}><FileText size={13} /> {t.weighbridge}</a> : null}
                {invoice ? <a href={invoice} target="_blank" rel="noreferrer" style={{ ...btnDark, padding: '7px 10px', fontSize: 11 }}><FileText size={13} /> {t.invoice}</a> : null}
                {eway ? <a href={eway} target="_blank" rel="noreferrer" style={{ ...btnDark, padding: '7px 10px', fontSize: 11 }}><FileText size={13} /> {t.eway}</a> : null}
              </div>
            </div>

            {canClaim && !cancelled ? (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA' }}>
                <div style={{ fontSize: 12, fontWeight: 900, color: '#991B1B', display: 'flex', gap: 6, alignItems: 'center' }}>
                  <AlertTriangle size={15} /> {t.claim}
                </div>
                <div style={{ fontSize: 11, color: '#7F1D1D', lineHeight: 1.45, marginTop: 4 }}>{t.claimNote}</div>
                <div style={{ fontSize: 10.5, color: '#991B1B', marginTop: 4, fontWeight: 800 }}>{t.noCash}</div>

                {claimId === String(o.id) ? (
                  <div style={{ marginTop: 8 }}>
                    <input type="file" accept="video/*" onChange={(e) => setClaimFile(e.target.files?.[0] || null)} style={{ fontSize: 11, width: '100%' }} />
                    <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                      <button type="button" onClick={() => { setClaimId(''); setClaimFile(null); }} style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #FCA5A5', background: '#fff', fontWeight: 800, fontSize: 11 }}>Cancel</button>
                      <button type="button" disabled={claimBusy} onClick={() => submitClaim(o)} style={{ flex: 2, padding: 8, borderRadius: 8, border: 0, background: '#B91C1C', color: '#fff', fontWeight: 900, fontSize: 11 }}>
                        {claimBusy ? 'Uploading...' : 'Submit Video Claim'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setClaimId(String(o.id))} style={{ width: '100%', marginTop: 8, padding: 9, borderRadius: 8, border: 0, background: '#B91C1C', color: '#fff', fontWeight: 900, fontSize: 11.5 }}>
                    <Upload size={13} /> Upload Unloading Video
                  </button>
                )}
              </div>
            ) : null}

            {!cancelled && stage < 4 && !ride ? (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 12, color: '#475569', marginBottom: 6 }}>{t.noRide}</div>
                <a href={truckUrl(o)} style={{ ...callBtn, background: G, color: '#000' }}><Truck size={16} /> {t.bookTruck}</a>
              </div>
            ) : null}

            <div style={{ display: 'grid', gap: 7, marginTop: 9 }}>
              {dPh ? <a href={'tel:+91' + dPh} style={{ ...callBtn, background: '#16A34A', color: '#fff' }}><Phone size={15} /> {t.callDriver}</a> : null}
              {sPh ? <a href={'tel:+91' + sPh} style={{ ...callBtn, background: '#14110c', color: G, border: '1.5px solid ' + G }}><Phone size={15} /> {t.callShop}</a> : null}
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
