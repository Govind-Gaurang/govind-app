'use client';

import { useCallback, useEffect, useState } from 'react';
import { capApi } from '../../lib/partner/client';
import LiveMap from '../rider/LiveMap';

const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 13, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 14.5, marginTop: 8, cursor: 'pointer' });
const fmtDate = (d) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);

const DASH_TXT = {
  gu: {
    congrats: '🎫 અભિનંદન!',
    dayTicket: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી તમારી 0% કમિશન સેવા શરૂ થઈ ગઈ છે!`,
    monthTicket: '30 દિવસ સુધી તમારી 0% કમિશન સેવા શરૂ થઈ ગઈ છે!',
    walletTicket: (amt) => `₹${amt} તમારા વૉલેટમાં જમા થઈ ગયા છે (7% કમિશન).`,
    topupHint: 'વૉલેટમાં ₹100 જમા કરાવો — દરેક રાઇડ પૂરી થતા 7% કમિશન ઑટોમેટિક આમાંથી કપાતું જશે, અને ગ્રાહક પાસેથી મળતા પૂરા પૈસા તમારા!',
    dayHint: (dt) => `આજની તારીખ (${dt}) રાત્રે 12:00 વાગ્યા સુધી 0% કમિશન સેવા.`,
    monthHint: 'આજથી 30 દિવસ સુધી 0% કમિશન સેવા.'
  },
  hi: {
    congrats: '🎫 बधाई हो!',
    dayTicket: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक आपकी 0% कमीशन सेवा शुरू हो गई है!`,
    monthTicket: '30 दिनों तक आपकी 0% कमीशन सेवा शुरू हो गई है!',
    walletTicket: (amt) => `₹${amt} आपके वॉलेट में जमा हो गए हैं (7% कमीशन)।`,
    topupHint: 'वॉलेट में ₹100 जमा करें — हर राइड पूरी होने पर 7% कमीशन अपने आप कटता जाएगा, और ग्राहक से मिलने वाले पूरे पैसे आपके!',
    dayHint: (dt) => `आज की तारीख (${dt}) रात 12:00 बजे तक 0% कमीशन सेवा।`,
    monthHint: 'आज से 30 दिनों तक 0% कमीशन सेवा।'
  },
  en: {
    congrats: '🎫 Congratulations!',
    dayTicket: (dt) => `Your 0% Commission Pass is active until 12:00 Midnight today (${dt})!`,
    monthTicket: 'Your 0% Commission Pass is active for 30 days!',
    walletTicket: (amt) => `₹${amt} added to your wallet (7% commission mode).`,
    topupHint: 'Add ₹100 to Wallet — 7% commission is auto-deducted after each ride, and 100% of customer fare stays with you!',
    dayHint: (dt) => `0% Commission Pass valid until 12:00 Midnight today (${dt}).`,
    monthHint: '0% Commission Pass valid for 30 days from today.'
  }
};

function CaptainQr({ upi, name, amount }) {
  const [src, setSrc] = useState('');
  const link = 'upi:' + '//pay?pa=' + encodeURIComponent(upi).replace('%40', '@') + '&pn=' + encodeURIComponent(name || 'GovindCaptain') + '&am=' + Number(amount).toFixed(2) + '&cu=INR';
  useEffect(() => {
    import('qrcode').then((m) => (m.default || m).toDataURL(link, { width: 200, margin: 1 })).then(setSrc).catch(() => {});
  }, [link]);
  return src ? <img src={src} alt="Collect UPI QR" width={180} height={180} style={{ display: 'block', margin: '8px auto' }} /> : null;
}

