'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { C } from '../../../lib/tiles/theme';
import { createShowroom, ROOM } from '../../../lib/showroom/engine';
import { resolveHostLang, speak, stopSpeaking, DEFAULT_TEXT } from '../../../lib/showroom/host-voice';
import { aggregate, areaPieces, orientTile, SQFT_MM2 } from '../../../lib/tiles/designer-calc';
import ProductPicker from '../designer/ProductPicker';

const SQFT_PER_M2 = 10.7639;
const SURF = [['floor', 'Floor'], ['left', 'Left wall'], ['back', 'Back wall'], ['right', 'Right wall']];
const SURF_AREA = { floor: ROOM.w * ROOM.d, left: ROOM.d * ROOM.h, back: ROOM.w * ROOM.h, right: ROOM.d * ROOM.h };
const PLAIN = { floor: 0xd9d7d2, left: 0xf1eee8, back: 0xf1eee8, right: 0xf1eee8 };
const GROUT_COLORS = [['#ffffff', 'White'], ['#d4d4d4', 'Light Grey'], ['#808080', 'Grey'], ['#3a3a3a', 'Charcoal'], ['#c8b08a', 'Beige'], ['#6b4a2f', 'Brown']];
const CAT = {
  ONE_PIECE_CLOSET: 'One-Piece Closet',
  WALL_HUNG: 'Wall Hung Closet',
  WASH_BASIN_TABLE: 'Table Top Basin',
  WASH_BASIN_PEDESTAL: 'Pedestal Basin',
  URINAL: 'Urinal',
  CISTERN: 'Cistern'
};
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
  whiteSpace: 'nowrap',
  textTransform: 'capitalize'
});
const lab = { fontSize: 12, fontWeight: 700, color: C.sub, margin: '10px 0 6px', display: 'block' };
const glass = {
  background: 'rgba(20,20,22,.68)',
  color: '#fff',
  border: '1px solid rgba(255,255,255,.2)',
  borderRadius: 12,
  padding: '8px 11px',
  fontSize: 11.5,
  fontWeight: 800,
  cursor: 'pointer',
  fontFamily: 'inherit',
  backdropFilter: 'blur(6px)'
};

function sessionId() {
  try {
    let s = localStorage.getItem('govind_sid');
    if (!s) {
      s = crypto.randomUUID();
      localStorage.setItem('govind_sid', s);
    }
    return s;
  } catch {
    return undefined;
  }
}

const postEvent = (ad_id, event) =>
  fetch('/api/tiles/showroom/ads/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ad_id, event, session_id: sessionId() }),
    keepalive: true
  }).catch(() => {});

