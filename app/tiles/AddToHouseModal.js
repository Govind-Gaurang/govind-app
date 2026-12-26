'use client';
import { useState, useEffect, useMemo } from 'react';
import { useCurrency, priceInCurrency, formatMoney } from '../../lib/currency';
import CurrencySwitcher from './CurrencySwitcher';
import { G, arr, normSize, boxesFor } from './itemUtils';
import { trackActivity } from './track';
import { useHousePlan, ROOM_TEMPLATES, CATEGORIES, SURFACES, allowedSurfaces, areaFor, snapshotItem, WASTAGE, isSlippery, needsAntiSlip, SAFETY_NOTE, nextSlot, readPlan } from './housePlanStore';

const inp = { width: '100%', boxSizing: 'border-box', padding: 11, fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' };
const lab = { fontSize: 11, color: '#aaa', marginBottom: 3 };
const chip = (on) => ({ flex: 1, padding: '10px 6px', minHeight: 44, fontSize: 13, fontWeight: 700, borderRadius: 8, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G });

export default function AddToHouseModal({ item, factory, onClose, onOpenHouse, onSaved }) {
  const { code, setCode, rates, live } = useCurrency();
  const hp = useHousePlan();
  const [roomKey, setRoomKey] = useState('hall');
  const [customName, setCustomName] = useState('');
  const [customCat, setCustomCat] = useState('bedroom');
  const [surface, setSurface] = useState('floor');
  const [L, setL] = useState(20);
  const [Wd, setWd] = useState(15);
  const [H, setH] = useState(10);
  const [steps, setSteps] = useState(18);
  const [stepW, setStepW] = useState(4);
  const [scope, setScope] = useState('all');
  const [book, setBook] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  const [savedStatus, setSavedStatus] = useState('pending');
  const [nextHint, setNextHint] = useState('');

  const options = useMemo(() => {
    const have = {};
    const list = [];
    arr(hp.rooms).forEach((r) => { have[r.roomId] = true; list.push({ value: r.roomId, label: r.roomName + ' (in my plan)', room: r }); });
    arr(ROOM_TEMPLATES).forEach((t) => { if (!have[t.roomId]) list.push({ value: t.roomId, label: t.roomName, room: t }); });
    return list;
  }, [hp.rooms]);

  const baseRoom = useMemo(() => {
    if (roomKey === 'custom') return { roomId: '', roomName: customName || 'Custom Room', roomCategory: customCat };
    const o = arr(options).find((x) => x.value === roomKey);
    return o ? o.room : ROOM_TEMPLATES[0];
  }, [roomKey, options, customName, customCat]);

  useEffect(() => {
    if (roomKey === 'custom') return;
    const r = baseRoom;
    setL(r.lengthFt || 10); setWd(r.widthFt || 10); setH(r.wallHeightFt || 10);
    setSteps(r.stepCount || 18); setStepW(r.stepWidthFt || 4);
    if (r.defaultSurface) setSurface(r.defaultSurface);
  }, [roomKey]);

  const allowed = allowedSurfaces(baseRoom);
  useEffect(() => {
    const a = allowedSurfaces(baseRoom);
    if (a.indexOf(surface) < 0) setSurface(a[0]);
  }, [baseRoom.roomCategory]);

  const roomObj = {
    roomId: roomKey === 'custom' ? '' : baseRoom.roomId,
    roomName: roomKey === 'custom' ? (customName.trim() || 'Custom Room') : baseRoom.roomName,
    roomCategory: baseRoom.roomCategory,
    lengthFt: Number(L) || 0, widthFt: Number(Wd) || 0, wallHeightFt: Number(H) || 10,
    stepCount: Number(steps) || 18, stepWidthFt: Number(stepW) || 4,
    virtual: !!baseRoom.virtual,
  };
  const snap = snapshotItem(item, factory);
  const area = areaFor(surface, roomObj, scope);
  const boxes = boxesFor(area, snap.sqft_per_box, WASTAGE);
  const per = priceInCurrency({ inr: snap.price_inr, usd: snap.price_usd }, code, rates);
  const subtotal = per > 0 ? per * boxes : 0;
  const isStairs = surface === 'steps';
  const isFaliyu = roomObj.roomCategory === 'faliyu';
  const warn = isSlippery(snap) && needsAntiSlip(roomObj.roomCategory, surface);
  const existing = arr(hp.entries).find((e) => e.roomId === roomObj.roomId && e.surface === surface) || null;

  function save(status) {
    if (roomKey === 'custom' && !customName.trim()) { setErr('Enter a name for the new room.'); return; }
    if (!isStairs && !(roomObj.lengthFt > 0 && roomObj.widthFt > 0)) { setErr('Enter valid length and width.'); return; }
    if (isStairs && !(roomObj.stepCount > 0 && roomObj.stepWidthFt > 0)) { setErr('Enter number of steps and step width.'); return; }
    setErr('');
    const st = status === 'confirmed' ? 'confirmed' : 'pending';
    const entry = hp.saveEntry({ room: roomObj, surface, wallScope: scope, bookmatch: book, item: snap, status: st });
    trackActivity(factory, item, st === 'confirmed' ? 'lock_tile' : 'add_to_house', { boxes: entry.boxes, roomType: roomObj.roomCategory, area: entry.areaSqft });
    const p = readPlan();
    const nxt = nextSlot(p.rooms, p.entries, { roomId: entry.roomId, surface: entry.surface });
    setNextHint(nxt ? 'Next: ' + nxt.roomName + ' - ' + SURFACES[nxt.surface] : 'All surfaces in your plan are confirmed.');
    setSavedStatus(st);
    setSaved(true);
    if (onSaved) onSaved(st);
  }
  const scopeLabels = roomObj.roomCategory === 'kitchen'
    ? ['Full walls', 'Backsplash only']
    : ['All 4 walls', 'One feature wall (TV unit)'];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 85, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto', background: '#1a1a1a', color: '#fff', borderRadius: '16px 16px 0 0', borderTop: '2px solid ' + G, padding: 16, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <strong style={{ color: G, fontSize: 17 }}>Add to My House</strong>
          <CurrencySwitcher code={code} setCode={setCode} live={live} />
          <button onClick={onClose} style={{ padding: '9px 12px', fontSize: 14, background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8 }}>Close</button>
        </div>

        <div style={{ padding: 10, background: '#111', border: '1px solid #333', borderRadius: 10, marginBottom: 12, fontSize: 13 }}>
          <div style={{ fontWeight: 700 }}>{snap.design_code || snap.name}</div>
          <div style={{ color: '#aaa' }}>{snap.factory_name} - {snap.size} mm - {snap.finish}</div>
        </div>

        {saved ? (
          <div>
            <div style={{ padding: 12, background: '#12331a', border: '1px solid #2c7a41', borderRadius: 10, color: '#9fe0ae', marginBottom: 12 }}>
              {savedStatus === 'confirmed' ? 'Locked / Confirmed. ' : 'Saved as Pending. '}Pick another tile for Wall or the Next Room, or tap My 3D House. Your plan now has {hp.totals.rooms} room(s), {hp.totals.entries} surface(s), {hp.totals.sqft} sq.ft and {hp.totals.boxes} boxes ({hp.totals.confirmed} confirmed).
              <div style={{ marginTop: 4, color: '#fff' }}>{nextHint}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={chip(false)} onClick={() => setSaved(false)}>Add Another Surface</button>
              <button style={chip(true)} onClick={() => { if (onOpenHouse) onOpenHouse(); }}>View My Complete 3D House</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={lab}>Room / Zone</div>
            <select style={{ ...inp, marginBottom: 10 }} value={roomKey} onChange={(e) => setRoomKey(e.target.value)}>
              {arr(options).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              <option value="custom">+ Add Room (custom name)</option>
            </select>
            {roomKey === 'custom' ? (
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <div style={{ flex: 1 }}><div style={lab}>Room name</div><input style={inp} value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Example: Bedroom 3" /></div>
                <div style={{ flex: 1 }}><div style={lab}>Type</div>
                  <select style={inp} value={customCat} onChange={(e) => setCustomCat(e.target.value)}>
                    {arr(CATEGORIES).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                  </select>
                </div>
              </div>
            ) : null}

            <div style={lab}>Surface</div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
              {arr(allowed).map((s) => <button key={s} style={chip(surface === s)} onClick={() => setSurface(s)}>{SURFACES[s]}</button>)}
            </div>

            {isStairs ? (
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <div style={{ flex: 1 }}><div style={lab}>Number of Steps</div><input style={inp} inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} /></div>
                <div style={{ flex: 1 }}><div style={lab}>Step Width (ft)</div><input style={inp} inputMode="decimal" value={stepW} onChange={(e) => setStepW(e.target.value)} /></div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <div style={{ flex: 1 }}><div style={lab}>Length (ft)</div><input style={inp} inputMode="decimal" value={L} onChange={(e) => setL(e.target.value)} /></div>
                <div style={{ flex: 1 }}><div style={lab}>Width (ft)</div><input style={inp} inputMode="decimal" value={Wd} onChange={(e) => setWd(e.target.value)} /></div>
                {!isFaliyu ? <div style={{ flex: 1 }}><div style={lab}>Height (ft)</div><input style={inp} inputMode="decimal" value={H} onChange={(e) => setH(e.target.value)} /></div> : null}
              </div>
            )}

            {surface === 'wall' ? (
              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <button style={chip(scope === 'all')} onClick={() => setScope('all')}>{scopeLabels[0]}</button>
                <button style={chip(scope === 'feature')} onClick={() => setScope('feature')}>{scopeLabels[1]}</button>
              </div>
            ) : null}

            <button style={{ ...chip(book), flex: 'none', width: '100%', marginBottom: 12 }} onClick={() => setBook(!book)}>Bookmatch: {book ? 'ON' : 'OFF'}</button>

            {warn ? <div style={{ padding: 10, marginBottom: 10, background: '#3a2a08', border: '1px solid #e0a030', borderRadius: 8, color: '#ffd98a', fontSize: 13 }}>{SAFETY_NOTE}</div> : null}
            {existing ? (
              <div style={{ padding: 8, marginBottom: 10, background: '#111', border: '1px solid #333', borderRadius: 8, fontSize: 12, color: existing.status === 'confirmed' ? '#6fdc8c' : '#ffcf70' }}>
                This surface already has {existing.item.design_code || existing.item.name} ({existing.status === 'confirmed' ? 'Locked / Confirmed' : 'Pending'}). Saving will replace it.
              </div>
            ) : null}

            <div style={{ padding: 12, background: '#111', border: '1px solid #333', borderRadius: 10, fontSize: 14, marginBottom: 10 }}>
              <div>Area: <strong>{area} sq.ft</strong> + {WASTAGE}% wastage</div>
              <div>Required boxes: <strong style={{ color: G }}>{boxes}</strong> ({snap.sqft_per_box} sq.ft per box)</div>
              <div style={{ marginTop: 4 }}>
                {per > 0 ? 'Subtotal: ' + formatMoney(subtotal, code) + (code === 'INR' ? ' + 18% GST' : '') : 'Factory Price: On Request'}
              </div>
            </div>
            {err ? <div style={{ color: '#ff8a80', fontSize: 13, marginBottom: 8 }}>{err}</div> : null}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => save('pending')} style={{ flex: 1, padding: 12, minHeight: 50, fontSize: 14, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 10 }}>Save to My House Plan</button>
              <button onClick={() => save('confirmed')} style={{ flex: 1, padding: 12, minHeight: 50, fontSize: 14, fontWeight: 700, background: '#25D366', color: '#000', border: 'none', borderRadius: 10 }}>Lock / Confirm This Tile</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
