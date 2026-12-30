'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { capApi } from '../../lib/partner/client';
import { usePolling, useDutyGps, useWakeLock } from '../../lib/captain/liveHooks';
import LiveMap from '../rider/LiveMap';

const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 13, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 14.5, marginTop: 8, cursor: 'pointer' });
const fmtDate = (d) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);

const GOODS_VEHICLES = ['eeco', 'chhota_hathi', 'bolero', 'truck', 'medium_truck', 'heavy_truck', 'container'];
const isGoods = (v) => GOODS_VEHICLES.indexOf(String(v || '').toLowerCase()) >= 0;
const kmBetween = (aLat, aLon, bLat, bLon) => {
  const la1 = Number(aLat); const lo1 = Number(aLon); const la2 = Number(bLat); const lo2 = Number(bLon);
  if (![la1, lo1, la2, lo2].every(Number.isFinite)) return null;
  const R = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * R) / 2) ** 2 + Math.cos(la1 * R) * Math.cos(la2 * R) * Math.sin(((lo2 - lo1) * R) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const badge = (bg, col = '#fff') => ({ background: bg, color: col, padding: '6px 11px', borderRadius: 9, fontSize: 13, fontWeight: 900 });
const cargoBox = { marginTop: 8, padding: 10, borderRadius: 10, background: '#FEF3C7', border: '2px solid #F59E0B', color: '#78350F', fontWeight: 800, fontSize: 13.5, lineHeight: 1.4, wordBreak: 'break-word' };
const cargoTitle = { fontSize: 10.5, letterSpacing: 0.6, color: '#92400E', fontWeight: 900, marginBottom: 3 };

const MONTH_RATES = { eeco: 999, chhota_hathi: 1199, bolero: 1699, medium_truck: 2199, heavy_truck: 2999, container: 3499 };

const DASH_TXT = {
  gu: {
    congrats: '🎫 અભિનંદન!',
    shiftTicket: 'તમારો Part-Time Shift SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% રાઇડ કમિશન)!',
    dayTicket: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી તમારો SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!`,
    monthTicket: '30 દિવસ સુધી તમારો SaaS Platform Access પાસ શરૂ થઈ ગયો છે (0% કમિશન)!',
    shiftHint: 'પાર્ટ-ટાઇમ શિફ્ટ (8–12, 12–4, 4–7, 7–11) માટે SaaS Platform Access રિચાર્જ — 0% રાઇડ કમિશન, ગ્રાહક પાસેથી મળતા પૂરા પૈસા તમારા!',
    dayHint: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી SaaS Platform Access રિચાર્જ (0% કમિશન).`,
    monthHint: 'આજથી 30 દિવસ સુધી SaaS Platform Access રિચાર્જ (0% કમિશન — ગ્રાહક પાસેથી 100% સીધા પૈસા તમારા!).'
  },
  hi: {
    congrats: '🎫 बधाई हो!',
    shiftTicket: 'आपका Part-Time Shift SaaS Platform Access पास शुरू हो गया है (0% राइड कमीशन)!',
    dayTicket: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक आपका SaaS Platform Access पास शुरू हो गया है (0% कमीशन)!`,
    monthTicket: '30 दिनों तक आपका SaaS Platform Access पास शुरू हो गया है (0% कमीशन)!',
    shiftHint: 'पार्ट-टाइम शिफ्ट (8–12, 12–4, 4–7, 7–11) के लिए SaaS Platform Access रिचार्ज — 0% राइड कमीशन, ग्राहक से मिलने वाले पूरे पैसे आपके!',
    dayHint: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक SaaS Platform Access रिचार्ज (0% कमीशन)।`,
    monthHint: 'आज से 30 दिनों तक SaaS Platform Access रिचार्ज (0% कमीशन — ग्राहक से 100% सीधे पैसे आपके!).'
  },
  en: {
    congrats: '🎫 Congratulations!',
    shiftTicket: 'Your Part-Time Shift SaaS Platform Access Pass is active (0% Ride Commission)!',
    dayTicket: (dt) => `Your Full Day SaaS Platform Access Pass is active until 12:00 Midnight today (${dt})!`,
    monthTicket: 'Your 30-Day SaaS Platform Access Pass is active (0% Ride Commission)!',
    shiftHint: 'Part-Time Shift (8–12, 12–4, 4–7, 7–11) SaaS Platform Software Recharge — 0% Ride Commission, 100% of customer fare stays with you!',
    dayHint: (dt) => `Full Day SaaS Platform Software Recharge valid until 12:00 Midnight today (${dt}) — 0% Ride Commission.`,
    monthHint: '30-Day SaaS Platform Software Recharge valid for 30 days — 0% Commission, 100% of customer fare stays with you!'
  }
};
export default function CaptainDashboard({ driver, gps, onRefresh, onEditSetup }) {
  const [tab, setTab] = useState('home');
  const [planData, setPlanData] = useState(null);
  const [selectedKind, setSelectedKind] = useState('month');
  const [ticket, setTicket] = useState(null);
  const [active, setActive] = useState(null);
  const [offers, setOffers] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [goToOpen, setGoToOpen] = useState(false);
  const [goToArea, setGoToArea] = useState('');
  const [goToActive, setGoToActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const offerKeyRef = useRef('');

  const L = DASH_TXT[driver?.lang] || DASH_TXT.en;
  useWakeLock(!!driver?.online);

  const { pos: livePos, error: gpsErr, latest: latestGps } = useDutyGps({
    enabled: !!driver?.online,
    send: (fix) => capApi(`/api/partner/rides?lat=${fix.lat}&lon=${fix.lon}`)
  });

  const curLat = livePos?.lat || gps?.lat || driver?.lat || null;
  const curLon = livePos?.lon || gps?.lon || driver?.lon || null;

  const loadPlans = useCallback(async () => {
    try {
      const d = await capApi('/api/partner/wallet/plans');
      setPlanData(d);
    } catch {}
  }, []);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  const { kick: refreshOrders } = usePolling(
    async () => {
      const f = latestGps.current;
      const q = f ? `?lat=${f.lat}&lon=${f.lon}` : curLat && curLon ? `?lat=${curLat}&lon=${curLon}` : '';
      const d = await capApi(`/api/partner/rides${q}`);
      setActive(d.active || null);
      const next = Array.isArray(d.offers) ? d.offers : [];
      const k = next.map((o) => o.id).join('|');
      if (k !== offerKeyRef.current) {
        offerKeyRef.current = k;
        setOffers(next);
      }
    },
    { enabled: !!driver?.online, intervalMs: 4000 }
  );

  async function toggleOnline() {
    setBusy(true); setErr('');
    try {
      let lat = curLat;
      let lon = curLon;
      if (!driver.online && (!lat || !lon) && navigator.geolocation) {
        const p = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 10000 }));
        lat = p.coords.latitude;
        lon = p.coords.longitude;
      }
      if (!driver.online && (!lat || !lon)) {
        throw new Error('Turn on GPS (Precise Location) to go ON DUTY.');
      }
      await capApi('/api/partner/online', {
        method: 'POST',
        body: JSON.stringify({ online: !driver.online, lat, lon })
      });
      await onRefresh();
      refreshOrders();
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
      refreshOrders();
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
  const activeGoods = active ? isGoods(active.vehicle || veh) : false;
  const activePickKm = active && ['accepted', 'arrived'].includes(active.status) ? kmBetween(curLat, curLon, active.pickup_lat, active.pickup_lon) : null;
  const filteredOffers = goToActive && goToArea.trim()
    ? offers.filter((o) => String(o.drop_text || '').toLowerCase().includes(goToArea.trim().toLowerCase()))
    : offers;
  return (
    <div style={{ padding: '4px 0 64px' }}>
      {(err || gpsErr) && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err || gpsErr}</p>}

      <div style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px' }}>
        <div>
          <small style={{ color: '#64748B', fontWeight: 700 }}>{veh.toUpperCase()} • 0% Commission</small>
          <div style={{ fontSize: 13.5, fontWeight: 900, color: currentPass ? '#15803D' : '#B45309', marginTop: 2 }}>
            {currentPass ? `✅ ${currentPass.kind.toUpperCase()} Pass Active` : '⚠️ No Active SaaS Pass'}
          </div>
        </div>
        <button type="button" disabled={busy} onClick={toggleOnline} style={{ padding: '10px 18px', borderRadius: 999, border: '2px solid ' + (driver.online ? '#16A34A' : '#CBD5E1'), background: driver.online ? '#16A34A' : '#F1F5F9', color: driver.online ? '#fff' : '#475569', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
          {driver.online ? '🟢 ON DUTY' : '⚪ OFF DUTY'}
        </button>
      </div>

      {ticket && (
        <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
          <b style={{ fontSize: 16, color: '#15803D' }}>{L.congrats}</b>
          <p style={{ fontSize: 13, margin: '6px 0', color: '#0F172A' }}>
            {ticket.result === 'pass_shift'
              ? L.shiftTicket
              : ticket.result === 'pass_day'
              ? L.dayTicket(fmtDate(new Date()))
              : L.monthTicket}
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
              {activeGoods && (
                <div style={{ margin: '8px 0' }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {activePickKm != null && <span style={badge('#0F172A', '#FACC15')}>Pickup {activePickKm.toFixed(1)} km away</span>}
                    <span style={badge('#1D4ED8')}>Trip {active.km} km</span>
                    <span style={badge('#15803D')}>Net fare ₹{activeFare}</span>
                  </div>
                  <div style={cargoBox}>
                    <div style={cargoTitle}>LOAD DETAILS (CARGO / TONNAGE / COMPANY)</div>
                    {active.stop_text || 'No load details were given. Call the customer to confirm the load.'}
                  </div>
                </div>
              )}
              <p style={{ fontSize: 13, margin: '6px 0' }}><b>Pickup:</b> {active.pickup_text}<br /><b>Drop:</b> {active.drop_text}{active.stop_text && !activeGoods ? <><br /><b>Details:</b> {active.stop_text}</> : null}</p>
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
              const goods = isGoods(o.vehicle || veh);
              const pickKmReal = o.pickup_km != null ? `${Number(o.pickup_km).toFixed(1)} km` : '—';
              return (
                <div key={o.id} style={{ ...box, border: goods ? '3px solid #0F172A' : '2px solid #FACC15', background: '#FFFDF5' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800 }}>🚚 {String(o.vehicle || veh).toUpperCase()}</span>
                    {tipAmt > 0 && <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{tipAmt} Tip</span>}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, margin: '6px 0' }}>₹{earn} <small style={{ fontSize: 14, color: '#64748B', fontWeight: 600 }}>(100% Direct Cash / UPI)</small></div>
                  {goods && (
                    <div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span style={badge('#0F172A', '#FACC15')}>Pickup {pickKmReal}</span>
                        <span style={badge('#1D4ED8')}>Trip {o.km} km</span>
                        <span style={badge('#15803D')}>Net fare ₹{earn}</span>
                      </div>
                      <div style={cargoBox}>
                        <div style={cargoTitle}>LOAD DETAILS (CARGO / TONNAGE / COMPANY)</div>
                        {o.stop_text || 'No load details were given. Call the customer to confirm the load.'}
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: 13.5, margin: '6px 0', lineHeight: 1.4 }}>
                    <div><b>● {pickKm}</b> — <span style={{ color: '#475569' }}>{o.pickup_text}</span></div>
                    <div style={{ marginTop: 6 }}><b>▼ {o.km} km</b> — <span style={{ color: '#475569' }}>{o.drop_text}</span></div>
                    {o.stop_text && !goods && <div style={{ marginTop: 6, color: '#1E3A8A', fontWeight: 700 }}>📦 {o.stop_text}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                    <button type="button" disabled={busy} onClick={() => rideAction('decline', o.id)} style={{ width: 52, height: 48, borderRadius: 999, border: '1.5px solid #CBD5E1', background: '#F8FAFC', fontSize: 20, fontWeight: 900 }}>—</button>
                    <button type="button" disabled={busy} onClick={() => rideAction('accept', o.id)} style={{ flex: 1, height: 48, borderRadius: 999, border: 0, background: '#FACC15', color: '#0F172A', fontSize: 17, fontWeight: 900 }}>Accept</button>
                  </div>
                </div>
              );
            })
          )}
          {curLat && curLon && (
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <LiveMap role="captain" pickup={{ lat: curLat, lon: curLon }} drop={active ? { lat: active.drop_lat, lon: active.drop_lon } : null} driver={driver.online ? { lat: curLat, lon: curLon } : null} />
              <button type="button" onClick={() => setGoToOpen((v) => !v)} style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 10, padding: '9px 18px', borderRadius: 999, border: 0, background: goToActive ? '#16A34A' : '#1D4ED8', color: '#fff', fontWeight: 800, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
                📍 {goToActive ? `Go to: ${goToArea}` : 'Go to Area'}
              </button>
            </div>
          )}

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
          <b>SaaS Platform Access Recharge (0% Commission)</b>
          <div style={{ fontSize: 12.5, color: currentPass ? '#15803D' : '#64748B', fontWeight: 700, marginTop: 4 }}>
            {currentPass ? `✅ Active ${currentPass.kind.toUpperCase()} Platform Pass` : 'Select a Software Access Recharge below to go ON DUTY:'}
          </div>
          {!isCommercial && <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4 }}>⏰ Part-Time Shifts: <b>{shiftInfo.label}</b></div>}
          <div style={{ display: 'grid', gridTemplateColumns: plans.length === 1 ? '1fr' : '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
            {plans.map((p) => {
              const label = p.kind === 'shift' ? `₹${p.baseInr} / Shift` : p.kind === 'day' ? `₹${p.baseInr} / Day` : `₹${p.baseInr} / Mo`;
              const sub = p.kind === 'shift' ? 'Part-Time' : p.kind === 'day' ? 'Full Day' : '30 Days Monthly';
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
              <div style={{ color: '#64748B', fontSize: 11.5 }}>Software Access Fee: ₹{chosen.baseInr} + Payment Gateway (2.4%): ₹{chosen.feeInr} = <b>Total ₹{chosen.totalInr}</b></div>
              <button type="button" disabled={busy} onClick={() => paySelectedPlan(chosen.kind)} style={btn('#16A34A', '#fff')}>Recharge ₹{chosen.totalInr} &amp; Activate →</button>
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


