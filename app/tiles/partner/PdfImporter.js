'use client';
import { useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { SIZES, BODIES, FINISHES, deriveSpecs, shortSize } from '../../../lib/tiles/specs';
import { extractCatalog, arrangeConcepts } from '../../../lib/tiles/pdfExtract';

const S = {
  box: { background: '#fff', border: '1.5px solid #d4a84b', borderRadius: 14, padding: 16, marginTop: 18 },
  in: { padding: '9px 10px', border: '1px solid #cfc8b8', borderRadius: 8, fontSize: 13.5, width: '100%', boxSizing: 'border-box' },
  lb: { fontSize: 11.5, fontWeight: 700, color: '#5a5242', marginBottom: 4, display: 'block' },
  btn: { background: '#14110c', color: '#d4a84b', border: 0, borderRadius: 10, padding: '11px 18px', fontWeight: 800, cursor: 'pointer', fontSize: 13.5 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 10, marginTop: 14 },
};

const GRIDS = {
  auto: null,
  one: new Array(1, 1),
  two: new Array(2, 1),
  four: new Array(2, 2),
  six: new Array(3, 2),
};

export default function PdfImporter({ factoryId }) {
  const [file, setFile] = useState(null);
  const [def, setDef] = useState({ size: SIZES.at(3), body: BODIES.at(1), finish: FINISHES.at(0), inr: '680', usd: '8.5', layout: 'auto' });
  const [tiles, setTiles] = useState([]);
  const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef(null);
  const set = (k, v) => setDef((d) => ({ ...d, [k]: v }));

  async function extract() {
    if (!file) return;
    setBusy(true);
    setTiles([]);
    abort.current = new AbortController();
    const grid = GRIDS[def.layout] || null;
    try {
      const res = await extractCatalog(file, {
        grid,
        signal: abort.current.signal,
        onProgress: (p, n) => setProg(`Rendering page ${p}/${n}…`),
      });
      setTiles(res.map((t) => ({ ...t, size: def.size, body: def.body, finish: def.finish })));
      setProg(`Extracted ${res.length} HD tile designs!`);
    } catch (e) {
      setProg('Error: ' + e.message);
    }
    setBusy(false);
  }

  const upd = (id, patch) => setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  async function publish() {
    const chosen = tiles.filter((t) => t.include);
    if (!chosen.length) return;
    setBusy(true);
    try {
      const stamp = Date.now();
      const made = [];
      for (let i = 0; i < chosen.length; i++) {
        const t = chosen[i];
        setProg(`Publishing ${i + 1}/${chosen.length}…`);
        const spec = deriveSpecs(t.body, t.size);
        const path = `${factoryId}/${stamp}/${t.code}-${i}.jpg`;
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
          grade: spec.grade,
          water_absorption: spec.water,
          random_faces: t.faces ?? spec.faces,
          verified: true,
        }).select().single();
        if (e1) throw e1;

        const inrVal = Number(def.inr) || 650;
        const usdVal = Number(def.usd) || Number((inrVal / 84.5).toFixed(2));
        const { error: e2 } = await supabase.from('tile_skus').insert({
          product_id: prod.id,
          sku_code: `${t.code}-${sizeKey.replace(/\s+/g, '')}`,
          price_per_box_inr: inrVal,
          price_inr: inrVal,
          price_usd: usdVal,
        });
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
        made.push({ ...t, productId: prod.id });
      }

      const rackSize = shortSize(def.size);
      let { data: rack } = await supabase.from('tile_racks').select('id').eq('factory_id', factoryId).eq('size_key', rackSize).maybeSingle();
      if (!rack) {
        const r = await supabase.from('tile_racks').insert({ factory_id: factoryId, size_key: rackSize, title: `${rackSize} Rack` }).select().single();
        if (r.error) throw r.error;
        rack = r.data;
      }

      const sets = arrangeConcepts(made);
      for (let s = 0; s < sets.length; s++) {
        const { data: panel, error: e4 } = await supabase.from('tile_rack_panels')
          .insert({ rack_id: rack.id, panel_no: s + 1, concept: 'LIGHT/HIGHLIGHTER/DARK/FLOOR' }).select().single();
        if (e4) throw e4;
        const rows = Object.entries(sets[s]).map(([role, t], k) => ({ panel_id: panel.id, product_id: t.productId, role, sort: k }));
        const { error: e5 } = await supabase.from('tile_rack_panel_items').insert(rows);
        if (e5) throw e5;
      }

      setProg(`Published ${made.length} HD tiles into ${sets.length} 3D showroom panels!`);
      setTiles([]);
    } catch (e) {
      setProg('Publish failed: ' + (e.message || e));
    }
    setBusy(false);
  }

  const Sel = ({ label, k, opts }) => (
    <div>
      <label style={S.lb}>{label}</label>
      <select style={S.in} value={def[k]} onChange={(e) => set(k, e.target.value)}>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={S.box}>
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>1-Click PDF Catalog Auto-Importer</h3>
      <p style={{ color: '#6b6354', fontSize: 12.5, margin: '0 0 12px' }}>Upload your factory PDF catalog (20–100 pages). Every tile design, code, and body spec is extracted in HD automatically.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Sel label="Default Size" k="size" opts={SIZES} />
        <Sel label="Body Type (Anti-Fraud)" k="body" opts={BODIES} />
        <Sel label="Surface Finish" k="finish" opts={FINISHES} />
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
        <div><label style={S.lb}>Price / Box (INR ₹)</label><input style={S.in} type="number" value={def.inr} onChange={(e) => set('inr', e.target.value)} /></div>
        <div><label style={S.lb}>Export Price / Box (USD $)</label><input style={S.in} type="number" value={def.usd} onChange={(e) => set('usd', e.target.value)} /></div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button type="button" style={{ ...S.btn, opacity: busy || !file ? 0.5 : 1 }} disabled={busy || !file} onClick={extract}>Extract HD Designs</button>
        {busy && <button type="button" style={{ ...S.btn, background: '#64748b', color: '#fff' }} onClick={() => abort.current?.abort()}>Stop</button>}
      </div>
      {prog && <p style={{ fontSize: 12.5, fontWeight: 700, color: '#8a5a12', margin: '8px 0 0' }}>{prog}</p>}

      {tiles.length > 0 && (
        <>
          <div style={S.grid}>
            {tiles.map((t) => (
              <div key={t.id} style={{ border: t.include ? '2px solid #8a5a12' : '1px solid #ddd', borderRadius: 10, padding: 8, opacity: t.include ? 1 : 0.45 }}>
                <img src={t.preview} alt={t.code} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 6 }} />
                <input style={{ ...S.in, marginTop: 6 }} value={t.code} onChange={(e) => upd(t.id, { code: e.target.value })} />
                <input style={{ ...S.in, marginTop: 4 }} value={t.name} onChange={(e) => upd(t.id, { name: e.target.value })} />
                <select style={{ ...S.in, marginTop: 4 }} value={t.finish} onChange={(e) => upd(t.id, { finish: e.target.value })}>
                  {FINISHES.map((f) => <option key={f}>{f}</option>)}
                </select>
                <label style={{ fontSize: 11.5, display: 'block', marginTop: 4 }}>
                  <input type="checkbox" checked={t.include} onChange={(e) => upd(t.id, { include: e.target.checked })} /> Include (Page {t.page})
                </label>
              </div>
            ))}
          </div>
          <button type="button" style={{ ...S.btn, width: '100%', marginTop: 14, background: '#E23744', color: '#fff' }} disabled={busy} onClick={publish}>
            Publish {tiles.filter((t) => t.include).length} Tiles + Build 3D Showroom Panels
          </button>
        </>
      )}
    </div>
  );
}
