'use client';

import { useEffect, useRef, useState } from 'react';
import LiveMap from './LiveMap';
import { apiJson, GOODS_VEHICLES, inr, QUICK_PLACES } from './geo';
import { usePlaceSearch } from './hooks';

const PARCEL_TYPES = ['Documents / Keys', 'Food / Tiffin', 'Box / Carton', 'Medicine / Grocery', 'Clothes / Other'];
const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const inp = { width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, marginTop: 6 };

function vehicleForTon(ton) {
  const t = Number(ton);
  if (!isFinite(t) || t <= 0) return '';
  if (t <= 0.5) return 'EECO';
  if (t <= 1) return 'CHHOTA_HATHI';
  if (t <= 2) return 'BOLERO';
  if (t <= 9) return 'MEDIUM_TRUCK';
  if (t <= 28) return 'HEAVY_TRUCK';
  return 'CONTAINER';
}

export default function LogisticsStep({ mode = 'parcel', pickup, onLocate, onBooked }) {
  const [customPickup, setCustomPickup] = useState(null);
  const [pickupBlank, setPickupBlank] = useState(false);
  const basePickup = customPickup || pickup;
  const activePickup = pickupBlank ? { lat: null, lon: null, text: '' } : basePickup;
  const pickupInputRef = useRef(null);

  const pickupSearch = usePlaceSearch(basePickup.lat, basePickup.lon);
  const [pickupEditing, setPickupEditing] = useState(false);
  const [pickupQuery, setPickupQuery] = useState('');

  const search = usePlaceSearch(basePickup.lat, basePickup.lon);
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [searching, setSearching] = useState(false);

  const [house, setHouse] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tonWeight, setTonWeight] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [parcelType, setParcelType] = useState(PARCEL_TYPES[0]);
  const [goodsNote, setGoodsNote] = useState('');
  const [helper, setHelper] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [goodsVeh, setGoodsVeh] = useState('CHHOTA_HATHI');
  const [fromConstruction, setFromConstruction] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [bridgeMsg, setBridgeMsg] = useState('');
  const [bridgeInfo, setBridgeInfo] = useState('');
  const [geoPickupQuery, setGeoPickupQuery] = useState('');
  const [geoPickupName, setGeoPickupName] = useState('');
  const [quote, setQuote] = useState({ data: null, loading: false, error: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const selectedGoods = GOODS_VEHICLES.find((x) => x.id === goodsVeh) || GOODS_VEHICLES[1];
  const isHeavy = mode === 'truck' && selectedGoods.heavy;
  useEffect(() => {
    if (mode !== 'truck') return;
    try {
      const sp = new URLSearchParams(window.location.search);
      setFromConstruction(String(sp.get('source') || '').toLowerCase() === 'construction');
      const oid = String(sp.get('orderId') || '').trim();
      setOrderId(/^[A-Za-z0-9-]{1,64}$/.test(oid) ? oid : '');
      const rawTon = String(sp.get('ton') || sp.get('tons') || '').replace(',', '.');
      const ton = parseFloat(rawTon);
      const hasTon = isFinite(ton) && ton > 0;
      const cargo = String(sp.get('cargo') || sp.get('load') || sp.get('item') || '').trim().slice(0, 160);
      const vehParam = String(sp.get('vehicle') || '').trim().toUpperCase().replace(/[\s-]+/g, '_');

      let veh = '';
      if (vehParam && GOODS_VEHICLES.some((v) => v.id === vehParam)) veh = vehParam;
      else if (hasTon) {
        const byWeight = vehicleForTon(ton);
        if (GOODS_VEHICLES.some((v) => v.id === byWeight)) veh = byWeight;
      }
      if (veh) setGoodsVeh(veh);

      if (hasTon) setTonWeight(String(Math.round(ton * 100) / 100));
      if (cargo || hasTon) {
        const tonText = hasTon ? Math.round(ton * 100) / 100 + ' Ton' : '';
        const note = cargo && tonText && !/ton/i.test(cargo) ? cargo + ' - ' + tonText : cargo || tonText;
        setGoodsNote(note);
      }
    } catch (e) {}
  }, [mode]);

  useEffect(() => {
    if (mode !== 'truck') return undefined;
    let dead = false;
    let sp;
    try { sp = new URLSearchParams(window.location.search); } catch (e) { return undefined; }

    const pName = String(sp.get('pickupName') || '').trim().slice(0, 220);
    const pLat = parseFloat(sp.get('pickupLat'));
    const pLon = parseFloat(sp.get('pickupLon'));
    const hasGeo = isFinite(pLat) && isFinite(pLon) && Math.abs(pLat) <= 90 && Math.abs(pLon) <= 180 && !(pLat === 0 && pLon === 0);
    const wantDropGps = String(sp.get('dropGps') || '') === '1';
    const fromApp = String(sp.get('source') || '').toLowerCase() === 'construction';

    if (hasGeo) {
      setCustomPickup({ lat: pLat, lon: pLon, text: pName || 'Factory / Showroom pickup' });
      setPickupBlank(false);
      setBridgeInfo('Pickup is set to the factory.');
    } else if (pName) {
      setGeoPickupName(pName);
      setGeoPickupQuery(pName);
    }

    if (fromApp) {
      try {
        const b = JSON.parse(localStorage.getItem('morbi_buyer') || '{}') || {};
        const ph = String(b.phone || '').replace(/\D/g, '').slice(-10);
        if (b.name) setReceiverName((cur) => cur || String(b.name));
        if (ph.length === 10) setReceiverPhone((cur) => cur || ph);
      } catch (e) {}
    }

    if (wantDropGps) {
      const applyDrop = (lat, lon, label) => {
        if (dead) return;
        setDrop((cur) => cur || { lat, lon });
        setDropText((cur) => cur || label);
        setBridgeInfo((cur) => (cur ? cur + ' Drop is set to your live location.' : 'Drop is set to your live location.'));
      };
      const fromProfile = () => {
        try {
          const b = JSON.parse(localStorage.getItem('morbi_buyer') || '{}') || {};
          const la = parseFloat(b.lat);
          const lo = parseFloat(b.lon);
          if (isFinite(la) && isFinite(lo)) {
            applyDrop(la, lo, String(b.address || b.city || 'My saved location'));
            return;
          }
        } catch (e) {}
        if (!dead) setBridgeMsg('Allow location access, or search your drop address below.');
      };
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async ({ coords }) => {
            const lat = Number(coords.latitude);
            const lon = Number(coords.longitude);
            let label = 'My live location';
            try {
              const r = await fetch('/api/geo/reverse?lat=' + lat.toFixed(5) + '&lon=' + lon.toFixed(5));
              const j = await r.json();
              const c = j.city || j.town || j.village || '';
              if (c) label = c + ' - My live location';
            } catch (e) {}
            applyDrop(lat, lon, label);
          },
          () => fromProfile(),
          { timeout: 10000, enableHighAccuracy: true }
        );
      } else {
        fromProfile();
      }
    }
    return () => { dead = true; };
  }, [mode]);
  useEffect(() => {
    if (!geoPickupQuery) return undefined;
    pickupSearch.setText(geoPickupQuery);
    const t = setTimeout(() => {
      setGeoPickupQuery('');
      setBridgeMsg('Could not find the factory on the map. Please type the pickup location.');
    }, 12000);
    return () => clearTimeout(t);
  }, [geoPickupQuery]);

  useEffect(() => {
    if (!geoPickupQuery) return;
    const list = Array.isArray(pickupSearch.suggestions) ? pickupSearch.suggestions : [];
    const p = list.find((x) => x && x.lat != null && x.lon != null);
    if (p && !pickupSearch.busy) {
      setCustomPickup({ lat: p.lat, lon: p.lon, text: geoPickupName || p.name });
      setPickupBlank(false);
      setGeoPickupQuery('');
      setPickupEditing(false);
      setBridgeInfo('Pickup is set to the factory.');
      pickupSearch.reset('');
    }
  }, [pickupSearch.suggestions, pickupSearch.busy, geoPickupQuery, geoPickupName]);

  function swapPoints() {
    const hasPickup = activePickup.lat != null;
    if (!hasPickup && !drop) return;
    setBridgeInfo('');
    setBridgeMsg('');
    setSearching(false);
    search.reset('');

    if (hasPickup && drop) {
      const oldPickup = { lat: activePickup.lat, lon: activePickup.lon, text: activePickup.text || 'Current Pickup' };
      setCustomPickup({ lat: drop.lat, lon: drop.lon, text: dropText || 'Pickup Location' });
      setPickupBlank(false);
      setDrop({ lat: oldPickup.lat, lon: oldPickup.lon });
      setDropText(oldPickup.text);
      setPickupEditing(false);
      pickupSearch.reset('');
      return;
    }

    if (hasPickup) {
      setDrop({ lat: activePickup.lat, lon: activePickup.lon });
      setDropText(activePickup.text || 'Current Location');
      setCustomPickup(null);
      setPickupBlank(true);
      setQuote({ data: null, loading: false, error: '' });
      setPickupEditing(true);
      setPickupQuery('');
      pickupSearch.setText('');
      setTimeout(() => { if (pickupInputRef.current) pickupInputRef.current.focus(); }, 60);
      return;
    }

    setCustomPickup({ lat: drop.lat, lon: drop.lon, text: dropText || 'Pickup Location' });
    setPickupBlank(false);
    setPickupEditing(false);
    pickupSearch.reset('');
    setDrop(null);
    setDropText('');
    setQuote({ data: null, loading: false, error: '' });
  }

  useEffect(() => {
    if (!drop || activePickup.lat == null) return;
    const c = new AbortController();
    setQuote({ data: null, loading: true, error: '' });
    apiJson('/api/ride/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pickup: { lat: activePickup.lat, lon: activePickup.lon }, drop, mode, helper: mode === 'truck' && !isHeavy && helper }),
      signal: c.signal
    }, 15000)
      .then((d) => setQuote({ data: d, loading: false, error: '' }))
      .catch((e) => { if (!e.aborted) setQuote({ data: null, loading: false, error: e.message }); });
    return () => c.abort();
  }, [drop, activePickup.lat, activePickup.lon, mode, helper, isHeavy]);

  function pickPickupPlace(p) {
    const label = p.area ? `${p.name}, ${p.area}` : p.name;
    setCustomPickup({ lat: p.lat, lon: p.lon, text: label });
    setPickupBlank(false);
    setPickupEditing(false);
    pickupSearch.reset('');
  }

  function pickPlace(p) {
    const label = p.area ? `${p.name}, ${p.area}` : p.name;
    setDrop({ lat: p.lat, lon: p.lon });
    setDropText(label);
    setSearching(false);
    search.reset('');
  }

  function fillMyContact() {
    try {
      const saved = JSON.parse(localStorage.getItem('govind_rider_contact') || '{}');
      if (saved.name) setReceiverName(saved.name);
      if (saved.phone) setReceiverPhone(saved.phone);
      if (saved.company) setCompanyName(saved.company);
    } catch {}
  }

  const targetVeh = mode === 'parcel' ? 'PARCEL' : goodsVeh;
  const opt = quote.data?.options?.find((o) => o.vehicle === targetVeh);

  async function submitBooking() {
    if (!opt || busy || activePickup.lat == null) return;
    const cleanPhone = receiverPhone.replace(/\D/g, '').slice(-10);
    if (!receiverName.trim() || cleanPhone.length !== 10) {
      return setErr('Please enter valid Contact Name and 10-digit Mobile Number.');
    }
    if (isHeavy && (!companyName.trim() || !tonWeight.trim())) {
      return setErr('For Heavy Truck / Export Container, Factory/Company Name and Load Weight (Ton) are required.');
    }
    if (!agreed) {
      return setErr('Please tick the Legal & Safety Declaration checkbox first.');
    }
    setBusy(true);
    setErr('');
    try {
      try {
        localStorage.setItem('govind_rider_contact', JSON.stringify({ name: receiverName.trim(), phone: cleanPhone, company: companyName.trim() }));
      } catch {}

      const info = mode === 'parcel'
        ? `[PARCEL: ${parcelType}] To: ${receiverName.trim()} (${cleanPhone})${house ? ' • ' + house.trim() : ''}`
        : isHeavy
        ? `[HEAVY GOODS • DIRECT BOOKING] Factory/Firm: ${companyName.trim()} | Weight: ${tonWeight.trim()} Ton | Load: ${goodsNote.trim() || 'Industrial/Export'} | Contact: ${receiverName.trim()} (${cleanPhone})`
        : `[GOODS: ${goodsNote.trim() || 'Local Load'}${helper ? ' + 1 Helper' : ''}] Contact: ${receiverName.trim()} (${cleanPhone})${house ? ' • ' + house.trim() : ''}`;

      const d = await apiJson('/api/ride/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: opt.quoteId,
          payMode: 'UPI',
          pickupText: activePickup.text || 'Current Pickup',
          dropText,
          stopText: (fromConstruction ? '[FROM TILES/CIVIL APP] ' : '') + (orderId ? '[ORDER ' + orderId + '] ' : '') + info
        })
      }, 20000);
      if (!d?.ride) throw new Error('Booking failed. Please try again.');
      onBooked(d.ride);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ height: 200, borderRadius: 16, overflow: 'hidden', border: '1.5px solid #CBD5E1', marginBottom: 12 }}>
        <LiveMap
          role="rider"
          pickup={activePickup.lat != null ? { lat: activePickup.lat, lng: activePickup.lon } : null}
          drop={drop ? { lat: drop.lat, lng: drop.lon } : null}
          routeCoords={quote.data?.coords || []}
        />
      </div>

      <div style={{ ...box, background: mode === 'parcel' ? '#FEFCE8' : '#EFF6FF', borderColor: mode === 'parcel' ? '#FDE047' : '#BFDBFE' }}>
        <b style={{ fontSize: 16 }}>{mode === 'parcel' ? '📦 Send Local Parcel (2-Wheeler)' : '🚚 Mini Goods, Heavy Truck & Export Container'}</b>
        <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
          {mode === 'parcel'
            ? 'Doorstep pickup & delivery up to 60 km • 0% Commission'
            : 'Instant fare and direct booking for every vehicle, from Eeco to Heavy 16–42 Ton and Export Container'}
        </div>
      </div>

      <div style={box}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 56px', columnGap: 8 }}>
          <div style={{ gridColumn: 1, gridRow: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <small style={{ fontWeight: 800, color: '#16A34A' }}>● PICKUP / LOADING POINT</small>
              <button type="button" onClick={() => { setCustomPickup(null); setPickupBlank(false); setPickupEditing(false); onLocate(); }} style={{ border: 0, background: 'none', color: '#2563EB', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>◎ Use GPS</button>
            </div>
            {bridgeInfo ? <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: '#15803D' }}>{bridgeInfo}</div> : null}
            {bridgeMsg ? <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: '#B45309' }}>{bridgeMsg}</div> : null}
            <input
              ref={pickupInputRef}
              value={pickupEditing ? pickupQuery : (activePickup.text || 'Detecting location…')}
              onFocus={() => { setPickupEditing(true); setPickupQuery(activePickup.text || ''); pickupSearch.setText(''); }}
              onChange={(e) => { setPickupEditing(true); setPickupQuery(e.target.value); pickupSearch.setText(e.target.value); }}
              placeholder="Type pickup city, GIDC, or landmark…"
              style={{ ...inp, fontWeight: 700 }}
            />

            {pickupEditing && (
              <div style={{ marginTop: 8, maxHeight: 200, overflowY: 'auto', border: '1px solid #E2E8F0', borderRadius: 10 }}>
                {pickupSearch.busy && <div style={{ padding: 10, fontSize: 12.5, color: '#64748B' }}>Searching Ola Maps…</div>}
                {(pickupSearch.suggestions.length ? pickupSearch.suggestions : QUICK_PLACES).map((p, i) => (
                  <button key={i} type="button" onClick={() => pickPickupPlace(p)} style={{ width: '100%', textAlign: 'left', padding: '9px 12px', border: 0, borderBottom: '1px solid #F1F5F9', background: '#fff', cursor: 'pointer' }}>
                    <b style={{ fontSize: 13.5, display: 'block' }}>{p.name}</b>
                    <small style={{ color: '#64748B' }}>{p.area || p.label}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div style={{ gridColumn: 1, gridRow: 2, minWidth: 0, marginTop: 10, paddingTop: 10, borderTop: '1px solid #E2E8F0' }}>
            <small style={{ fontWeight: 800, color: '#DC2626' }}>▼ DROP / UNLOADING DESTINATION</small>
            <input
              value={searching ? search.text : dropText}
              onFocus={() => { setSearching(true); search.setText(dropText); }}
              onChange={(e) => { setSearching(true); search.setText(e.target.value); }}
              placeholder={mode === 'parcel' ? 'Search receiver address or landmark…' : 'Search Morbi GIDC, Mundra Port, city, or address…'}
              style={inp}
            />

            {searching && (
              <div style={{ marginTop: 8, maxHeight: 210, overflowY: 'auto', border: '1px solid #E2E8F0', borderRadius: 10 }}>
                {search.busy && <div style={{ padding: 10, fontSize: 12.5, color: '#64748B' }}>Searching Ola Maps…</div>}
                {(search.suggestions.length ? search.suggestions : QUICK_PLACES).map((p, i) => (
                  <button key={i} type="button" onClick={() => pickPlace(p)} style={{ width: '100%', textAlign: 'left', padding: '9px 12px', border: 0, borderBottom: '1px solid #F1F5F9', background: '#fff', cursor: 'pointer' }}>
                    <b style={{ fontSize: 13.5, display: 'block' }}>{p.name}</b>
                    <small style={{ color: '#64748B' }}>{p.area || p.label}{p.km != null ? ` • ${p.km} km` : ''}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div style={{ gridColumn: 2, gridRow: '1 / span 2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <div style={{ width: 0, flex: 1, borderLeft: '2px dotted #CBD5E1' }} />
            <button
              type="button"
              onClick={swapPoints}
              disabled={activePickup.lat == null && !drop}
              aria-label="Swap pickup and drop"
              title="Swap pickup and drop"
              style={{ width: 50, height: 50, flexShrink: 0, borderRadius: '50%', border: '2px solid #0F172A', background: '#FACC15', color: '#0F172A', fontWeight: 900, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1, padding: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.18)', opacity: activePickup.lat == null && !drop ? 0.5 : 1 }}
            >
              <span style={{ fontSize: 20 }}>⇅</span>
              <span style={{ fontSize: 9.5 }}>Swap</span>
            </button>
            <div style={{ width: 0, flex: 1, borderLeft: '2px dotted #CBD5E1' }} />
          </div>
        </div>
      </div>
      {mode === 'truck' && (
        <div style={box}>
          <b style={{ fontSize: 14 }}>Select Vehicle / Truck Size</b>
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            {GOODS_VEHICLES.map((v) => {
              const vOpt = quote.data?.options?.find((o) => o.vehicle === v.id);
              const isSel = goodsVeh === v.id;
              return (
                <button key={v.id} type="button" onClick={() => setGoodsVeh(v.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 11, borderRadius: 12, border: isSel ? '2px solid #0F172A' : '1.5px solid #E2E8F0', background: isSel ? '#FEFCE8' : '#fff', textAlign: 'left', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{v.icon}</span>
                    <div>
                      <b style={{ fontSize: 13.5 }}>{v.label}</b>{' '}
                      <span style={{ fontSize: 9.5, background: v.heavy ? '#DBEAFE' : '#DCFCE7', color: v.heavy ? '#1E40AF' : '#15803D', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>{v.badge}</span>
                      <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{v.cap}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <b style={{ fontSize: 16 }}>{vOpt ? inr(vOpt.fare) : '—'}</b>
                  </div>
                </button>
              );
            })}
          </div>

          {!isHeavy ? (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={helper} onChange={(e) => setHelper(e.target.checked)} />
              💪 Add 1 Loading / Unloading Helper (+₹200)
            </label>
          ) : null}
        </div>
      )}

      <div style={box}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <b style={{ fontSize: 14 }}>{isHeavy ? 'Factory / Shipper Verification Details' : 'Receiver Contact Details'}</b>
          <button type="button" onClick={fillMyContact} style={{ border: 0, background: 'none', color: '#2563EB', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>✓ Use my contact</button>
        </div>

        {isHeavy && (
          <>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Factory / Company / Trader Name *" style={inp} />
            <input value={tonWeight} onChange={(e) => setTonWeight(e.target.value)} placeholder="Exact Load Weight in Tons (e.g. 26 or 28) *" inputMode="decimal" style={inp} />
          </>
        )}

        <input value={house} onChange={(e) => setHouse(e.target.value)} placeholder="Plot / Gate / Shop No. (optional)" style={inp} />
        <input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="Contact Person Name *" style={inp} />
        <input value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="10-Digit Mobile Number *" inputMode="tel" maxLength={10} style={inp} />

        {mode === 'parcel' ? (
          <div style={{ marginTop: 10 }}>
            <small style={{ fontWeight: 700, color: '#475569' }}>Package Type:</small>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {PARCEL_TYPES.map((t) => (
                <button key={t} type="button" onClick={() => setParcelType(t)} style={{ padding: '6px 10px', borderRadius: 99, border: parcelType === t ? '2px solid #0F172A' : '1px solid #CBD5E1', background: parcelType === t ? '#FACC15' : '#F8FAFC', fontSize: 12, fontWeight: 700 }}>{t}</button>
              ))}
            </div>
          </div>
        ) : (
          <input value={goodsNote} onChange={(e) => setGoodsNote(e.target.value)} placeholder="Material details (e.g., Ceramic Tiles, Pallets, Machinery) *" style={inp} />
        )}
      </div>

      <div style={{ ...box, background: '#F8FAFC' }}>
        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#334155', cursor: 'pointer', lineHeight: 1.4 }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} />
          <span>
            {mode === 'parcel'
              ? 'I confirm this parcel contains NO illegal, flammable, cash, jewelry, or prohibited items. Govind is only a SaaS software platform connecting independent captains.'
              : 'I confirm NO illegal/overloaded/hazardous goods are shipped, E-Way Bill/GST invoice is valid, and NO passengers will travel in goods vehicles. Owner/Captain is solely responsible for transit & road safety.'}
          </span>
        </label>
      </div>

      {quote.error && <p style={{ color: '#B91C1C', fontSize: 13 }}>{quote.error}</p>}
      {drop && quote.data && !quote.loading && !opt && <p style={{ color: '#B91C1C', fontSize: 13 }}>This vehicle is not available for this trip right now ({quote.data.km} km). Please choose another vehicle or a nearer drop point.</p>}
      {err && <p style={{ color: '#B91C1C', fontSize: 13 }}>{err}</p>}

      {drop && (
        <>
          <button type="button" disabled={busy || quote.loading || !opt} onClick={submitBooking} style={{ width: '100%', padding: 15, borderRadius: 14, border: 0, background: '#FACC15', color: '#0F172A', fontWeight: 900, fontSize: 15.5, opacity: busy || quote.loading || !opt ? 0.6 : 1, cursor: 'pointer' }}>
            {quote.loading
              ? 'Calculating Route & Fare…'
              : busy
              ? 'Connecting…'
              : opt
              ? `Book ${mode === 'parcel' ? '2-Wheeler Parcel' : selectedGoods.label} • ${inr(opt.fare)} (${quote.data.km} km)`
              : activePickup.lat == null
              ? 'Select Pickup Location'
              : 'Select Destination'}
          </button>
          <p style={{ fontSize: 11.5, color: '#64748B', textAlign: 'center', margin: '8px 0 0' }}>
            Read full safety &amp; zero-liability rules:{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: 800, textDecoration: 'underline' }}>
              Terms &amp; Conditions (PDF)
            </a>
          </p>
        </>
      )}
    </div>
  );
}
