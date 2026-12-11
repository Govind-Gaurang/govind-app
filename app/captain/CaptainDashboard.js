'use client';

import { useCallback, useEffect, useState } from 'react';
import { capApi } from '../../lib/partner/client';
import LiveMap from '../rider/LiveMap';

const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const btn = (bg = '#0F172A', col = '#FACC15') => ({ width: '100%', padding: 13, borderRadius: 12, border: 0, background: bg, color: col, fontWeight: 800, fontSize: 14.5, marginTop: 8 });

const fmtDate = (d) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);

function CaptainQr({ upi, name, amount }) {
  const [src, setSrc] = useState('');
  const link = 'upi:' + '//pay?pa=' + encodeURIComponent(upi).replace('%40', '@') + '&pn=' + encodeURIComponent(name || 'GovindCaptain') + '&am=' + Number(amount).toFixed(2) + '&cu=INR';
  useEffect(() => {
    import('qrcode').then((m) => (m.default || m).toDataURL(link, { width: 200, margin: 1 })).then(setSrc).catch(() => {});
  }, [link]);
  return src ? <img src={src} alt="Collect UPI QR" width={180} height={180} style={{ display: 'block', margin: '8px auto' }} /> : null;
}

export default function CaptainDashboard({ driver, gps, onRefresh, onEditSetup }) {
  const [planData, setPlanData] = useState(null);
  const [selectedKind, setSelectedKind] = useState('topup');
  const [ticket, setTicket] = useState(null);
  const [active, setActive] = useState(null);
  const [offers, setOffers] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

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

  return (
    <div style={{ padding: '4px 0' }}>
      {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: 12, fontSize: 13 }}>{err}</p>}

      {ticket && (
        <div style={{ ...box, border: '2px solid #16A34A', background: '#F0FDF4' }}>
          <b style={{ fontSize: 17, color: '#15803D' }}>🎫 અભિનંદન! (Congratulations!)</b>
          <p style={{ fontSize: 13.5, margin: '6px 0', color: '#0F172A' }}>
            {ticket.result === 'pass_day'
              ? `આજની તારીખ (${fmtDate(new Date())}) રાત્રે 12:00 વાગ્યા સુધી તમારી 0% કમિશન સેવા શરૂ થઈ ગઈ છે!`
              : ticket.result === 'pass_month'
              ? `30 દિવસ સુધી તમારી 0% કમિશન સેવા શરૂ થઈ ગઈ છે!`
              : `₹${Math.round(Number(ticket.base_paise) / 100)} તમારા વૉલેટમાં જમા થઈ ગયા છે (7% કમિશન).`}
          </p>
          <button type="button" onClick={() => setTicket(null)} style={{ ...btn('#16A34A', '#fff'), padding: 8, fontSize: 12.5 }}>OK</button>
        </div>
      )}

      {currentPass && !ticket && (
        <div style={{ ...box, borderColor: '#16A34A', background: '#F0FDF4' }}>
          <b style={{ color: '#15803D', fontSize: 14 }}>🎫 0% Commission {currentPass.kind === 'day' ? 'Day Pass' : 'Month Pass'} Active</b>
          <br /><small style={{ color: '#166534' }}>Valid until {currentPass.kind === 'day' ? `12:00 Midnight (${fmtDate(new Date())})` : fmtDate(new Date(currentPass.ends_at))}</small>
        </div>
      )}

      <div style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontSize: 16 }}>{driver.full_name || 'Govind Captain'}</b>
          <br /><small style={{ color: '#64748B' }}>{veh.toUpperCase()} • {driver.vehicle_number} • Ref: <b>{driver.referral_code}</b></small>
        </div>
        <button type="button" disabled={busy} onClick={toggleOnline} style={{ padding: '12px 18px', borderRadius: 999, border: 0, background: driver.online ? '#16A34A' : '#DC2626', color: '#fff', fontWeight: 900, fontSize: 13 }}>
          {driver.online ? '🟢 ONLINE' : '🔴 GO ONLINE'}
        </button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <LiveMap pickup={{ lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 }} drop={active ? { lat: active.drop_lat, lon: active.drop_lon } : null} driver={driver.online ? { lat: gps.lat || 21.7565, lon: gps.lon || 72.1445 } : null} />
      </div>
      <div style={box}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <b>Wallet: ₹{walletInr} • {currentPass ? '0% Pass Active' : '7% Comm. Mode'}</b>
          <small style={{ color: '#15803D', fontWeight: 700 }}>Rides: {driver.completed_rides || 0}</small>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
          {plans.map((p) => {
            const label = p.kind === 'day' ? `₹${p.baseInr} / Day` : p.kind === 'month' ? `₹${p.baseInr} / Mo` : '+₹100';
            const sub = p.kind === 'topup' ? '7% Wallet' : '0% Pass';
            const isSel = selectedKind === p.kind && !p.locked;
            return (
              <button key={p.kind} type="button" disabled={p.locked || busy} onClick={() => setSelectedKind(p.kind)} style={{ padding: 10, borderRadius: 10, border: isSel ? '2px solid #0F172A' : '1.5px solid #CBD5E1', background: p.locked ? '#F1F5F9' : isSel ? '#FEFCE8' : '#fff', opacity: p.locked ? 0.45 : 1, fontWeight: 800, fontSize: 12, cursor: p.locked ? 'not-allowed' : 'pointer' }}>
                {p.locked ? '🔒 ' : ''}{label}<br /><small>{sub}</small>
              </button>
            );
          })}
        </div>

        {chosen && !chosen.locked && (
          <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 12.5 }}>
            {chosen.kind === 'topup' ? (
              <p style={{ margin: '0 0 6px', color: '#334155' }}>વૉલેટમાં <b>₹100</b> જમા કરાવો — દરેક રાઇડ પૂરી થતા <b>7% કમિશન</b> ઑટોમેટિક આમાંથી કપાતું જશે, અને ગ્રાહક પાસેથી મળતા પૂરા પૈસા તમારા!</p>
            ) : chosen.kind === 'day' ? (
              <p style={{ margin: '0 0 6px', color: '#334155' }}>આજની તારીખ (<b>{fmtDate(new Date())}</b>) રાત્રે <b>12:00 વાગ્યા</b> સુધી 0% કમિશન સેવા (તારીખ બદલાતા પાસ પૂરો થશે).</p>
            ) : (
              <p style={{ margin: '0 0 6px', color: '#334155' }}>આજથી <b>30 દિવસ</b> સુધી 0% કમિશન સેવા.</p>
            )}
            <div style={{ color: '#64748B', fontSize: 11.5 }}>Plan: ₹{chosen.baseInr} + Gateway Fee (2.4%): ₹{chosen.feeInr} = <b>Total ₹{chosen.totalInr}</b></div>
            <button type="button" disabled={busy} onClick={() => paySelectedPlan(chosen.kind)} style={btn('#16A34A', '#fff')}>
              Pay ₹{chosen.totalInr} & Activate →
            </button>
          </div>
        )}
        <button type="button" onClick={onEditSetup} style={{ marginTop: 8, border: 0, background: 'none', color: '#2563EB', fontSize: 12, fontWeight: 700 }}>Edit UPI / Documents →</button>
      </div>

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
        <div style={box}>
          <b style={{ fontSize: 15 }}>{driver.online ? 'Searching for nearby rides…' : 'You are Offline'}</b>
          {offers.map((o) => {
            const tipAmt = Math.round(Number(o.tip_paise || 0) / 100);
            const earn = Math.round((Number(o.fare_paise) + Number(o.tip_paise || 0)) / 100);
            const pickKm = o.pickup_km != null ? `${Number(o.pickup_km).toFixed(1)} km away` : '';
            return (
              <div key={o.id} style={{ border: '2px solid #FACC15', borderRadius: 14, padding: 12, marginTop: 10, background: '#FEFCE8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b style={{ fontSize: 17 }}>New Ride • ₹{earn} ({o.km} km)</b>
                  {pickKm && <span style={{ background: '#0F172A', color: '#FACC15', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>📍 {pickKm}</span>}
                </div>
                {tipAmt > 0 && <div style={{ display: 'inline-block', marginTop: 4, background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: 99, fontSize: 11.5, fontWeight: 800 }}>🎁 +₹{tipAmt} Customer Tip Included!</div>}
                <p style={{ fontSize: 13, margin: '6px 0' }}>{o.pickup_text} → {o.drop_text}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" disabled={busy} onClick={() => rideAction('decline', o.id)} style={{ ...btn('#FEE2E2', '#B91C1C'), flex: 1 }}>Ignore</button>
                  <button type="button" disabled={busy} onClick={() => rideAction('accept', o.id)} style={{ ...btn('#16A34A', '#fff'), flex: 2 }}>✅ Accept Ride</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