export default function ShowroomApp() {
  const box = useRef(null);
  const eng = useRef(null);
  const bubbleEl = useRef(null);
  const host = useRef({ lang: 'en-IN', text: DEFAULT_TEXT, voices: [] });
  const cbs = useRef({});

  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [surface, setSurface] = useState('floor');
  const [sel, setSel] = useState({ floor: null, left: null, back: null, right: null });
  const [tab, setTab] = useState('tiles');
  const [orient, setOrient] = useState('vertical');
  const [grout, setGrout] = useState(3);
  const [groutColor, setGroutColor] = useState('#d4d4d4');
  const [waste, setWaste] = useState(10);
  const [areaSqft, setAreaSqft] = useState(Math.round(SURF_AREA.floor * SQFT_PER_M2));
  const [san, setSan] = useState({ items: null, error: '', picked: null });
  const [open, setOpen] = useState(true);
  const [tvSound, setTvSound] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [say_, setSay] = useState('');
  const [bubbleShown, setBubbleShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const bubbleTimer = useRef(null);

  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [dropAddr, setDropAddr] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const say = useCallback((text, speakIt = true) => {
    setSay(text);
    setBubbleShown(true);
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubbleShown(false), 11000);
    if (speakIt && voiceOn) speak(text, host.current.lang, host.current.voices);
  }, [voiceOn]);

  const settings = useMemo(() => ({ orientation: orient, grout, groutColor }), [orient, grout, groutColor]);
  const surfaceArea = (k) => Math.round(SURF_AREA[k] * SQFT_PER_M2);
  const apply = useCallback(async (key, product) => {
    if (!eng.current) return;
    setBusy(true);
    try {
      if (product) await eng.current.applyTile(key, product, settings);
      else eng.current.clearTile(key, PLAIN[key]);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }, [settings]);

  const pick = (product) => {
    setSel((s) => ({ ...s, [surface]: product }));
    setOrdered(false);
    apply(surface, product);
    if (product) {
      const a = surfaceArea(surface);
      setAreaSqft(a);
      const pcs = areaPieces(a * SQFT_MM2, orientTile(product.size, orient), grout);
      const pcsPerBox = Math.max(1, Number(product.sku?.pcs_per_box || 2));
      const boxes = Math.ceil(Math.ceil(pcs * (1 + waste / 100)) / pcsPerBox);
      say(host.current.text.tip(boxes, a));
    }
  };

  useEffect(() => {
    Object.entries(sel).forEach(([k, p]) => p && eng.current && eng.current.applyTile(k, p, settings).catch(() => {}));
  }, [settings]);

  cbs.current = {
    selectSurface: (k) => { setSurface(k); setTab('tiles'); setOpen(true); setAreaSqft(surfaceArea(k)); },
    tv: (ad) => {
      if (ad && ad.click_url) {
        postEvent(ad.id, 'click');
        window.open(ad.click_url, '_blank', 'noopener');
      } else {
        say(host.current.text.tv);
      }
    },
    fixture: () => { setTab('sanitary'); setOpen(true); say(host.current.text.ware, false); },
    hostTap: () => say(host.current.text.hello),
    adStart: (ad) => postEvent(ad.id, 'impression'),
    adDone: (ad) => ad && postEvent(ad.id, 'complete')
  };

  async function enter() {
    setEntered(true);
    const h = await resolveHostLang();
    host.current = h;
    speak(h.text.greet, h.lang, h.voices);
    setSay(h.text.greet);
    setBubbleShown(true);
    bubbleTimer.current = setTimeout(() => setBubbleShown(false), 12000);
  }

  useEffect(() => {
    if (!entered || !box.current) return;
    let dead = false;
    let instance = null;
    createShowroom(box.current, {
      onReady: () => !dead && setReady(true),
      onError: (m) => !dead && setError(m),
      onSelectSurface: (k) => cbs.current.selectSurface(k),
      onTV: (ad) => cbs.current.tv(ad),
      onFixture: () => cbs.current.fixture(),
      onHost: () => cbs.current.hostTap(),
      onAdStart: (ad) => cbs.current.adStart(ad),
      onAdComplete: (ad) => cbs.current.adDone(ad),
      onHostScreen: (x, y, vis) => {
        const el = bubbleEl.current;
        if (!el) return;
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
        el.style.opacity = vis ? '1' : '0';
      }
    }).then(async (e) => {
      if (dead) {
        e && e.dispose();
        return;
      }
      instance = e;
      eng.current = e;
      if (!e) return;
      try {
        const j = await (await fetch('/api/tiles/showroom/ads')).json();
        if (!dead) e.setAds(j.ads || []);
      } catch {}
    });
    return () => {
      dead = true;
      stopSpeaking();
      instance && instance.dispose();
      eng.current = null;
    };
  }, [entered]);

  useEffect(() => { eng.current && eng.current.setMuted(!tvSound); }, [tvSound, ready]);
  useEffect(() => { if (!voiceOn) stopSpeaking(); }, [voiceOn]);

  useEffect(() => {
    if (tab !== 'sanitary' || san.items) return;
    fetch('/api/tiles/sanitaryware')
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(typeof j.error === 'string' ? j.error : 'Could not load sanitaryware');
        setSan((s) => ({ ...s, items: j.items || [] }));
      })
      .catch((e) => setSan((s) => ({ ...s, items: [], error: e.message })));
  }, [tab, san.items]);

  const agg = useMemo(() => {
    const p = sel[surface];
    if (!p) return { products: [], totals: {} };
    const pieces = areaPieces(areaSqft * SQFT_MM2, orientTile(p.size, orient), grout);
    return aggregate([{ key: surface, label: surface, product: p, areaSqft, pieces }], waste);
  }, [sel, surface, areaSqft, orient, grout, waste]);

  async function bookOrder(e) {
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
            buyer_type: 'HOMEOWNER',
            product_id: item.product.id,
            boxes: item.boxes,
            drop_address: dropAddr.trim()
          })
        });
      }
      setOrdered(true);
    } finally {
      setOrdering(false);
    }
  }

  const pickWare = (item) => {
    const key = eng.current && eng.current.setSanitary(item);
    setSan((s) => ({ ...s, picked: item }));
    if (key) say(host.current.text.ware, false);
  };
  const inp = { width: '100%', boxSizing: 'border-box', padding: 10, border: `1px solid ${C.line}`, borderRadius: 10, fontSize: 13.5, fontFamily: 'inherit' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0b0b0d', color: C.ink, fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' }}>
      <style>{`.mt-hide::-webkit-scrollbar{display:none}`}</style>
      <div ref={box} style={{ position: 'absolute', inset: 0 }} />

      {entered && (
        <>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,0))', zIndex: 5 }}>
            <button type="button" style={glass} onClick={() => { window.location.href = '/tiles'; }}>← Exit</button>
            <div style={{ flex: 1, color: '#fff', lineHeight: 1.15 }}>
              <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 0.4 }}>MORBI 3D SHOWROOM</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>by Govind</div>
            </div>
            <button type="button" style={glass} onClick={() => setTvSound((v) => !v)}>TV {tvSound ? 'On' : 'Off'}</button>
            <button type="button" style={glass} onClick={() => setVoiceOn((v) => !v)}>Voice {voiceOn ? 'On' : 'Off'}</button>
          </div>

          <div ref={bubbleEl} style={{ position: 'absolute', left: 0, top: 0, zIndex: 4, pointerEvents: 'none', opacity: 0, transition: 'opacity .2s', willChange: 'transform' }}>
            {bubbleShown && say_ && (
              <div style={{ maxWidth: 230, background: '#fff', color: C.ink, padding: '10px 12px', borderRadius: 14, fontSize: 12.5, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 4px 14px rgba(0,0,0,.35)', position: 'relative', marginBottom: 8 }}>
                {say_}
                <span style={{ position: 'absolute', bottom: -7, left: '50%', marginLeft: -7, width: 14, height: 14, background: '#fff', transform: 'rotate(45deg)' }} />
              </div>
            )}
          </div>

          {!ready && !error && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', zIndex: 6, background: '#0b0b0d' }}>Preparing 3D Showroom…</div>}
          {busy && <div style={{ position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.75)', color: '#fff', fontSize: 12, padding: '5px 12px', borderRadius: 10, zIndex: 5 }}>Applying Tile…</div>}
          {error && <div style={{ position: 'absolute', top: 64, left: 12, right: 12, background: C.red, color: '#fff', fontSize: 13, padding: '10px 12px', borderRadius: 12, zIndex: 7 }}>{error}</div>}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 8, background: '#fff', borderRadius: '20px 20px 0 0', boxShadow: '0 -6px 20px rgba(0,0,0,.35)', maxHeight: open ? '52vh' : 56, display: 'flex', flexDirection: 'column', transition: 'max-height .25s ease' }}>
            <button type="button" onClick={() => setOpen((o) => !o)} style={{ border: 'none', background: 'none', padding: '10px 16px 8px', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
              <div style={{ width: 40, height: 4, background: '#d0d0d4', borderRadius: 2, margin: '0 auto 6px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 800 }}>
                <span>{open ? 'Showroom Tiles & Sanitaryware' : sel[surface] ? `${sel[surface].name}: ${agg.totals.boxes} boxes` : 'Tap to Choose Tiles'}</span>
                <span style={{ color: C.red }}>{open ? 'Hide' : 'Show'}</span>
              </div>
            </button>

            {open && (
              <div className="mt-hide" style={{ overflowY: 'auto', padding: '0 14px 16px' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" style={seg(tab === 'tiles')} onClick={() => setTab('tiles')}>Tiles</button>
                  <button type="button" style={seg(tab === 'sanitary')} onClick={() => setTab('sanitary')}>Sanitaryware</button>
                </div>

                {tab === 'tiles' && (
                  <>
                    <span style={lab}>Apply to (or tap any wall/floor in 3D room)</span>
                    <div className="mt-hide" style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
                      {SURF.map(([k, l]) => (
                        <button key={k} type="button" style={{ ...seg(surface === k), flex: '0 0 auto', padding: '9px 14px' }} onClick={() => { setSurface(k); setAreaSqft(surfaceArea(k)); }}>
                          {l}{sel[k] ? ' ✓' : ''}
                        </button>
                      ))}
                    </div>
                    <span style={lab}>Choose Morbi Tile</span>
                    <ProductPicker value={sel[surface]} onPick={pick} allowNone noneLabel="Clear" />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
                      <label style={lab}>Area (sq.ft)
                        <input type="number" min={1} value={areaSqft} onChange={(e) => setAreaSqft(Math.max(1, parseFloat(e.target.value) || 1))} style={{ ...inp, marginTop: 4 }} />
                      </label>
                      <label style={lab}>Wastage %
                        <input type="number" min={0} max={30} value={waste} onChange={(e) => setWaste(Math.min(30, Math.max(0, parseFloat(e.target.value) || 0)))} style={{ ...inp, marginTop: 4 }} />
                      </label>
                    </div>

                    {agg.products.length > 0 && (
                      <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: '#F8FAFC', border: `1px solid ${C.line}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 900 }}>
                          <span>{agg.totals.boxes} Boxes ({agg.totals.tonnes} Ton)</span>
                          <span style={{ color: C.green }}>₹{Number(agg.totals.cost).toLocaleString('en-IN')}</span>
                        </div>
                        {ordered ? (
                          <p style={{ margin: '8px 0 0', color: '#15803D', fontWeight: 800, fontSize: 12.5 }}>Direct Factory Order Sent!</p>
                        ) : (
                          <form onSubmit={bookOrder} style={{ marginTop: 8, display: 'grid', gap: 6 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                              <input required placeholder="Your Name *" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} style={inp} />
                              <input required type="tel" inputMode="numeric" placeholder="10-digit Mobile *" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} style={inp} />
                            </div>
                            <input required placeholder="Delivery Address *" value={dropAddr} onChange={(e) => setDropAddr(e.target.value)} style={inp} />
                            <button type="submit" disabled={ordering} style={{ padding: 12, border: 0, borderRadius: 10, background: C.red, color: '#fff', fontWeight: 900, fontSize: 13.5 }}>
                              {ordering ? 'Booking…' : `Order ${agg.totals.boxes} Boxes from Morbi Factory`}
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </>
                )}

                {tab === 'sanitary' && (
                  <div style={{ marginTop: 10 }}>
                    {!san.items && <p style={{ color: C.sub }}>Loading sanitaryware…</p>}
                    {san.error && <p style={{ color: C.red }}>{san.error}</p>}
                    {san.items && san.items.length === 0 && !san.error && <p style={{ color: C.sub }}>No sanitaryware published yet.</p>}
                    <div className="mt-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6 }}>
                      {(san.items || []).map((s) => {
                        const on = san.picked && san.picked.id === s.id;
                        const photo = s.faces?.[0] || '';
                        return (
                          <button key={s.id} type="button" onClick={() => pickWare(s)} style={{ flex: '0 0 auto', width: 105, padding: 0, border: `2px solid ${on ? C.red : C.line}`, borderRadius: 12, overflow: 'hidden', background: '#fff', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                            {photo ? <img src={photo} alt={s.name} style={{ width: '100%', height: 90, objectFit: 'cover', display: 'block' }} /> : <div style={{ height: 90, background: '#eee' }} />}
                            <div style={{ padding: '5px 7px 7px' }}>
                              <div style={{ fontSize: 11.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                              <div style={{ fontSize: 10, color: C.sub }}>{CAT[s.sub_type] || s.sub_type}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {!entered && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center', color: '#fff', background: 'radial-gradient(circle at 50% 30%, #3a1015, #0b0b0d 70%)' }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: C.red, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>G</div>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 0.6 }}>MORBI 3D VIRTUAL SHOWROOM</div>
          <div style={{ fontSize: 13.5, opacity: 0.85, maxWidth: 310, lineHeight: 1.45 }}>Walk inside, talk with our Gujarati/Hindi AI Host, watch Morbi factory videos on TV, and try real tiles on walls &amp; floor.</div>
          <button type="button" onClick={enter} style={{ marginTop: 8, padding: '16px 34px', border: 'none', borderRadius: 16, background: C.red, color: '#fff', fontSize: 16, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>Enter 3D Showroom</button>
          <button type="button" onClick={() => { window.location.href = '/tiles'; }} style={{ ...glass, background: 'transparent' }}>Back to Catalog</button>
        </div>
      )}
    </div>
  );
}
