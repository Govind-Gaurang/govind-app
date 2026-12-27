'use client';
import { useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { SIZES, BODIES, FINISHES, deriveSpecs, shortSize, packingFor } from '../../../lib/tiles/specs';
import { extractCatalog, arrangeConcepts } from '../../../lib/tiles/pdfExtract';

const S = {
  box: { background: '#fff', border: '1.5px solid #d4a84b', borderRadius: 14, padding: 14, marginTop: 12 },
  in: { padding: '8px 9px', border: '1px solid #cfc8b8', borderRadius: 8, fontSize: 13, width: '100%', boxSizing: 'border-box' },
  lb: { fontSize: 11, fontWeight: 700, color: '#5a5242', marginBottom: 3, display: 'block' },
  btn: { background: '#14110c', color: '#d4a84b', border: 0, borderRadius: 10, padding: '11px 16px', fontWeight: 800, cursor: 'pointer', fontSize: 13.5 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10, marginTop: 12 },
};

const GRIDS = {
  auto: null,
  one: new Array(1, 1),
  two: new Array(2, 1),
  four: new Array(2, 2),
  six: new Array(3, 2),
};

function findSize(re) {
  return SIZES.find((x) => re.test(x)) || '';
}

function detectSizeFromText(txt) {
  const s = String(txt || '').toLowerCase().replace(/\s+/g, '');
  if (/600x1200|2x4ft/.test(s)) return findSize(/600x1200/);
  if (/300x450|12x18/.test(s)) return findSize(/300x450/);
  if (/600x600|2x2ft/.test(s)) return findSize(/600x600/);
  if (/1200x600|4x2ft/.test(s)) return findSize(/1200x600/);
  if (/400x400|16x16/.test(s)) return findSize(/400x400/);
  if (/800x2400|15mm/.test(s)) return findSize(/800x2400/);
  if (/1200x1800|4x6ft/.test(s)) return findSize(/1200x1800/);
  if (/1200x2400|4x8ft/.test(s)) return findSize(/1200x2400/);
  return '';
}

function defaultSize() {
  return SIZES.find((x) => /600x1200/.test(x)) || SIZES[0];
}

export default function PdfImporter({ factoryId, onPublished }) {
  const firstSize = defaultSize();
  const firstPack = packingFor(firstSize);
  const [file, setFile] = useState(null);
  const [def, setDef] = useState({
    size: firstSize, body: BODIES[1] || BODIES[0], finish: FINISHES[0], inr: '680', usd: '8.5',
    shade: 'S1', stock: '500', layout: 'auto', pcs: String(firstPack.pcs_per_box), sqft: String(firstPack.sqft_per_box),
  });
  const [tiles, setTiles] = useState([]);
  const [verifiedLock, setVerifiedLock] = useState(false);
  const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef(null);
  const set = (k, v) => setDef((d) => ({ ...d, [k]: v }));

  function setDefSize(size) {
    const p = packingFor(size);
    setDef((d) => ({ ...d, size, pcs: String(p.pcs_per_box), sqft: String(p.sqft_per_box) }));
  }

  async function extract() {
    if (!file) return;
    setBusy(true);
    setTiles([]);
    setVerifiedLock(false);
    abort.current = new AbortController();
    const grid = GRIDS[def.layout] || null;
    try {
      const res = await extractCatalog(file, {
        grid,
        signal: abort.current.signal,
        onProgress: (p, n) => setProg('Rendering & scanning page ' + p + '/' + n + '...'),
      });
      const list = Array.isArray(res) ? res : [];
      setTiles(list.map((t) => {
        const guessed = detectSizeFromText((t.name || '') + ' ' + (t.code || ''));
        const size = guessed || def.size;
        const pack = size === def.size ? { pcs_per_box: Number(def.pcs) || packingFor(size).pcs_per_box, sqft_per_box: Number(def.sqft) || packingFor(size).sqft_per_box } : packingFor(size);
        return {
          ...t,
          include: t.include === undefined ? true : t.include,
          size,
          body: def.body,
          finish: def.finish,
          inr: def.inr,
          shade: def.shade,
          stock: def.stock,
          pcs: String(pack.pcs_per_box),
          sqft: String(pack.sqft_per_box),
          confident: Boolean(t.code && (guessed || def.size)),
        };
      }));
      setProg('Extracted ' + list.length + ' HD designs. Verify Size, Pieces/Box, Sq.Ft/Box, Shade, Stock and Rate on every card, then Lock and Publish.');
    } catch (e) {
      setProg('Error: ' + (e && e.message ? e.message : e));
    }
    setBusy(false);
  }

  const upd = (id, patch) => setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const updSize = (id, size) => {
    const p = packingFor(size);
    upd(id, { size, pcs: String(p.pcs_per_box), sqft: String(p.sqft_per_box) });
  };
  const setAll = (val) => setTiles((ts) => ts.map((t) => ({ ...t, include: val })));
  async function insertSku(row) {
    let res = await supabase.from('tile_skus').insert(row);
    if (res.error && /pcs_per_box|sqft_per_box/i.test(String(res.error.message || ''))) {
      const slim = { ...row };
      delete slim.pcs_per_box;
      delete slim.sqft_per_box;
      res = await supabase.from('tile_skus').insert(slim);
    }
    return res;
  }

  async function publish() {
    const chosen = tiles.filter((t) => t.include);
    if (!chosen.length) return;
    if (!verifiedLock) {
      setProg('Please tick "All Sizes, Pieces/Box & Rates Verified" before publishing.');
      return;
    }
    const bad = chosen.filter((t) => !(Number(t.pcs) > 0) || !(Number(t.sqft) > 0));
    if (bad.length) {
      setProg('Pieces/Box and Sq.Ft/Box must be filled for every selected tile (' + bad.length + ' missing).');
      return;
    }
    setBusy(true);
    try {
      const stamp = Date.now();
      const made = [];
      for (let i = 0; i < chosen.length; i++) {
        const t = chosen[i];
        setProg('Locking & publishing ' + (i + 1) + '/' + chosen.length + '...');
        const spec = deriveSpecs(t.body, t.size);
        const path = factoryId + '/' + stamp + '/' + t.code + '-' + i + '.jpg';
        const up = await supabase.storage.from('tile-media').upload(path, t.blob, { contentType: 'image/jpeg' });
        if (up.error) throw up.error;
        const url = supabase.storage.from('tile-media').getPublicUrl(path).data.publicUrl;

        const sizeKey = shortSize(t.size);
        const { data: prod, error: e1 } = await supabase.from('tile_products').insert({
          factory_id: factoryId,
          name: t.name,
          design_code: t.code,
          size_code: sizeKey,
          size_label: t.size,
          body_type: t.body,
          finish: t.finish,
          thickness_mm: spec.thickness,
          grade: t.shade || spec.grade,
          water_absorption: spec.water,
          random_faces: t.faces !== undefined && t.faces !== null ? t.faces : spec.faces,
          verified: true,
        }).select().single();
        if (e1) throw e1;

        const inrVal = Number(t.inr) || Number(def.inr) || 650;
        const usdVal = Number(def.usd) || Number((inrVal / 84.5).toFixed(2));
        const stockVal = Number(t.stock) || Number(def.stock) || 500;
        const e2 = (await insertSku({
          product_id: prod.id,
          sku_code: t.code + '-' + sizeKey.replace(/\s+/g, '') + '-' + (t.shade || 'S1'),
          price_per_box_inr: inrVal,
          price_inr: inrVal,
          price_usd: usdVal,
          stock_boxes: stockVal,
          pcs_per_box: Number(t.pcs),
          sqft_per_box: Number(t.sqft),
        })).error;
        if (e2) throw e2;

        const { error: e3 } = await supabase.from('tile_media').insert({
          product_id: prod.id,
          image_url: url,
          url,
          kind: 'CLEAN_CUT',
          face_index: 0,
          sort: 0,
          sort_order: 0,
        });
        if (e3) throw e3;
        made.push({ ...t, productId: prod.id, sizeKey });
      }

      const bySize = {};
      made.forEach((m) => {
        if (!bySize[m.sizeKey]) bySize[m.sizeKey] = [];
        bySize[m.sizeKey].push(m);
      });

      let totalPanels = 0;
      for (const rackSize of Object.keys(bySize)) {
        let { data: rack } = await supabase.from('tile_racks').select('id').eq('factory_id', factoryId).eq('size_key', rackSize).maybeSingle();
        if (!rack) {
          const r = await supabase.from('tile_racks').insert({ factory_id: factoryId, size_key: rackSize, title: rackSize + ' Rack' }).select().single();
          if (r.error) throw r.error;
          rack = r.data;
        }
        const sets = arrangeConcepts(bySize[rackSize]);
        totalPanels += sets.length;
        for (let s = 0; s < sets.length; s++) {
          const { data: panel, error: e4 } = await supabase.from('tile_rack_panels')
            .insert({ rack_id: rack.id, panel_no: (Date.now() % 10000) + s + 1, concept: 'LIGHT/HIGHLIGHTER/DARK/FLOOR' }).select().single();
          if (e4) throw e4;
          const rows = Object.entries(sets[s]).map(([role, t], k) => ({ panel_id: panel.id, product_id: t.productId, role, sort: k }));
          const { error: e5 } = await supabase.from('tile_rack_panel_items').insert(rows);
          if (e5) throw e5;
        }
      }

      setProg('LOCKED & LIVE. Published ' + made.length + ' HD tiles into ' + totalPanels + ' 3D showroom panels and the catalog.');
      setTiles([]);
      setVerifiedLock(false);
      if (onPublished) onPublished();
    } catch (e) {
      setProg('Publish failed: ' + ((e && e.message) || e));
    }
    setBusy(false);
  }
  const Sel = ({ label, k, opts }) => (
    <div>
      <label style={S.lb}>{label}</label>
      <select style={S.in} value={def[k]} onChange={(e) => set(k, e.target.value)}>
        {(Array.isArray(opts) ? opts : []).map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  const includedCount = tiles.filter((t) => t.include).length;

  return (
    <div style={S.box}>
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>Smart PDF Catalog Extractor + Rate &amp; Stock Lock</h3>
      <p style={{ color: '#6b6354', fontSize: 12, margin: '0 0 10px' }}>Upload factory PDF (20-100 pages). Every tile photo is extracted in HD. Check Size, Pieces/Box, Sq.Ft/Box, Shade, Stock and Rate on each card, then Lock to publish to Slide 1 (Catalog) and the 3D Showroom racks.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div>
          <label style={S.lb}>Default Size</label>
          <select style={S.in} value={def.size} onChange={(e) => setDefSize(e.target.value)}>
            {SIZES.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <Sel label="Body Type" k="body" opts={BODIES} />
        <Sel label="Default Finish" k="finish" opts={FINISHES} />
        <div>
          <label style={S.lb}>Tiles per page</label>
          <select style={S.in} value={def.layout} onChange={(e) => set('layout', e.target.value)}>
            <option value="auto">Auto-detect</option>
            <option value="one">1 per page</option>
            <option value="two">2 (side by side)</option>
            <option value="four">4 (2x2)</option>
            <option value="six">6 (3x2)</option>
          </select>
        </div>
        <div><label style={S.lb}>Default Rate / Box (INR)</label><input style={S.in} type="number" value={def.inr} onChange={(e) => set('inr', e.target.value)} /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div><label style={S.lb}>Shade</label><input style={S.in} value={def.shade} onChange={(e) => set('shade', e.target.value)} placeholder="S1" /></div>
          <div><label style={S.lb}>Stock (Box)</label><input style={S.in} type="number" value={def.stock} onChange={(e) => set('stock', e.target.value)} /></div>
        </div>
        <div><label style={S.lb}>Default Pieces / Box</label><input style={S.in} type="number" value={def.pcs} onChange={(e) => set('pcs', e.target.value)} /></div>
        <div><label style={S.lb}>Default Sq.Ft / Box</label><input style={S.in} type="number" step="0.01" value={def.sqft} onChange={(e) => set('sqft', e.target.value)} /></div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="file" accept="application/pdf" onChange={(e) => setFile((e.target.files && e.target.files[0]) || null)} />
        <button type="button" style={{ ...S.btn, opacity: busy || !file ? 0.5 : 1 }} disabled={busy || !file} onClick={extract}>Extract HD Tiles</button>
        {busy && <button type="button" style={{ ...S.btn, background: '#64748b', color: '#fff' }} onClick={() => { if (abort.current) abort.current.abort(); }}>Stop</button>}
      </div>
      {prog && <p style={{ fontSize: 12.5, fontWeight: 700, color: '#8a5a12', margin: '8px 0 0' }}>{prog}</p>}

      {tiles.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" style={{ ...S.btn, padding: '8px 12px', fontSize: 12.5 }} onClick={() => setAll(true)}>Select All</button>
            <button type="button" style={{ ...S.btn, padding: '8px 12px', fontSize: 12.5, background: '#64748b', color: '#fff' }} onClick={() => setAll(false)}>Unselect All</button>
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{includedCount} of {tiles.length} selected</span>
          </div>

          <div style={S.grid}>
            {tiles.map((t) => (
              <div key={t.id} style={{ border: t.include ? (t.confident ? '2px solid #16a34a' : '2px solid #eab308') : '1px solid #ddd', borderRadius: 10, padding: 8, opacity: t.include ? 1 : 0.45, background: '#fafafa' }}>
                <img src={t.preview} alt={t.code} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 6 }} />
                <input style={{ ...S.in, marginTop: 5, fontWeight: 700 }} placeholder="Design Code" value={t.code || ''} onChange={(e) => upd(t.id, { code: e.target.value })} />
                <input style={{ ...S.in, marginTop: 4 }} placeholder="Design Name" value={t.name || ''} onChange={(e) => upd(t.id, { name: e.target.value })} />
                <select style={{ ...S.in, marginTop: 4 }} value={t.size} onChange={(e) => updSize(t.id, e.target.value)}>
                  {SIZES.map((sz) => <option key={sz}>{sz}</option>)}
                </select>
                <select style={{ ...S.in, marginTop: 4 }} value={t.finish} onChange={(e) => upd(t.id, { finish: e.target.value })}>
                  {FINISHES.map((f) => <option key={f}>{f}</option>)}
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 4 }}>
                  <div><span style={{ fontSize: 10, color: '#6b6354' }}>Pieces / Box</span><input style={S.in} type="number" value={t.pcs} onChange={(e) => upd(t.id, { pcs: e.target.value })} /></div>
                  <div><span style={{ fontSize: 10, color: '#6b6354' }}>Sq.Ft / Box</span><input style={S.in} type="number" step="0.01" value={t.sqft} onChange={(e) => upd(t.id, { sqft: e.target.value })} /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 4 }}>
                  <div><span style={{ fontSize: 10, color: '#6b6354' }}>Rate / Box (INR)</span><input style={S.in} type="number" value={t.inr} onChange={(e) => upd(t.id, { inr: e.target.value })} /></div>
                  <div><span style={{ fontSize: 10, color: '#6b6354' }}>Ready Stock (Box)</span><input style={S.in} type="number" value={t.stock} onChange={(e) => upd(t.id, { stock: e.target.value })} /></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                  <div><span style={{ fontSize: 10, color: '#6b6354' }}>Shade</span><input style={{ ...S.in, width: 60, padding: '4px 6px' }} placeholder="S1" value={t.shade || ''} onChange={(e) => upd(t.id, { shade: e.target.value })} /></div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                    <input type="checkbox" checked={!!t.include} onChange={(e) => upd(t.id, { include: e.target.checked })} /> P.{t.page}
                  </label>
                </div>
              </div>
            ))}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, padding: 10, background: '#fef9c3', border: '1px solid #eab308', borderRadius: 10, fontSize: 12.5, fontWeight: 800, color: '#713f12' }}>
            <input type="checkbox" checked={verifiedLock} onChange={(e) => setVerifiedLock(e.target.checked)} />
            All Sizes, Pieces/Box &amp; Rates Verified - Lock &amp; Publish
          </label>

          <button type="button" style={{ ...S.btn, width: '100%', marginTop: 10, background: verifiedLock ? '#E23744' : '#94a3b8', color: '#fff' }} disabled={busy || !verifiedLock || !includedCount} onClick={publish}>
            Lock &amp; Publish {includedCount} Tiles to Catalog and 3D Showroom
          </button>
        </>
      )}
    </div>
  );
}
