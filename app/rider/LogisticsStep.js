'use client';

import { useEffect, useState } from 'react';
import LiveMap from './LiveMap';
import { apiJson, GOODS_VEHICLES, inr, QUICK_PLACES } from './geo';
import { usePlaceSearch } from './hooks';

const PARCEL_TYPES = ['Documents / Keys', 'Food / Tiffin', 'Box / Carton', 'Medicine / Grocery', 'Clothes / Other'];
const box = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid #E2E8F0', marginBottom: 12 };
const inp = { width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, marginTop: 6 };

export default function LogisticsStep({ mode = 'parcel', pickup, onLocate, onBooked }) {
  const search = usePlaceSearch(pickup.lat, pickup.lon);
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [searching, setSearching] = useState(false);

  const [house, setHouse] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [parcelType, setParcelType] = useState(PARCEL_TYPES[0]);
  const [goodsNote, setGoodsNote] = useState('');
  const [helper, setHelper] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [goodsVeh, setGoodsVeh] = useState('CHHOTA_HATHI');
  const [quote, setQuote] = useState({ data: null, loading: false, error: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!drop || pickup.lat == null) return;
    const c = new AbortController();
    setQuote({ data: null, loading: true, error: '' });
    apiJson('/api/ride/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pickup: { lat: pickup.lat, lon: pickup.lon }, drop, mode, helper: mode === 'truck' && helper }),
      signal: c.signal
    }, 15000)
      .then((d) => setQuote({ data: d, loading: false, error: '' }))
      .catch((e) => { if (!e.aborted) setQuote({ data: null, loading: false, error: e.message }); });
    return () => c.abort();
  }, [drop, pickup.lat, pickup.lon, mode, helper]);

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
    } catch {}
  }

  const targetVeh = mode === 'parcel' ? 'PARCEL' : goodsVeh;
  const opt = quote.data?.options?.find((o) => o.vehicle === targetVeh);

  async function submitBooking() {
    if (!opt || busy) return;
    const cleanPhone = receiverPhone.replace(/\D/g, '').slice(-10);
    if (!receiverName.trim() || cleanPhone.length !== 10) {
      return setErr('Please enter valid Receiver Name and 10-digit Phone Number.');
    }
    if (!agreed) {
      return setErr('Please tick the Legal & Safety Declaration checkbox first.');
    }
    setBusy(true);
    setErr('');
    try {
      try { localStorage.setItem('govind_rider_contact', JSON.stringify({ name: receiverName.trim(), phone: cleanPhone })); } catch {}
      const info = mode === 'parcel'
        ? `[PARCEL: ${parcelType}] To: ${receiverName.trim()} (${cleanPhone})${house ? ' • ' + house.trim() : ''}`
        : `[GOODS: ${goodsNote.trim() || 'Commercial/Household Load'}${helper ? ' + 1 Helper' : ''}] Contact: ${receiverName.trim()} (${cleanPhone})${house ? ' • ' + house.trim() : ''}`;

      const d = await apiJson('/api/ride/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: opt.quoteId,
          payMode: 'UPI',
          pickupText: pickup.text || 'Current Pickup',
          dropText,
          stopText: info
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
      <div style={{ height: 210, borderRadius: 16, overflow: 'hidden', border: '1.5px solid #CBD5E1', marginBottom: 12 }}>
        <LiveMap
          role="rider"
          pickup={pickup.lat != null ? { lat: pickup.lat, lng: pickup.lon } : null}
          drop={drop ? { lat: drop.lat, lng: drop.lon } : null}
          routeCoords={quote.data?.coords || []}
        />
      </div>

      <div style={{ ...box, background: mode === 'parcel' ? '#FEFCE8' : '#EFF6FF', borderColor: mode === 'parcel' ? '#FDE047' : '#BFDBFE' }}>
        <b style={{ fontSize: 16 }}>{mode === 'parcel' ? '📦 Send Local Parcel (2-Wheeler)' : '🚚 Book Eeco / Chhota Hathi / Truck'}</b>
        <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
          {mode === 'parcel' ? 'Fast doorstep pickup & delivery up to 60 km • Direct Cash/UPI to Captain' : 'Local (0–50 km) & All-India Intercity (up to 1,000 km) • 0% Commission'}
        </div>
      </div>

      <div style={box}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <small style={{ fontWeight: 800, color: '#16A34A' }}>● PICKUP LOCATION</small>
          <button type="button" onClick={onLocate} style={{ border: 0, background: 'none', color: '#2563EB', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>◎ Use GPS</button>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}>{pickup.text || 'Detecting location…'}</div>

        <hr style={{ border: 0, borderTop: '1px solid #E2E8F0', margin: '10px 0' }} />
        <small style={{ fontWeight: 800, color: '#DC2626' }}>▼ DROP / DESTINATION LOCATION</small>
        <input
          value={searching ? search.text : dropText}
          onFocus={() => { setSearching(true); search.setText(dropText); }}
          onChange={(e) => { setSearching(true); search.setText(e.target.value); }}
          placeholder={mode === 'parcel' ? 'Search receiver address or landmark…' : 'Search destination city, GIDC, or address…'}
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

      {mode === 'truck' && (
        <div style={box}>
          <b style={{ fontSize: 14 }}>Select Goods / Group Vehicle</b>
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            {GOODS_VEHICLES.map((v) => {
              const vOpt = quote.data?.options?.find((o) => o.vehicle === v.id);
              const isSel = goodsVeh === v.id;
              return (
                <button key={v.id} type="button" onClick={() => setGoodsVeh(v.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 11, borderRadius: 12, border: isSel ? '2px solid #0F172A' : '1.5px solid #E2E8F0', background: isSel ? '#FEFCE8' : '#fff', textAlign: 'left', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{v.icon}</span>
                    <div>
                      <b style={{ fontSize: 14 }}>{v.label}</b> <span style={{ fontSize: 10, background: '#DCFCE7', color: '#15803D', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>{v.badge}</span>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{v.cap}</div>
                    </div>
                  </div>
                  <b style={{ fontSize: 17 }}>{vOpt ? inr(vOpt.fare) : '—'}</b>
                </button>
              );
            })}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <input type="checkbox" checked={helper} onChange={(e) => setHelper(e.target.checked)} />
            💪 Add 1 Loading / Unloading Helper (+₹200)
          </label>
        </div>
      )}

      <div style={box}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <b style={{ fontSize: 14 }}>{mode === 'parcel' ? 'Receiver Contact Details' : 'Receiver / Site Contact Details'}</b>
          <button type="button" onClick={fillMyContact} style={{ border: 0, background: 'none', color: '#2563EB', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>✓ Use my contact</button>
        </div>
        <input value={house} onChange={(e) => setHouse(e.target.value)} placeholder="House / Shop / Factory No. (optional)" style={inp} />
        <input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="Receiver Name *" style={inp} />
        <input value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="Receiver 10-Digit Mobile Number *" inputMode="tel" maxLength={10} style={inp} />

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
          <input value={goodsNote} onChange={(e) => setGoodsNote(e.target.value)} placeholder="Goods details (e.g., 20 Cartons, Furniture, School Trip) *" style={inp} />
        )}
      </div>

      <div style={{ ...box, background: '#F8FAFC' }}>
        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#334155', cursor: 'pointer', lineHeight: 1.4 }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} />
          <span>
            {mode === 'parcel'
              ? 'I confirm this parcel contains NO illegal, flammable, cash, jewelry, or prohibited items. Govind is only a SaaS software platform connecting independent captains.'
              : 'I confirm NO illegal/hazardous goods are loaded, and passengers will NOT travel inside goods carriers (Chhota Hathi/Bolero/Truck). Owner/Captain is solely responsible for transit & road safety.'}
          </span>
        </label>
      </div>

      {quote.error && <p style={{ color: '#B91C1C', fontSize: 13 }}>{quote.error}</p>}
      {err && <p style={{ color: '#B91C1C', fontSize: 13 }}>{err}</p>}

      {drop && (
        <button type="button" disabled={busy || quote.loading || !opt} onClick={submitBooking} style={{ width: '100%', padding: 15, borderRadius: 14, border: 0, background: '#FACC15', color: '#0F172A', fontWeight: 900, fontSize: 16, opacity: busy || quote.loading || !opt ? 0.6 : 1, cursor: 'pointer' }}>
          {quote.loading ? 'Calculating Route & Fare…' : busy ? 'Booking…' : opt ? `Book ${mode === 'parcel' ? '2-Wheeler Parcel' : GOODS_VEHICLES.find((x) => x.id === goodsVeh)?.label} • ${inr(opt.fare)} (${quote.data.km} km)` : 'Select Destination'}
        </button>
      )}
    </div>
  );
}
