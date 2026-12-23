'use client';

import { useEffect, useRef, useState } from 'react';
import { C, tryBtn, waLink } from '../../lib/tiles/theme';
import KindToggle from './KindToggle';
import CategoryStrip from './CategoryStrip';

const ZONES = [
  { key: '', label: 'All', code: 'ALL' },
  { key: 'HALL', label: 'Hall', code: 'HALL' },
  { key: 'WASHROOM', label: 'Washroom', code: 'BATH' },
  { key: 'KITCHEN', label: 'Kitchen', code: 'KIT' },
  { key: 'STAIRCASE', label: 'Staircase', code: 'STEP' },
  { key: 'PARKING', label: 'Parking', code: 'PARK' },
  { key: 'ELEVATION', label: 'Elevation', code: 'ELEV' }
];

const ROLE_COLORS = {
  LIGHT: '#0284C7',
  HIGHLIGHTER: '#E23744',
  DARK: '#1E293B',
  FLOOR: '#15803D',
  SANITARY: '#7C3AED'
};

const HANDLE = 46;

function Panel({ rack, panel, onTry }) {
  const frame = useRef(null);
  const strip = useRef(null);
  const drag = useRef(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const max = () => Math.max(0, (strip.current?.scrollWidth || 0) - (frame.current?.clientWidth || 0));

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sp: x, moved: 0 };
    setDragging(true);
  };

  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.sx));
    setX(Math.min(max(), Math.max(0, d.sp + (d.sx - e.clientX))));
  };

  const up = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    if (d.moved < 5) {
      setX(x > 0 ? 0 : max());
      return;
    }
    setX(x > max() * 0.3 ? max() : 0);
  };

  const enquire = (name) =>
    waLink(rack.factory?.owner_phone, `Hello ${rack.factory?.business_name || 'Morbi Partner'}, I saw "${name}" (${rack.title}, Panel ${panel.panel_no}) on govind.shop/tiles. Please share price & availability.`);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px 6px' }}>
        <span style={{ background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 8 }}>Panel {panel.panel_no}</span>
        {panel.title && <span style={{ fontSize: 13.5, fontWeight: 800 }}>{panel.title}</span>}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: C.sub, fontWeight: 700 }}>{x > 0 ? 'Pulled out' : 'Pull handle to open'}</span>
      </div>

      <div ref={frame} style={{ position: 'relative', overflow: 'hidden', borderRadius: 16, background: 'linear-gradient(#334155, #1E293B)', padding: '10px 0 10px 10px', boxShadow: 'inset 0 0 0 2px #475569, 0 4px 12px rgba(0,0,0,.2)' }}>
        <div ref={strip} style={{ display: 'flex', gap: 10, width: 'max-content', paddingRight: HANDLE + 14, transform: `translateX(${-x}px)`, transition: dragging ? 'none' : 'transform .35s cubic-bezier(.2,.8,.2,1)' }}>
          {panel.items.map((it) => {
            const prod = it.product;
            if (!prod) return null;
            const photo = prod.faces?.[0] || '';
            const sku = prod.sku || {};
            const isTile = prod.product_group === 'TILES';

            return (
              <div key={it.id} style={{ width: 235, background: '#fff', borderRadius: 12, overflow: 'hidden', flex: '0 0 auto' }}>
                <div style={{ position: 'relative', height: 250, background: '#0F172A' }}>
                  {photo && <img src={photo} alt={prod.name} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                  <span style={{ position: 'absolute', top: 8, left: 8, background: ROLE_COLORS[it.role] || C.red, color: '#fff', fontSize: 10, fontWeight: 900, letterSpacing: 0.4, padding: '4px 8px', borderRadius: 6 }}>
                    {it.role}
                  </span>
                  {prod.thickness_mm && (
                    <span style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(28,28,28,.85)', color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 6 }}>
                      {Number(prod.thickness_mm)} mm
                    </span>
                  )}
                </div>

                <div style={{ padding: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: C.ink }}>{prod.name}</div>
                  <div style={{ fontSize: 12, color: C.sub, margin: '2px 0 8px' }}>
                    {prod.size?.label || prod.size_code} • {prod.finish} • ₹{Number(sku.price_per_box_inr || 0).toLocaleString('en-IN')}/{isTile ? 'box' : 'unit'}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {isTile && (
                      <button type="button" onClick={() => onTry(prod)} style={{ ...tryBtn, padding: '8px 8px', fontSize: 11.5, flex: 1 }}>
                        TRY ON WALL +
                      </button>
                    )}
                    {rack.factory?.owner_phone && (
                      <a href={enquire(prod.name)} target="_blank" rel="noopener noreferrer"
                        style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: C.green, color: '#fff', borderRadius: 10, padding: '9px 8px', fontSize: 11.5, fontWeight: 800 }}>
                        WHATSAPP
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="button" aria-label="Pull showroom panel"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: HANDLE, touchAction: 'none', cursor: 'grab', background: 'linear-gradient(90deg, #475569, #94A3B8 45%, #334155)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '-4px 0 10px rgba(0,0,0,.35)' }}>
          <div style={{ display: 'grid', gap: 5 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 20, height: 3, borderRadius: 2, background: '#F8FAFC' }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
export default function RacksSlide({ kind, setKind, onTry }) {
  const [zone, setZone] = useState('');
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ kind: kind === 'tiles' ? 'TILES' : 'SANITARYWARE' });
    if (kind === 'tiles' && zone) qs.set('zone', zone);

    fetch(`/api/tiles/racks?${qs}`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(typeof j.error === 'string' ? j.error : 'Failed to load racks');
        setRacks(j.racks || []);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setError(e.message);
          setLoading(false);
        }
      });

    return () => ctl.abort();
  }, [kind, zone]);

  return (
    <div>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: C.white, boxShadow: '0 1px 0 #eee', paddingTop: 10 }}>
        <div style={{ padding: '0 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 0.3 }}>MORBI SHOWROOM RACKS</div>
            <div style={{ fontSize: 11.5, color: C.sub }}>Pull the handle on each panel to view full room concepts</div>
          </div>
          <a href="/tiles/partner" style={{ padding: '6px 10px', borderRadius: 99, background: C.soft, color: C.red, fontSize: 11, fontWeight: 800, textDecoration: 'none' }}>+ Add Rack</a>
        </div>
        <KindToggle kind={kind} setKind={setKind} />
        {kind === 'tiles' && <CategoryStrip items={ZONES} value={zone} onChange={setZone} />}
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: 12 }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: C.sub, padding: 32 }}>Loading Showroom Panels…</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: C.red }}>{error}</p>
        ) : racks.length === 0 ? (
          <div style={{ background: C.white, borderRadius: 18, padding: 26, textAlign: 'center', border: `1px solid ${C.line}` }}>
            <b style={{ fontSize: 15 }}>No Showroom Display Racks Published Yet</b>
            <p style={{ fontSize: 13, color: C.sub, margin: '6px 0 14px' }}>
              Morbi showrooms can group Light + Highlighter + Dark + Floor tiles into pull-out panels from the Partner Portal.
            </p>
            <a href="/tiles/partner" style={{ display: 'inline-block', padding: '10px 18px', borderRadius: 12, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>
              Create Showroom Rack →
            </a>
          </div>
        ) : (
          racks.map((rack) => (
            <section key={rack.id} style={{ marginBottom: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 900 }}>{rack.title}</h2>
                <span style={{ background: C.soft, color: C.red, fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 8 }}>
                  {rack.factory?.business_name} • {rack.factory?.cluster}
                </span>
              </div>
              {rack.panels.map((panel) => <Panel key={panel.id} rack={rack} panel={panel} onTry={onTry} />)}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
