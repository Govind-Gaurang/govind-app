'use client';

import { useCallback, useEffect, useState } from 'react';
import TileCard from './TileCard';
import Sanitaryware from './Sanitaryware';
import Visualizer from './Visualizer';

export default function TilesApp() {
  const [tab, setTab] = useState('tiles');
  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [zone, setZone] = useState('');
  const [vizProduct, setVizProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      sizes.forEach((s) => qs.append('size', s));
      finishes.forEach((f) => qs.append('finish', f));
      if (zone) qs.set('zone', zone);
      const r = await fetch(`/api/tiles/catalog?${qs}`);
      const j = await r.json();
      setItems(j.items || []);
      setFacets(j.facets || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [sizes, finishes, zone]);

  useEffect(() => { load(); }, [load]);

  const toggle = (arr, set, k) => set(arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);
  const pillStyle = (on) => ({
    flexShrink: 0,
    padding: '7px 14px',
    borderRadius: 99,
    border: on ? '1.5px solid #D97706' : '1px solid #CBD5E1',
    background: on ? '#D97706' : '#fff',
    color: on ? '#fff' : '#0F172A',
    fontWeight: 700,
    fontSize: 12.5,
    cursor: 'pointer'
  });

  return (
    <div style={{ minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 30, background: '#0F172A', color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 99, background: '#FACC15', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900 }}>G</div>
          <div style={{ lineHeight: 1.2 }}>
            <h1 style={{ margin: 0, fontSize: 15, fontWeight: 900, letterSpacing: 0.4, color: '#FACC15' }}>MORBI TILES &amp; SANITARYWARE</h1>
            <p style={{ margin: 0, fontSize: 11.5, color: '#CBD5E1', fontWeight: 600 }}>by Govind</p>
          </div>
        </div>
        <a href="/tiles/partner" style={{ padding: '7px 12px', borderRadius: 99, background: '#1E293B', border: '1px solid #334155', color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>
          Factory Portal →
        </a>
      </header>

      <nav style={{ position: 'sticky', top: 66, zIndex: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#fff', borderBottom: '1px solid #E2E8F0' }}>
        {[
          { id: 'tiles', label: 'TILES SHOWROOM' },
          { id: 'sanitary', label: 'SANITARYWARE' }
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button key={t.id} type="button" onClick={() => setTab(t.id)}
              style={{ padding: '13px 8px', border: 0, borderBottom: active ? '3px solid #D97706' : '3px solid transparent', background: '#fff', color: active ? '#B45309' : '#64748B', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
              {t.label}
            </button>
          );
        })}
      </nav>

      {tab === 'tiles' ? (
        <main style={{ maxWidth: 1140, margin: '0 auto', padding: 14 }}>
          {[
            { kind: 'zone', title: 'Room / Application' },
            { kind: 'size', title: 'Size (Auto-Updated)' },
            { kind: 'finish', title: 'Finish & Surface' }
          ].map(({ kind, title }) => {
            const list = facets.filter((f) => f.kind === kind);
            if (kind !== 'zone' && list.length === 0) return null;
            return (
              <section key={kind} style={{ marginBottom: 10 }}>
                <p style={{ margin: '0 0 5px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: 0.5 }}>{title}</p>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                  {kind === 'zone' && (
                    <button type="button" style={pillStyle(zone === '')} onClick={() => setZone('')}>All Rooms</button>
                  )}
                  {list.map((f) => {
                    const on = kind === 'zone'
                      ? zone === f.key
                      : (kind === 'size' ? sizes : finishes).includes(f.key);
                    return (
                      <button key={f.key} type="button" style={pillStyle(on)}
                        onClick={() => (kind === 'zone'
                          ? setZone(on ? '' : f.key)
                          : kind === 'size' ? toggle(sizes, setSizes, f.key) : toggle(finishes, setFinishes, f.key))}>
                        {f.label} <span style={{ opacity: 0.75 }}>({f.n})</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {loading ? (
            <p style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>Loading Morbi Showroom…</p>
          ) : items.length === 0 ? (
            <div style={{ background: '#fff', borderRadius: 18, padding: 28, textAlign: 'center', border: '1px solid #E2E8F0', marginTop: 12 }}>
              <b style={{ fontSize: 16 }}>No Tiles Listed Yet</b>
              <p style={{ fontSize: 13.5, color: '#64748B', margin: '8px 0 14px' }}>
                Morbi ceramic factories &amp; designers can upload Clean &amp; Cut designs from the Partner Portal.
              </p>
              <a href="/tiles/partner" style={{ display: 'inline-block', padding: '11px 20px', borderRadius: 12, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 13.5, textDecoration: 'none' }}>
                Open Morbi Ceramic Partner Portal →
              </a>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 16, marginTop: 12 }}>
              {items.map((p) => <TileCard key={p.id} p={p} onVisualize={() => setVizProduct(p)} />)}
            </div>
          )}
        </main>
      ) : (
        <Sanitaryware />
      )}

      {vizProduct && <Visualizer product={vizProduct} onClose={() => setVizProduct(null)} />}
    </div>
  );
}
