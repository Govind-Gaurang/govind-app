'use client';

import { useCallback, useEffect, useState } from 'react';
import { capApi } from '../../lib/partner/client';
import LiveMap from '../rider/LiveMap';

const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 13, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 14.5, marginTop: 8, cursor: 'pointer' });
const fmtDate = (d) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);

const MONTH_RATES = { eeco: 999, chhota_hathi: 1199, bolero: 1699, medium_truck: 2199, heavy_truck: 2999, container: 3499 };

function kmLeft(lat1, lon1, lat2, lon2) {
  const p = Math.PI / 180;
  const x = Math.sin(((lat2 - lat1) * p) / 2) ** 2 + Math.cos(lat1 * p) * Math.cos(lat2 * p) * Math.sin(((lon2 - lon1) * p) / 2) ** 2;
  return (6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 1.25).toFixed(1);
}

const DASH_TXT = {
  gu: {
    noPass: '⚠️ SaaS પાસ એક્ટિવ નથી',
    passOk: '✅ SaaS પાસ એક્ટિવ છે',
    rechargeHome: '💳 ઓર્ડર લેવા SaaS પાસ રિચાર્જ કરો →',
    passTitle: 'SaaS પ્લેટફોર્મ એક્સેસ રિચાર્જ (0% કમિશન)',
    passSub: 'ON DUTY થવા માટે નીચેનો સોફ્ટવેર રિચાર્જ પ્લાન પસંદ કરો:',
    partTime: 'પાર્ટ-ટાઇમ', fullDay: 'આખો દિવસ', monthly: '30 દિવસ માસિક',
    rechargeBtn: (amt) => `₹${amt} રિચાર્જ કરો અને ચાલુ કરો →`,
    toPickup: '📍 ગ્રાહકના Pickup સુધીનું અંતર:',
    toDrop: '🏁 Drop સુધી બાકી અંતર:',
    congrats: '🎫 અભિનંદન!',
    shiftTicket: 'તમારો Part-Time Shift SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!',
    dayTicket: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી તમારો SaaS પાસ શરૂ થઈ ગયો છે!`,
    monthTicket: '30 દિવસ સુધી તમારો SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!',
    shiftHint: 'પાર્ટ-ટાઇમ શિફ્ટ (8–12, 12–4, 4–7, 7–11) માટે SaaS રિચાર્જ — 0% કમિશન, ગ્રાહક પાસેથી મળતા પૂરા પૈસા તમારા!',
    dayHint: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી SaaS રિચાર્જ (0% કમિશન).`,
    monthHint: 'આજથી 30 દિવસ સુધી SaaS રિચાર્જ (0% કમિશન — ગ્રાહક પાસેથી 100% સીધા પૈસા તમારા!).'
  },
  hi: {
    noPass: '⚠️ SaaS पास एक्टिव नहीं है',
    passOk: '✅ SaaS पास एक्टिव है',
    rechargeHome: '💳 ऑर्डर लेने के लिए SaaS पास रिचार्ज करें →',
    passTitle: 'SaaS प्लेटफॉर्म एक्सेस रिचार्ज (0% कमीशन)',
    passSub: 'ON DUTY जाने के लिए नीचे सॉफ्टवेयर रिचार्ज प्लान चुनें:',
    partTime: 'पार्ट-टाइम', fullDay: 'पूरा दिन', monthly: '30 दिन मासिक',
    rechargeBtn: (amt) => `₹${amt} रिचार्ज करें और चालू करें →`,
    toPickup: '📍 ग्राहक के Pickup तक दूरी:',
    toDrop: '🏁 Drop तक बची दूरी:',
    congrats: '🎫 बधाई हो!',
    shiftTicket: 'आपका Part-Time Shift SaaS पास शुरू हो गया है (0% कमीशन)!',
    dayTicket: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक आपका SaaS पास शुरू हो गया है!`,
    monthTicket: '30 दिनों तक आपका SaaS पास शुरू हो गया है (0% कमीशन)!',
    shiftHint: 'पार्ट-टाइम शिफ्ट (8–12, 12–4, 4–7, 7–11) के लिए SaaS रिचार्ज — 0% कमीशन, पूरे पैसे आपके!',
    dayHint: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक SaaS रिचार्ज (0% कमीशन)।`,
    monthHint: 'आज से 30 दिनों तक SaaS रिचार्ज (0% कमीशन — 100% सीधे पैसे आपके!).'
  },
  en: {
    noPass: '⚠️ No Active SaaS Pass',
    passOk: '✅ SaaS Pass Active',
    rechargeHome: '💳 Recharge SaaS Pass to Go ON DUTY →',
    passTitle: 'SaaS Platform Access Recharge (0% Commission)',
    passSub: 'Select a Software Access Recharge below to go ON DUTY:',
    partTime: 'Part-Time', fullDay: 'Full Day', monthly: '30 Days Monthly',
    rechargeBtn: (amt) => `Recharge ₹${amt} & Activate →`,
    toPickup: '📍 Distance to Customer Pickup:',
    toDrop: '🏁 Remaining Distance to Drop:',
    congrats: '🎫 Congratulations!',
    shiftTicket: 'Your Part-Time Shift SaaS Platform Access Pass is active (0% Commission)!',
    dayTicket: (dt) => `Your Full Day SaaS Platform Access Pass is active until 12:00 Midnight today (${dt})!`,
    monthTicket: 'Your 30-Day SaaS Platform Access Pass is active (0% Commission)!',
    shiftHint: 'Part-Time Shift (8–12, 12–4, 4–7, 7–11) SaaS Software Recharge — 0% Commission, 100% of customer fare stays with you!',
    dayHint: (dt) => `Full Day SaaS Platform Software Recharge valid until 12:00 Midnight today (${dt}) — 0% Commission.`,
    monthHint: '30-Day SaaS Platform Software Recharge valid for 30 days — 0% Commission, 100% of customer fare stays with you!'
  }
};
export default function CaptainDashboard({ driver, gps, onRefresh, onEditSetup }) {
  const [tab, setTab] = useState('home');
  const [planData, setPlanData] = useState(null);
  const [selectedKind, setSelectedKind] = useState('shift');
  const [ticket, setTicket] = useState(null);
  const [active, setActive] = useState(null);
  const [offers, setOffers] = useState([]);
  const [liveGps, setLiveGps] = useState({ lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 });
  const [pinInput, setPinInput] = useState('');
  const [goToOpen, setGoToOpen] = useState(false);
  const [goToArea, setGoToArea] = useState('');
  const [goToActive, setGoToActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const L = DASH_TXT[driver?.lang] || DASH_TXT.en;

  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => setLiveGps({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const loadPlans = useCallback(async () => {
    try {
      const d = await capApi('/api/partner/wallet/plans');
      setPlanData(d);
    } catch {}
  }, []);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  useEffect(() => {
    let off = false;
    const poll = () => {
      capApi(`/api/partner/rides?lat=${liveGps.lat}&lon=${liveGps.lon}`).then((d) => {
        if (off) return;
        setActive(d.active || null);
        setOffers(Array.isArray(d.offers) ? d.offers : []);
      }).catch(() => {});
    };
    poll();
    const t = setInterval(poll, 4000);
    return () => { off = true; clearInterval(t); };
  }, [driver?.online, liveGps.lat, liveGps.lon]);

  async function toggleOnline() {
    if (!driver.online && !planData?.current) {
      setTab('money');
      return;
    }
    setBusy(true); setErr('');
    try {
      await capApi('/api/partner/online', {
        method: 'POST',
        body: JSON.stringify({ online: !driver.online, lat: liveGps.lat, lon: liveGps.lon })
      });
      await onRefresh();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function paySelectedPlan(kind) {
    setBusy(true); setErr('');
    try {
      const o = await capApi('/api/partner/wallet/order', { method: 'POST', body: JSON.stringify({ kind }) });
      if (typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: o.keyId,
          amount: o.amount,
          currency: 'INR',
          name: 'Govind Captain SaaS',
          description: `${kind.toUpperCase()} Platform Access Recharge`,
          order_id: o.orderId,
          handler: async (resp) => {
            const v = await capApi('/api/partner/wallet/verify', { method: 'POST', body: JSON.stringify(resp) });
            if (v?.order) setTicket(v.order);
            setTab('home');
            await Promise.all([onRefresh(), loadPlans()]);
          }
        });
        rzp.open();
      } else {
        setErr('Payment checkout loading. Please retry in 2 seconds.');
      }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function rideAction(action, rideId, extra = {}) {
    setBusy(true); setErr('');
    try {
      const d = await capApi('/api/partner/rides', { method: 'POST', body: JSON.stringify({ action, rideId, ...extra }) });
      setActive(action === 'complete' ? null : d.ride || null);
      if (action === 'complete') { setPinInput(''); await onRefresh(); }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  const veh = driver?.vehicle_type || 'bike';
  const isCommercial = !!MONTH_RATES[veh];
  const fallbackPlans = isCommercial
    ? [{ kind: 'month', baseInr: MONTH_RATES[veh], feeInr: Number((MONTH_RATES[veh] * 0.024).toFixed(2)), totalInr: Number((MONTH_RATES[veh] * 1.024).toFixed(2)), locked: false }]
    : [
        { kind: 'shift', baseInr: veh === 'cab' ? 39 : veh === 'auto' ? 22 : 15, feeInr: veh === 'cab' ? 0.94 : veh === 'auto' ? 0.53 : 0.36, totalInr: veh === 'cab' ? 39.94 : veh === 'auto' ? 22.53 : 15.36, locked: false },
        { kind: 'day', baseInr: veh === 'cab' ? 69 : veh === 'auto' ? 39 : 25, feeInr: veh === 'cab' ? 1.66 : veh === 'auto' ? 0.94 : 0.60, totalInr: veh === 'cab' ? 70.66 : veh === 'auto' ? 39.94 : 25.60, locked: false },
        { kind: 'month', baseInr: veh === 'cab' ? 1199 : veh === 'auto' ? 799 : 499, feeInr: veh === 'cab' ? 28.78 : veh === 'auto' ? 19.18 : 11.98, totalInr: veh === 'cab' ? 1227.78 : veh === 'auto' ? 818.18 : 510.98, locked: false }
      ];

  const plans = (planData?.plans || fallbackPlans).filter((p) => p.kind !== 'topup');
  const currentPass = planData?.current || null;
  const shiftInfo = planData?.shift || { label: '8 AM–12 PM, 12–4, 4–7, 7–11 PM' };
  const chosen = plans.find((p) => p.kind === selectedKind && !p.locked) || plans.find((p) => !p.locked) || plans[0];
  const activeFare = active ? Math.round((Number(active.fare_paise) + Number(active.tip_paise || 0)) / 100) : 0;
  const activeTip = active ? Math.round(Number(active.tip_paise || 0) / 100) : 0;
  const filteredOffers = goToActive && goToArea.trim()
    ? offers.filter((o) => String(o.drop_text || '').toLowerCase().includes(goToArea.trim().toLowerCase()))
    : offers;

  const isGoingToPickup = active && ['accepted', 'arrived'].includes(active.status);
  const mapPickup = isGoingToPickup
    ? { lat: liveGps.lat, lon: liveGps.lon }
    : active
    ? { lat: active.pickup_lat, lon: active.pickup_lon }
    : { lat: liveGps.lat, lon: liveGps.lon };
  const mapDrop = isGoingToPickup
    ? { lat: active.pickup_lat, lon: active.pickup_lon }
    : active
    ? { lat: active.drop_lat, lon: active.drop_lon }
    : null;
  const liveRemainKm = active
    ? isGoingToPickup
      ? kmLeft(liveGps.lat, liveGps.lon, active.pickup_lat, active.pickup_lon)
      : kmLeft(liveGps.lat, liveGps.lon, active.drop_lat, active.drop_lon)
    : null;
  return (
    <div style={{ padding: '4px 0 64px' }}>
      {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err}</p>}

      <div style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px' }}>
        <div>
          <small style={{ color: '#64748B', fontWeight: 700 }}>{veh.toUpperCase()} • 0% Commission</small>
          <div style={{ fontSize: 13.5, fontWeight: 900, color: currentPass ? '#15803D' : '#B45309', marginTop: 2 }}>
            {currentPass ? L.passOk : L.noPass}
          </div>
        </div>
        <button type="button" disabled={busy} onClick={toggleOnline} style={{ padding: '10px 18px', borderRadius: 999, border: '2px solid ' + (driver.online ? '#16A34A' : '#CBD5E1'), background: driver.online ? '#16A34A' : '#F1F5F9', color: driver.online ? '#fff' : '#475569', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
          {driver.online ? '🟢 ON DUTY' : '⚪ OFF DUTY'}
        </button>
      </div>

      {!currentPass && tab === 'home' && (
        <div style={{ ...box, background: '#FEFCE8', border: '2px solid #FACC15' }}>
          <b style={{ fontSize: 14, color: '#0F172A' }}>{L.passTitle}</b>
          <button type="button" onClick={() => setTab('money')} style={btn('#16A34A', '#fff')}>{L.rechargeHome}</button>
        </div>
      )}

      {ticket && (
        <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
          <b style={{ fontSize: 16, color: '#15803D' }}>{L.congrats}</b>
          <p style={{ fontSize: 13, margin: '6px 0', color: '#0F172A' }}>
            {ticket.result === 'pass_shift' ? L.shiftTicket : ticket.result === 'pass_day' ? L.dayTicket(fmtDate(new Date())) : L.monthTicket}
          </p>
          <button type="button" onClick={() => setTicket(null)} style={{ ...btn('#16A34A', '#fff'), padding: 8, fontSize: 12 }}>OK</button>
        </div>
      )}

      {tab === 'home' && (
        <>
          {active ? (
            <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
              <b style={{ fontSize: 16, color: '#15803D' }}>Active Order ({active.status.toUpperCase()}) • ₹{activeFare}</b>
              {activeTip > 0 && <span style={{ marginLeft: 8, background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{activeTip} Tip</span>}
              {liveRemainKm && (
                <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: '#0F172A', color: '#FACC15', fontSize: 12.5, fontWeight: 800 }}>
                  {isGoingToPickup ? L.toPickup : L.toDrop} {liveRemainKm} km
                </div>
              )}
              <p style={{ fontSize: 13, margin: '6px 0' }}><b>Pickup:</b> {active.pickup_text}<br /><b>Drop:</b> {active.drop_text}{active.stop_text ? <><br /><b>Details:</b> {active.stop_text}</> : null}</p>
              {active.status === 'accepted' && <button type="button" disabled={busy} onClick={() => rideAction('arrived', active.id)} style={btn('#2563EB', '#fff')}>📍 Arrived at Pickup</button>}
              {['accepted', 'arrived'].includes(active.status) && (
                <div style={{ marginTop: 10 }}>
                  <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Ask Customer 4-Digit PIN" inputMode="numeric" maxLength={4} style={{ width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10, border: '1.5px solid #0F172A', fontSize: 18, fontWeight: 800, textAlign: 'center', letterSpacing: 6 }} />
                  <button type="button" disabled={busy} onClick={() => rideAction('start', active.id, { pin: pinInput })} style={btn('#16A34A', '#fff')}>Verify PIN &amp; Start</button>
                </div>
              )}
              {active.status === 'started' && (
                <div style={{ marginTop: 10 }}>
                  <button type="button" disabled={busy} onClick={() => rideAction('complete', active.id, { payMode: 'cash' })} style={btn('#16A34A', '#fff')}>✅ Payment Collected Directly • Complete</button>
                </div>
              )}
            </div>
          ) : (
            filteredOffers.map((o) => {
              const tipAmt = Math.round(Number(o.tip_paise || 0) / 100);
              const earn = Math.round((Number(o.fare_paise) + Number(o.tip_paise || 0)) / 100);
              const pickKm = o.pickup_km != null ? `${Number(o.pickup_km).toFixed(1)} km` : '0.5 km';
              return (
                <div key={o.id} style={{ ...box, border: '2px solid #FACC15', background: '#FFFDF5' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800 }}>🚚 {String(o.vehicle || veh).toUpperCase()}</span>
                    {tipAmt > 0 && <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{tipAmt} Tip</span>}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, margin: '6px 0' }}>₹{earn} <small style={{ fontSize: 14, color: '#64748B', fontWeight: 600 }}>(100% Direct Cash / UPI)</small></div>
                  <div style={{ fontSize: 13.5, margin: '6px 0', lineHeight: 1.4 }}>
                    <div><b>● {pickKm}</b> — <span style={{ color: '#475569' }}>{o.pickup_text}</span></div>
                    <div style={{ marginTop: 6 }}><b>▼ {o.km} km</b> — <span style={{ color: '#475569' }}>{o.drop_text}</span></div>
                    {o.stop_text && <div style={{ marginTop: 6, color: '#1E3A8A', fontWeight: 700 }}>📦 {o.stop_text}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                    <button type="button" disabled={busy} onClick={() => rideAction('decline', o.id)} style={{ width: 52, height: 48, borderRadius: 999, border: '1.5px solid #CBD5E1', background: '#F8FAFC', fontSize: 20, fontWeight: 900 }}>—</button>
                    <button type="button" disabled={busy} onClick={() => rideAction('accept', o.id)} style={{ flex: 1, height: 48, borderRadius: 999, border: 0, background: '#FACC15', color: '#0F172A', fontSize: 17, fontWeight: 900 }}>Accept</button>
                  </div>
                </div>
              );
            })
          )}
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <LiveMap role="captain" pickup={mapPickup} drop={mapDrop} driver={{ lat: liveGps.lat, lon: liveGps.lon, vehicle: veh }} />
            <button type="button" onClick={() => setGoToOpen((v) => !v)} style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 10, padding: '9px 18px', borderRadius: 999, border: 0, background: goToActive ? '#16A34A' : '#1D4ED8', color: '#fff', fontWeight: 800, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
              📍 {goToActive ? `Go to: ${goToArea}` : 'Go to Area'}
            </button>
          </div>

          {goToOpen && (
            <div style={box}>
              <b>Get orders towards your home area</b>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input value={goToArea} onChange={(e) => setGoToArea(e.target.value)} placeholder="Enter destination area" style={{ flex: 1, padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
                <button type="button" onClick={() => { setGoToActive((v) => !v); setGoToOpen(false); }} style={{ padding: '10px 14px', borderRadius: 10, border: 0, background: goToActive ? '#DC2626' : '#16A34A', color: '#fff', fontWeight: 800 }}>{goToActive ? 'OFF' : 'ON'}</button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'money' && (
        <div style={box}>
          <b>{L.passTitle}</b>
          <div style={{ fontSize: 12.5, color: currentPass ? '#15803D' : '#64748B', fontWeight: 700, marginTop: 4 }}>
            {currentPass ? L.passOk : L.passSub}
          </div>
          {!isCommercial && <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4 }}>⏰ Shifts: <b>{shiftInfo.label}</b></div>}
          <div style={{ display: 'grid', gridTemplateColumns: plans.length === 1 ? '1fr' : '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
            {plans.map((p) => {
              const label = p.kind === 'shift' ? `₹${p.baseInr} / Shift` : p.kind === 'day' ? `₹${p.baseInr} / Day` : `₹${p.baseInr} / Mo`;
              const sub = p.kind === 'shift' ? L.partTime : p.kind === 'day' ? L.fullDay : L.monthly;
              const isSel = chosen?.kind === p.kind && !p.locked;
              return (
                <button key={p.kind} type="button" disabled={p.locked || busy} onClick={() => setSelectedKind(p.kind)} style={{ padding: 10, borderRadius: 10, border: isSel ? '2px solid #0F172A' : '1.5px solid #CBD5E1', background: p.locked ? '#F1F5F9' : isSel ? '#FEFCE8' : '#fff', opacity: p.locked ? 0.45 : 1, fontWeight: 800, fontSize: 12 }}>
                  {p.locked ? '🔒 ' : ''}{label}<br /><small>{sub}</small>
                </button>
              );
            })}
          </div>

          {chosen && !chosen.locked && (
            <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 12.5 }}>
              <p style={{ margin: '0 0 6px', color: '#334155' }}>
                {chosen.kind === 'shift' ? L.shiftHint : chosen.kind === 'day' ? L.dayHint(fmtDate(new Date())) : L.monthHint}
              </p>
              <div style={{ color: '#64748B', fontSize: 11.5 }}>Software Fee: ₹{chosen.baseInr} + Gateway (2.4%): ₹{chosen.feeInr} = <b>Total ₹{chosen.totalInr}</b></div>
              <button type="button" disabled={busy} onClick={() => paySelectedPlan(chosen.kind)} style={btn('#16A34A', '#fff')}>{L.rechargeBtn(chosen.totalInr)}</button>
            </div>
          )}
          <button type="button" onClick={onEditSetup} style={{ marginTop: 10, border: 0, background: 'none', color: '#2563EB', fontSize: 12.5, fontWeight: 700 }}>Edit Documents / Vehicle →</button>
        </div>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: '#fff', borderTop: '1px solid #E2E8F0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '8px 4px', zIndex: 40 }}>
        {[['home', '🏠', 'Home'], ['money', '💰', 'Platform Pass'], ['home', '📋', `Orders (${offers.length})`]].map(([id, ic, lb], i) => (
          <button key={i} type="button" onClick={() => setTab(id)} style={{ border: 0, background: 'none', fontWeight: tab === id && i !== 2 ? 900 : 600, fontSize: 11.5, color: tab === id && i !== 2 ? '#0F172A' : '#64748B' }}>
            <div style={{ fontSize: 18 }}>{ic}</div>{lb}
          </button>
        ))}
      </nav>
    </div>
  );
}
