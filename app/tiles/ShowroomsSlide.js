'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { supabase } from '../../lib/supabase';
import { GOLD, T } from './lib';

const Showroom3D = dynamic(() => import('./Showroom3D'), { ssr: false });
const PAGE = 30;
const CLUSTERS = new Array('NH_8A', 'JETPAR_ROAD', 'LAKHDHIRPUR_ROAD', 'RAFALESHWAR', 'THANGADH');
const CLUSTER_LABELS = {
  NH_8A: '8A National Highway',
  JETPAR_ROAD: 'Jetpar Road',
  LAKHDHIRPUR_ROAD: 'Lakhdhirpur Road',
  RAFALESHWAR: 'Rafaleshwar',
  THANGADH: 'Thangadh'
};

export default function ShowroomsSlide({ lang, country }) {
  const t = T[lang] || T.en;
  const [feat, setFeat] = useState(null);
  const [list, setList] = useState(new Array());
  const [cluster, setCluster] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(true);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    supabase.from('tile_factories').select('*').eq('is_featured', true).limit(1).maybeSingle()
      .then(({ data }) => setFeat(data));
  }, []);

  useEffect(() => {
    const t0 = setTimeout(async () => {
      let qy = supabase.from('tile_factories').select('*').eq('is_featured', false).order('business_name').range(page * PAGE, page * PAGE + PAGE - 1);
      if (cluster) qy = qy.eq('cluster', cluster);
      const s = q.trim();
      if (/^\d+(\.\d+)?x\d+(\.\d+)?$/i.test(s)) qy = qy.contains('sizes', new Array(s.toLowerCase()));
      else if (s) qy = qy.or(`name.ilike.%${s}%,business_name.ilike.%${s}%`);
      const { data } = await qy;
      setList((prev) => (page === 0 ? data || new Array() : prev.concat(data || new Array())));
      setMore((data || new Array()).length === PAGE);
    }, 250);
    return () => clearTimeout(t0);
  }, [cluster, q, page]);

  const chip = (c, l) => (
    <button key={l} type="button" onClick={() => { setCluster(c); setPage(0); }}
      style={{ whiteSpace: 'nowrap', border: '1px solid #ddd', borderRadius: 16, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', background: cluster === c ? GOLD : '#fff' }}>
      {l}
    </button>
  );

  const badge = (live) => (
    <span style={{ fontSize: 11, fontWeight: 800, color: live ? '#ff3b30' : '#999', display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      <span style={{ animation: live ? 'blinkRed 1s infinite' : 'none' }}>●</span>{live ? t.live : t.closed}
    </span>
  );

  const fName = (row) => row?.name || row?.business_name || 'Morbi Showroom';

  return (
    <div style={{ padding: 12, maxWidth: 720, margin: '0 auto' }}>
      {feat && (
        <div style={{ background: 'linear-gradient(135deg,#0b0905,#2a1f08 60%,#14110c)', border: `2px solid ${GOLD}`, borderRadius: 18, padding: 18, color: '#fff', boxShadow: `0 6px 28px ${GOLD}55`, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: GOLD, fontSize: 11, letterSpacing: 2, fontWeight: 800 }}>OFFICIAL FLAGSHIP</span>
            <span style={{ background: 'rgba(0,0,0,.65)', padding: '3px 10px', borderRadius: 12 }}>{badge(feat.is_live)}</span>
          </div>
          <h2 style={{ margin: '8px 0 2px', color: GOLD, fontSize: 21, letterSpacing: 0.8 }}>{fName(feat)}</h2>
          <div style={{ fontSize: 12, opacity: 0.85 }}>{CLUSTER_LABELS[feat.cluster] || feat.cluster} · All tile sizes &amp; shapes — 2x2, 2x4, 4x2, 12x18, 600x1200 &amp; more</div>
          <button type="button" onClick={() => setOpen(feat)}
            style={{ marginTop: 12, width: '100%', padding: 12, border: 'none', borderRadius: 10, fontWeight: 800, color: '#111', background: `linear-gradient(90deg,${GOLD},#f5dc8c,${GOLD})`, cursor: 'pointer', fontSize: 13.5 }}>
            {t.enter}
          </button>
        </div>
      )}

      <h3 style={{ margin: '4px 0 8px', fontSize: 16 }}>{t.finder} <span style={{ color: '#888', fontWeight: 600, fontSize: 12 }}>1,200+ Morbi Units</span></h3>
      <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search showroom name or size (2x4)…"
        style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: 10, border: '1px solid #ddd', fontSize: 14, marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
        {chip('', 'All')}
        {CLUSTERS.map((c) => chip(c, CLUSTER_LABELS[c] || c))}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {list.map((f) => (
          <div key={f.id} style={{ background: '#fff', borderRadius: 12, padding: 12, boxShadow: '0 1px 6px rgba(0,0,0,.07)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <b>{fName(f)}</b>
              {badge(f.is_live)}
            </div>
            <div style={{ fontSize: 12, color: '#666', margin: '2px 0 8px' }}>
              {CLUSTER_LABELS[f.cluster] || f.cluster} {f.sizes?.length ? '· ' + f.sizes.slice(0, 5).join(', ') : ''}
            </div>
            <button type="button" onClick={() => setOpen(f)}
              style={{ width: '100%', padding: 9, border: 'none', borderRadius: 8, background: '#14110c', color: GOLD, fontWeight: 700, cursor: 'pointer' }}>
              {t.enter}
            </button>
          </div>
        ))}
      </div>

      {more && list.length >= PAGE && (
        <button type="button" onClick={() => setPage(page + 1)}
          style={{ display: 'block', margin: '16px auto', padding: '10px 24px', borderRadius: 20, border: 'none', background: GOLD, fontWeight: 700, cursor: 'pointer' }}>
          {t.more}
        </button>
      )}
      {open && <Showroom3D factory={open} lang={lang} country={country} onClose={() => setOpen(null)} />}
    </div>
  );
}
