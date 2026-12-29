'use client';
import React, { useEffect, useState } from 'react';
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
  },
  gu: {
    title: 'મારી પ્રોફાઇલ', sub: 'આ ફોનમાં સચવાય છે અને બધી પૂછપરછમાં વપરાય છે',
    name: 'પૂરું નામ', phone: 'મોબાઇલ નંબર (10 અંક)', city: 'શહેર', pin: 'પિન કોડ', addr: 'ડિલિવરીનું પૂરું સરનામું',
    gps: 'મારું GPS લોકેશન વાપરો', gpsWait: 'લોકેશન મેળવાય છે...', gpsOk: 'લોકેશન સચવાયું.', gpsNo: 'આ ઉપકરણમાં લોકેશન ઉપલબ્ધ નથી.', gpsDenied: 'લોકેશનની પરવાનગી નકારાઈ.',
    save: 'પ્રોફાઇલ સાચવો', saved: 'પ્રોફાઇલ સચવાઈ.', bad: 'તમારું નામ અને સાચો 10 અંકનો મોબાઇલ નંબર ભરો.',
    plan: 'મારા 3D ઘરનો પ્લાન', rooms: 'રૂમ', area: 'એરિયા (ચો.ફૂટ)', boxes: 'ટાઇલ બોક્સ', tons: 'વજન (ટન)', short: 'શોર્ટલિસ્ટ ટાઇલ', noPlan: 'હજી કોઈ ઘરનો પ્લાન સચવાયો નથી.',
    enq: 'મારી પૂછપરછ', noEnq: 'આ મોબાઇલ નંબર માટે કોઈ પૂછપરછ મળી નથી.', needPhone: 'પૂછપરછ જોવા માટે મોબાઇલ નંબર સાચવો.',
    boxesWord: 'બોક્સ', status: 'સ્થિતિ',
  },
  hi: {
    title: 'मेरी प्रोफ़ाइल', sub: 'इस फ़ोन में सेव रहती है और सभी पूछताछ में काम आती है',
    name: 'पूरा नाम', phone: 'मोबाइल नंबर (10 अंक)', city: 'शहर', pin: 'पिन कोड', addr: 'डिलीवरी का पूरा पता',
    gps: 'मेरी GPS लोकेशन लें', gpsWait: 'लोकेशन ली जा रही है...', gpsOk: 'लोकेशन सेव हुई।', gpsNo: 'इस डिवाइस पर लोकेशन उपलब्ध नहीं है।', gpsDenied: 'लोकेशन की अनुमति नहीं मिली।',
    save: 'प्रोफ़ाइल सेव करें', saved: 'प्रोफ़ाइल सेव हो गई।', bad: 'अपना नाम और सही 10 अंकों का मोबाइल नंबर भरें।',
    plan: 'मेरे 3D घर का प्लान', rooms: 'कमरे', area: 'एरिया (वर्ग फुट)', boxes: 'टाइल बॉक्स', tons: 'वज़न (टन)', short: 'शॉर्टलिस्ट टाइल', noPlan: 'अभी कोई घर का प्लान सेव नहीं है।',
    enq: 'मेरी पूछताछ', noEnq: 'इस मोबाइल नंबर के लिए कोई पूछताछ नहीं मिली।', needPhone: 'पूछताछ देखने के लिए मोबाइल नंबर सेव करें।',
    boxesWord: 'बॉक्स', status: 'स्थिति',
  },
};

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
