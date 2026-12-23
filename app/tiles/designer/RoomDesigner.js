'use client';

import { useEffect, useMemo, useState } from 'react';
import { C } from '../../../lib/tiles/theme';
import { SHAPES, SHAPE_START, buildRoom, surfaceLines, aggregate } from '../../../lib/tiles/designer-calc';
import Room3D from './Room3D';
import ProductPicker from './ProductPicker';
import { IconClose } from '../Icons';

const GROUT_COLORS = [
  ['#FFFFFF', 'White'],
  ['#D4D4D4', 'Light Grey'],
  ['#808080', 'Grey'],
  ['#3A3A3A', 'Charcoal'],
  ['#C8B08A', 'Beige'],
  ['#6B4A2F', 'Brown']
];
const PAINTS = [
  ['#F3EFE8', 'Ivory'],
  ['#FFFFFF', 'White'],
  ['#E6E1D6', 'Sand'],
  ['#CFD8DC', 'Grey Blue'],
  ['#F1D9C8', 'Peach']
];

const card = { background: '#fff', border: `1px solid ${C.line}`, borderRadius: 14, padding: 12 };
const lab = { fontSize: 12, fontWeight: 700, color: C.sub, marginBottom: 6, display: 'block' };
const inp = { width: '100%', boxSizing: 'border-box', padding: 10, border: `1px solid ${C.line}`, borderRadius: 10, fontSize: 14, fontFamily: 'inherit' };
const seg = (on) => ({
  flex: 1,
  padding: '9px 6px',
  border: `1px solid ${on ? C.red : C.line}`,
  background: on ? C.soft : '#fff',
  color: on ? C.red : C.ink,
  fontWeight: 700,
  borderRadius: 10,
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: 12.5,
  textTransform: 'capitalize',
  whiteSpace: 'nowrap'
});

function Num({ label, value, onChange, min = 1, step = 0.5 }) {
  return (
    <label style={{ fontSize: 12, fontWeight: 700, color: C.sub }}>
      {label}
      <input
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          onChange(Number.isFinite(v) ? Math.max(min, v) : min);
        }}
        style={{ ...inp, marginTop: 4 }}
      />
    </label>
  );
}

