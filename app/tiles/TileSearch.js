'use client';
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { G, arr, normSize, imgOf } from './itemUtils';

export default function TileSearch({ factories, products, onOpen }) {
  const [q, setQ] = useState('');
  const [fac, setFac] = useState(arr(factories));
  const [prod, setProd] = useState(arr(products));
  const [loaded, setLoaded] = useState(arr(factories).length > 0 && arr(products).length > 0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loaded || loading || q.trim().length < 2) return;
    let dead = false;
    setLoading(true);
    Promise.all([
      supabase.from('tile_factories').select('id,name,business_name,city,state,whatsapp,verified,rating,logo_url').limit(2000),
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').limit(5000),
    ]).then((r) => {
      if (dead) return;
      setFac(arr(r[0] && r[0].data)); setProd(arr(r[1] && r[1].data));
      setLoaded(true); setLoading(false);
    }).catch(() => { if (!dead) setLoading(false); });
    return () => { dead = true; };
  }, [q, loaded, loading]);

  const facMap = useMemo(() => {
    const m = {};
    arr(fac).forEach((f) => { m[String(f.id)] = f; });
    return m;
  }, [fac]);

  const res = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return { f: [], p: [] };
    const fHit = arr(fac).filter((f) => {
      const hay = [f.name, f.business_name, f.city].join(' ').toLowerCase();
      return terms.every((t) => hay.indexOf(t) >= 0);
    }).slice(0, 8);
    const pHit = arr(prod).filter((p) => {
      const f = facMap[String(p.factory_id)] || {};
      const hay = [p.name, p.design_code, p.size_code, p.size_label, normSize(p), p.finish, p.body_type, p.grade, p.thickness_mm ? p.thickness_mm + 'mm' : '', f.name, f.business_name].join(' ').toLowerCase().replace(/\u00d7/g, 'x');
      return terms.every((t) => hay.indexOf(t) >= 0);
    }).slice(0, 20);
    return { f: fHit, p: pHit };
  }, [q, fac, prod, facMap]);

  const card = { display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#181818', border: '1px solid #2c2c2c', borderRadius: 10, marginBottom: 8 };
  const open = (f, p) => { if (onOpen) onOpen(f, p); };

  return (
    <div style={{ width: '100%', maxWidth: 760, margin: '0 auto', padding: '10px 12px', boxSizing: 'border-box' }}>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search factory, design code, 600x1200, GVT, High-Glossy, Parking"
        aria-label="Search factories and tiles"
        style={{ width: '100%', boxSizing: 'border-box', padding: '14px 16px', fontSize: 16, borderRadius: 12, border: '2px solid ' + G, background: '#111', color: '#fff', outline: 'none' }}
      />
      {loading ? <div style={{ color: '#aaa', fontSize: 13, marginTop: 8 }}>Loading catalog...</div> : null}
      {q.trim().length >= 2 && !loading && arr(res.f).length === 0 && arr(res.p).length === 0 ? (
        <div style={{ color: '#aaa', fontSize: 14, marginTop: 10 }}>No matching factory or design found.</div>
      ) : null}
      {arr(res.f).length ? <div style={{ margin: '12px 0 6px', color: G, fontSize: 13, fontWeight: 700 }}>Factories</div> : null}
      {arr(res.f).map((f) => (
        <div key={'f' + f.id} style={card}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>{f.business_name || f.name}</div>
            <div style={{ color: '#999', fontSize: 12 }}>{[f.city, f.state].filter(Boolean).join(', ')}{f.verified ? ' - Verified' : ''}</div>
          </div>
          <button onClick={() => open(f, null)} style={{ padding: '10px 12px', minHeight: 44, background: G, color: '#000', fontWeight: 700, border: 'none', borderRadius: 8, fontSize: 13 }}>Open Showroom</button>
        </div>
      ))}
      {arr(res.p).length ? <div style={{ margin: '12px 0 6px', color: G, fontSize: 13, fontWeight: 700 }}>Tile designs</div> : null}
      {arr(res.p).map((p) => {
        const f = facMap[String(p.factory_id)] || null;
        const img = imgOf(p);
        return (
          <div key={'p' + p.id} style={card}>
            <div style={{ width: 52, height: 52, borderRadius: 8, background: '#2a2a2a', backgroundImage: img ? 'url(' + img + ')' : 'none', backgroundSize: 'cover', backgroundPosition: 'center', flex: '0 0 auto' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>{p.design_code || p.name}{p.design_code && p.name ? ' - ' + p.name : ''}</div>
              <div style={{ color: '#999', fontSize: 12 }}>{[normSize(p) ? normSize(p) + ' mm' : '', p.finish, p.body_type].filter(Boolean).join(' - ')}</div>
              <div style={{ color: '#777', fontSize: 11 }}>{f ? (f.business_name || f.name) : ''}</div>
            </div>
            <button onClick={() => open(f, p)} disabled={!f} style={{ padding: '10px 10px', minHeight: 44, background: G, color: '#000', fontWeight: 700, border: 'none', borderRadius: 8, fontSize: 12, opacity: f ? 1 : 0.4 }}>Open in 3D Showroom</button>
          </div>
        );
      })}
    </div>
  );
}