export default function CaptainDashboard({ driver, gps, onRefresh, onEditSetup }) {
  const [tab, setTab] = useState('home');
  const [planData, setPlanData] = useState(null);
  const [selectedKind, setSelectedKind] = useState('topup');
  const [ticket, setTicket] = useState(null);
  const [active, setActive] = useState(null);
  const [offers, setOffers] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [goToOpen, setGoToOpen] = useState(false);
  const [goToArea, setGoToArea] = useState('');
  const [goToActive, setGoToActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const L = DASH_TXT[driver?.lang] || DASH_TXT.en;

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
      capApi('/api/partner/rides').then((d) => {
        if (off) return;
        setActive(d.active || null);
        setOffers(Array.isArray(d.offers) ? d.offers : []);
      }).catch(() => {});
    };
    poll();
    const t = setInterval(poll, 4000);
    return () => { off = true; clearInterval(t); };
  }, [driver?.online]);

  async function toggleOnline() {
    setBusy(true); setErr('');
    try {
      await capApi('/api/partner/online', {
        method: 'POST',
        body: JSON.stringify({ online: !driver.online, lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 })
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
          name: 'Govind Captain',
          description: `${kind.toUpperCase()} (Incl. 2.4% Gateway Fee)`,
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
      if (action === 'complete') { setShowQr(false); setPinInput(''); await onRefresh(); }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const veh = driver?.vehicle_type || 'bike';
  const fallbackPlans = [
    { kind: 'day', baseInr: veh === 'cab' ? 69 : veh === 'auto' ? 39 : 25, feeInr: veh === 'cab' ? 1.66 : veh === 'auto' ? 0.94 : 0.60, totalInr: veh === 'cab' ? 70.66 : veh === 'auto' ? 39.94 : 25.60, locked: false },
    { kind: 'month', baseInr: veh === 'cab' ? 1199 : veh === 'auto' ? 799 : 499, feeInr: veh === 'cab' ? 28.78 : veh === 'auto' ? 19.18 : 11.98, totalInr: veh === 'cab' ? 1227.78 : veh === 'auto' ? 818.18 : 510.98, locked: false },
    { kind: 'topup', baseInr: 100, feeInr: 2.40, totalInr: 102.40, locked: false }
  ];
  const plans = planData?.plans || fallbackPlans;
  const currentPass = planData?.current || null;
  const chosen = plans.find((p) => p.kind === selectedKind) || plans[2];
  const walletInr = planData?.walletInr ?? Math.round((Number(driver?.wallet_paise) || 0) / 100);
  const activeFare = active ? Math.round((Number(active.fare_paise) + Number(active.tip_paise || 0)) / 100) : 0;
  const activeTip = active ? Math.round(Number(active.tip_paise || 0) / 100) : 0;
  const filteredOffers = goToActive && goToArea.trim()
    ? offers.filter((o) => String(o.drop_text || '').toLowerCase().includes(goToArea.trim().toLowerCase()))
    : offers;

  return (
    <div style={{ padding: '4px 0 64px' }}>
      {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err}</p>}

      <div style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px' }}>
        <div>
          <small style={{ color: '#64748B', fontWeight: 700 }}>Today&apos;s Earnings</small>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#0F172A' }}>₹{walletInr}</div>
        </div>
        <button type="button" disabled={busy} onClick={toggleOnline} style={{ padding: '10px 18px', borderRadius: 999, border: '2px solid ' + (driver.online ? '#16A34A' : '#CBD5E1'), background: driver.online ? '#16A34A' : '#F1F5F9', color: driver.online ? '#fff' : '#475569', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
          {driver.online ? '🟢 ON DUTY' : '⚪ OFF DUTY'}
        </button>
      </div>

      {ticket && (
        <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
          <b style={{ fontSize: 16, color: '#15803D' }}>{L.congrats}</b>
          <p style={{ fontSize: 13, margin: '6px 0', color: '#0F172A' }}>
            {ticket.result === 'pass_day'
              ? L.dayTicket(fmtDate(new Date()))
              : ticket.result === 'pass_month'
              ? L.monthTicket
              : L.walletTicket(Math.round(Number(ticket.base_paise) / 100))}
          </p>
          <button type="button" onClick={() => setTicket(null)} style={{ ...btn('#16A34A', '#fff'), padding: 8, fontSize: 12 }}>OK</button>
        </div>
      )}

      {tab === 'home' && (
        <>
          {active ? (
            <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
              <b style={{ fontSize: 16, color: '#15803D' }}>Active Ride ({active.status.toUpperCase()}) • ₹{activeFare}</b>
              {activeTip > 0 && <span style={{ marginLeft: 8, background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{activeTip} Tip</span>}
              <p style={{ fontSize: 13, margin: '6px 0' }}><b>Pickup:</b> {active.pickup_text}<br /><b>Drop:</b> {active.drop_text}</p>
              {active.status === 'accepted' && <button type="button" disabled={busy} onClick={() => rideAction('arrived', active.id)} style={btn('#2563EB', '#fff')}>📍 Arrived at Pickup</button>}
              {['accepted', 'arrived'].includes(active.status) && (
                <div style={{ marginTop: 10 }}>
                  <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Ask Customer 4-Digit PIN" inputMode="numeric" maxLength={4} style={{ width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10, border: '1.5px solid #0F172A', fontSize: 18, fontWeight: 800, textAlign: 'center', letterSpacing: 6 }} />
                  <button type="button" disabled={busy} onClick={() => rideAction('start', active.id, { pin: pinInput })} style={btn('#16A34A', '#fff')}>Verify PIN & Start Ride</button>
                </div>
              )}
              {active.status === 'started' && (
                <div style={{ marginTop: 10 }}>
                  {showQr && driver.upi_id && <CaptainQr upi={driver.upi_id} name={driver.full_name} amount={activeFare} />}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" disabled={busy} onClick={() => rideAction('complete', active.id, { payMode: 'cash' })} style={{ ...btn('#16A34A', '#fff'), flex: 1 }}>💵 Cash Collected</button>
                    <button type="button" disabled={busy} onClick={() => setShowQr((v) => !v)} style={{ ...btn('#0F172A', '#FACC15'), flex: 1 }}>📱 {showQr ? 'Hide QR' : 'Show UPI QR'}</button>
                  </div>
                  {showQr && <button type="button" disabled={busy} onClick={() => rideAction('complete', active.id, { payMode: 'upi' })} style={btn('#2563EB', '#fff')}>✅ UPI Payment Received • Finish</button>}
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
                    <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800 }}>🏍️ {veh.toUpperCase()}</span>
                    {tipAmt > 0 && <span style={{ background: '#16A34A', color: '#fff', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>🎁 +₹{tipAmt} Tip</span>}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, margin: '6px 0' }}>₹{earn} <small style={{ fontSize: 14, color: '#64748B', fontWeight: 600 }}>(Cash / UPI)</small></div>
                  <div style={{ fontSize: 13.5, margin: '6px 0', lineHeight: 1.4 }}>
                    <div><b>● {pickKm}</b> — <span style={{ color: '#475569' }}>{o.pickup_text}</span></div>
                    <div style={{ marginTop: 6 }}><b>▼ {o.km} km</b> — <span style={{ color: '#475569' }}>{o.drop_text}</span></div>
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
            <LiveMap pickup={{ lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 }} drop={active ? { lat: active.drop_lat, lon: active.drop_lon } : null} driver={driver.online ? { lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 } : null} />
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
          <b>Active Plan: {currentPass ? `0% ${currentPass.kind.toUpperCase()} Pass` : '7% Commission Wallet'}</b>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
            {plans.map((p) => {
              const label = p.kind === 'day' ? `₹${p.baseInr} / Day` : p.kind === 'month' ? `₹${p.baseInr} / Mo` : '+₹100';
              const sub = p.kind === 'topup' ? '7% Wallet' : '0% Pass';
              const isSel = selectedKind === p.kind && !p.locked;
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
                {chosen.kind === 'topup' ? L.topupHint : chosen.kind === 'day' ? L.dayHint(fmtDate(new Date())) : L.monthHint}
              </p>
              <div style={{ color: '#64748B', fontSize: 11.5 }}>Plan: ₹{chosen.baseInr} + Gateway Fee (2.4%): ₹{chosen.feeInr} = <b>Total ₹{chosen.totalInr}</b></div>
              <button type="button" disabled={busy} onClick={() => paySelectedPlan(chosen.kind)} style={btn('#16A34A', '#fff')}>Pay ₹{chosen.totalInr} & Activate →</button>
            </div>
          )}
          <button type="button" onClick={onEditSetup} style={{ marginTop: 10, border: 0, background: 'none', color: '#2563EB', fontSize: 12.5, fontWeight: 700 }}>Edit UPI / Documents →</button>
        </div>
      )}

      {tab === 'refer' && (
        <div style={box}>
          <b>🎁 Refer & Earn ₹49 Bonus</b>
          <p style={{ fontSize: 13.5, color: '#475569' }}>Share your referral code <b>{driver.referral_code}</b> with fellow captains across India. Earn ₹49 when they complete 100 rides!</p>
        </div>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: '#fff', borderTop: '1px solid #E2E8F0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', padding: '8px 4px', zIndex: 40 }}>
        {[['home', '🏠', 'Home'], ['money', '💰', 'Pass/Wallet'], ['refer', '🎁', 'Referral'], ['home', '📋', `Orders (${offers.length})`]].map(([id, ic, lb], i) => (
          <button key={i} type="button" onClick={() => setTab(id)} style={{ border: 0, background: 'none', fontWeight: tab === id && i !== 3 ? 900 : 600, fontSize: 11.5, color: tab === id && i !== 3 ? '#0F172A' : '#64748B' }}>
            <div style={{ fontSize: 18 }}>{ic}</div>{lb}
          </button>
        ))}
      </nav>
    </div>
  );
}