export default function RoomDesigner({ location, profile, onClose }) {
  const [shape, setShape] = useState('rectangle');
  const [dims, setDims] = useState(SHAPE_START.rectangle);
  const [view, setView] = useState('dollhouse');
  const [target, setTarget] = useState('floor');
  const [sel, setSel] = useState({ floor: null, wall: null, hl: null });
  const [orient, setOrient] = useState({ floor: 'vertical', wall: 'vertical' });
  const [grout, setGrout] = useState(3);
  const [groutColor, setGroutColor] = useState('#D4D4D4');
  const [paint, setPaint] = useState('#F3EFE8');
  const [waste, setWaste] = useState(10);
  const [tileH, setTileH] = useState(10);
  const [hlEdge, setHlEdge] = useState(0);
  const [cutout, setCutout] = useState(0);

  const [buyerName, setBuyerName] = useState(profile?.full_name || '');
  const [buyerPhone, setBuyerPhone] = useState(String(profile?.phone || '').slice(-10));
  const [dropAddr, setDropAddr] = useState(location?.address || profile?.default_address || '');
  const [ordering, setOrdering] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const changeShape = (s) => {
    setShape(s);
    setDims(SHAPE_START[s]);
    if (SHAPE_START[s].h) setTileH(SHAPE_START[s].h);
    if (s === 'staircase') {
      setTarget('floor');
      setSel((x) => ({ ...x, hl: null }));
      setView('dollhouse');
    }
    setHlEdge(0);
  };

  const room = useMemo(() => buildRoom(shape, dims), [shape, dims]);
  const stairs = room.kind === 'stairs';
  const opts = { grout, orient, tileH, hlEdge, cutout };

  const agg = useMemo(() => {
    const lines = surfaceLines(room, sel, opts);
    return aggregate(lines, waste);
  }, [room, sel, grout, orient, tileH, hlEdge, cutout, waste]);

  useEffect(() => {
    document.body.style.overscrollBehavior = 'none';
    return () => { document.body.style.overscrollBehavior = ''; };
  }, []);
  async function orderAllFromDesigner(e) {
    e.preventDefault();
    const clean = String(buyerPhone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !buyerName.trim() || !dropAddr.trim() || !agg.products.length) return;
    setOrdering(true);
    try {
      for (const item of agg.products) {
        await fetch('/api/tiles/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            buyer_name: buyerName.trim(),
            buyer_phone: clean,
            buyer_type: profile?.buyer_type || 'HOMEOWNER',
            product_id: item.product.id,
            boxes: item.boxes,
            drop_address: dropAddr.trim(),
            delivery_city: location?.city || '',
            delivery_pincode: location?.pincode || ''
          })
        });
      }
      setOrdered(true);
    } finally {
      setOrdering(false);
    }
  }

  const setD = (k) => (v) => setDims((d) => ({ ...d, [k]: v }));
  const targets = stairs ? [['floor', 'Treads'], ['wall', 'Risers']] : [['floor', 'Floor'], ['wall', 'Walls'], ['hl', 'Highlighter Wall']];
  const orientKey = target === 'floor' ? 'floor' : 'wall';
  const t = agg.totals;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 920, background: '#F4F4F5', display: 'flex', flexDirection: 'column', fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#fff', boxShadow: '0 1px 0 #eee' }}>
        <div>
          <b style={{ fontSize: 16 }}>3D Room Tile Designer</b>
          <div style={{ fontSize: 11, color: C.sub }}>MORBI TILES &amp; SANITARYWARE by Govind</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" style={{ border: 'none', background: '#EDEDED', width: 34, height: 34, borderRadius: 17, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconClose size={18} />
        </button>
      </div>

      <div style={{ flex: '0 0 43vh', position: 'relative', background: '#eceff1' }}>
        <Room3D room={room} sel={sel} orient={orient} grout={grout} groutColor={groutColor} tileH={Math.min(tileH, room.h || tileH)} hlEdge={hlEdge} paint={paint} view={view} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'grid', gap: 12, alignContent: 'start' }} className="mt-hide">
        <div style={card}>
          <span style={lab}>1. Select Surface &amp; Apply Morbi Tile</span>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {targets.map(([k, l]) => (
              <button key={k} type="button" onClick={() => setTarget(k)} style={seg(target === k)}>
                {l}{sel[k] ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <ProductPicker value={sel[target]} onPick={(p) => setSel((s) => ({ ...s, [target]: p }))} allowNone noneLabel="Clear" />
          <span style={{ ...lab, marginTop: 10 }}>Tile Direction</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {['vertical', 'horizontal'].map((o) => (
              <button key={o} type="button" onClick={() => setOrient((x) => ({ ...x, [orientKey]: o }))} style={seg(orient[orientKey] === o)}>
                {o}
              </button>
            ))}
          </div>
        </div>

        <div style={card}>
          <span style={lab}>2. Room Shape &amp; Dimensions (ft)</span>
          <div className="mt-hide" style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 10 }}>
            {SHAPES.map(([k, l]) => (
              <button key={k} type="button" onClick={() => changeShape(k)} style={{ ...seg(shape === k), flex: '0 0 auto', padding: '9px 14px' }}>
                {l}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {stairs ? (
              <>
                <Num label="Stair Width (ft)" value={dims.w} onChange={setD('w')} />
                <Num label="Number of Steps" value={dims.steps} onChange={setD('steps')} min={2} step={1} />
                <Num label="Tread Depth (inch)" value={dims.tread} onChange={setD('tread')} />
                <Num label="Riser Height (inch)" value={dims.riser} onChange={setD('riser')} />
              </>
            ) : (
              <>
                <Num label="Width (ft)" value={dims.w} onChange={setD('w')} />
                <Num label="Length (ft)" value={dims.l} onChange={setD('l')} />
                <Num label="Wall Height (ft)" value={dims.h} onChange={(v) => { setD('h')(v); setTileH((t) => Math.min(t, v)); }} />
                <Num label="Wall Tile Height (ft)" value={Math.min(tileH, dims.h)} onChange={(v) => setTileH(Math.min(v, dims.h))} />
                {shape === 'l-shape' && (
                  <>
                    <Num label="L-Cut Width (ft)" value={dims.nw} onChange={setD('nw')} />
                    <Num label="L-Cut Length (ft)" value={dims.nl} onChange={setD('nl')} />
                  </>
                )}
                <Num label="Door / Window Cutout (sq.ft)" value={cutout} onChange={setCutout} min={0} />
              </>
            )}
          </div>

          {!stairs && (
            <>
              <span style={{ ...lab, marginTop: 10 }}>3D Camera Mode</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[['dollhouse', 'Outside Cut-Away'], ['inside', 'Stand Inside Room']].map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setView(k)} style={seg(view === k)}>{l}</button>
                ))}
              </div>
              {sel.hl && room.edges && (
                <>
                  <span style={{ ...lab, marginTop: 10 }}>Highlighter Wall Side</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {room.edges.map((_, i) => <button key={i} type="button" onClick={() => setHlEdge(i)} style={seg(hlEdge === i)}>Wall {i + 1}</button>)}
                  </div>
                </>
              )}
              <span style={{ ...lab, marginTop: 10 }}>Upper Wall Paint</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {PAINTS.map(([c, n]) => (
                  <button key={c} type="button" title={n} onClick={() => setPaint(c)}
                    style={{ width: 32, height: 32, borderRadius: 16, background: c, cursor: 'pointer', border: `3px solid ${paint === c ? C.red : '#ccc'}` }} />
                ))}
              </div>
            </>
          )}
        </div>

        <div style={card}>
          <span style={lab}>3. Grout &amp; Wastage</span>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {[2, 3, 5].map((g) => <button key={g} type="button" onClick={() => setGrout(g)} style={seg(grout === g)}>{g} mm</button>)}
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            {GROUT_COLORS.map(([c, n]) => (
              <button key={c} type="button" title={n} onClick={() => setGroutColor(c)}
                style={{ width: 32, height: 32, borderRadius: 16, background: c, cursor: 'pointer', border: `3px solid ${groutColor === c ? C.red : '#ccc'}` }} />
            ))}
          </div>
          <Num label="Cutting / Breakage Extra %" value={waste} onChange={(v) => setWaste(Math.min(30, v))} min={0} step={1} />
        </div>

        {agg.products.length > 0 && (
          <div style={card}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, background: '#F4F4F5', borderRadius: 12, padding: 12 }}>
              <div><small style={{ color: C.sub }}>Total Boxes</small><div style={{ fontSize: 19, fontWeight: 900 }}>{t.boxes} Boxes</div></div>
              <div><small style={{ color: C.sub }}>Total Weight</small><div style={{ fontSize: 18, fontWeight: 900, color: C.red }}>{t.weightKg} kg ({t.tonnes} T)</div></div>
              <div><small style={{ color: C.sub }}>Coverage Area</small><div style={{ fontSize: 15, fontWeight: 800 }}>{t.coverageSqft} sq.ft</div></div>
              <div><small style={{ color: C.sub }}>Factory Total</small><div style={{ fontSize: 18, fontWeight: 900, color: C.green }}>₹{Number(t.cost).toLocaleString('en-IN')}</div></div>
            </div>

            {ordered ? (
              <p style={{ marginTop: 10, padding: 12, borderRadius: 12, background: '#DCFCE7', color: '#15803D', fontWeight: 800, fontSize: 13.5 }}>
                Direct Factory Order Sent for all {t.boxes} boxes ({t.tonnes} Ton)!
              </p>
            ) : (
              <form onSubmit={orderAllFromDesigner} style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <input required placeholder="Your Name *" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} style={inp} />
                  <input required type="tel" inputMode="numeric" placeholder="10-digit Mobile *" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} style={inp} />
                </div>
                <input required placeholder="Delivery Site Address *" value={dropAddr} onChange={(e) => setDropAddr(e.target.value)} style={inp} />
                <button type="submit" disabled={ordering}
                  style={{ padding: 14, border: 'none', borderRadius: 12, background: C.red, color: '#fff', fontSize: 14.5, fontWeight: 900, cursor: 'pointer' }}>
                  {ordering ? 'Placing Order…' : `Order All ${t.boxes} Boxes from Morbi Factory`}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
