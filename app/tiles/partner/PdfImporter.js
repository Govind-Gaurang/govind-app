'use client';
import { useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { SIZES, BODIES, FINISHES, deriveSpecs, shortSize, packingFor } from '../../../lib/tiles/specs';
import { extractCatalog, arrangeConcepts } from '../../../lib/tiles/pdfExtract';

const Y = '#FFC400';
const INK = '#111827';
const AREAS = ['Floor', 'Wall', 'Floor & Wall'];

const S = {
  box: { background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 16, padding: 14, marginTop: 10 },
  in: { padding: '9px 10px', border: '1.5px solid #CBD5E1', borderRadius: 10, fontSize: 13.5, width: '100%', boxSizing: 'border-box', background: '#fff', color: INK, fontWeight: 700 },
  lb: { fontSize: 12, fontWeight: 900, color: '#000', marginBottom: 3, display: 'block' },
  btn: { background: Y, color: INK, border: 0, borderRadius: 12, padding: '13px 16px', fontWeight: 900, cursor: 'pointer', fontSize: 14.5, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnDark: { background: INK, color: Y, border: 0, borderRadius: 12, padding: '12px 14px', fontWeight: 900, cursor: 'pointer', fontSize: 13.5, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginTop: 12 },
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
  const [tiles, setTiles] = useState([]);
  const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef(null);

  async function handlePdf(file) {
    if (!file) return;
    setBusy(true);
    abort.current = new AbortController();
    try {
      const res = await extractCatalog(file, {
        grid: null,
        signal: abort.current.signal,
        onProgress: (p, n) => setProg('Scanning page ' + p + ' of ' + n + '...'),
      });
      const list = Array.isArray(res) ? res : [];
      const mapped = list.map((t, idx) => {
        const guessed = detectSizeFromText((t.name || '') + ' ' + (t.code || ''));
        const size = guessed || firstSize;
        const pack = packingFor(size);
        return {
          ...t,
          id: t.id || ('pdf-' + Date.now() + '-' + idx),
          include: true,
          done: false,
          size,
          customSize: '',
          body: BODIES[1] || BODIES[0],
          finish: FINISHES[0],
          area: 'Floor & Wall',
          inr: '680',
          shade: 'S1',
          stock: '500',
          pcs: String(pack.pcs_per_box || firstPack.pcs_per_box),
          sqft: String(pack.sqft_per_box || firstPack.sqft_per_box),
        };
      });
      setTiles((prev) => [...prev, ...mapped]);
      setProg('Extracted ' + mapped.length + ' tiles. Check details below each photo and press Done.');
    } catch (e) {
      setProg('Error: ' + (e && e.message ? e.message : e));
    }
    setBusy(false);
  }

  function handlePhotos(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const added = files.map((f, idx) => ({
      id: 'cam-' + Date.now() + '-' + idx,
      code: 'TILE-' + String(Math.floor(100 + Math.random() * 900)),
      name: f.name.replace(/\.[^.]+$/, ''),
      preview: URL.createObjectURL(f),
      blob: f,
      page: 'Photo',
      include: true,
      done: false,
      size: firstSize,
      customSize: '',
      body: BODIES[1] || BODIES[0],
      finish: FINISHES[0],
      area: 'Floor & Wall',
      inr: '680',
      shade: 'S1',
      stock: '500',
      pcs: String(firstPack.pcs_per_box),
      sqft: String(firstPack.sqft_per_box),
    }));
    setTiles((prev) => [...prev, ...added]);
    setProg('Added ' + added.length + ' tile photo(s). Fill size, pieces/box & price below.');
  }

  const upd = (id, patch) => setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const updSize = (id, size) => {
    if (size === 'OTHER') { upd(id, { size: 'OTHER' }); return; }
    const p = packingFor(size);
    upd(id, { size, customSize: '', pcs: String(p.pcs_per_box), sqft: String(p.sqft_per_box) });
  };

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
    setBusy(true);
    try {
      const stamp = Date.now();
      const made = [];
      for (let i = 0; i < chosen.length; i++) {
        const t = chosen[i];
        const finalSize = t.size === 'OTHER' ? (t.customSize.trim() || 'Custom Size') : t.size;
        setProg('Publishing ' + (i + 1) + ' of ' + chosen.length + '...');
        const spec = deriveSpecs(t.body, finalSize);
        const path = factoryId + '/' + stamp + '/' + (t.code || 'T') + '-' + i + '.jpg';
        const up = await supabase.storage.from('tile-media').upload(path, t.blob, { contentType: t.blob.type || 'image/jpeg' });
        if (up.error) throw up.error;
        const url = supabase.storage.from('tile-media').getPublicUrl(path).data.publicUrl;

        const sizeKey = shortSize(finalSize);
        const { data: prod, error: e1 } = await supabase.from('tile_products').insert({
          factory_id: factoryId,
          name: (t.name || t.code || 'Tile') + ' (' + t.area + ')',
          design_code: t.code || ('T-' + (i + 1)),
          size_code: sizeKey,
          size_label: finalSize,
          body_type: t.body,
          finish: t.finish,
          thickness_mm: spec.thickness,
          grade: t.shade || spec.grade,
          water_absorption: spec.water,
          random_faces: t.faces ?? spec.faces,
          verified: true,
        }).select().single();
        if (e1) throw e1;

        const inrVal = Number(t.inr) || 680;
        const e2 = (await insertSku({
          product_id: prod.id,
          sku_code: (t.code || 'T') + '-' + sizeKey.replace(/\s+/g, '') + '-' + (t.shade || 'S1'),
          price_per_box_inr: inrVal,
          price_inr: inrVal,
          price_usd: Number((inrVal / 84.5).toFixed(2)),
          stock_boxes: Number(t.stock) || 500,
          pcs_per_box: Number(t.pcs) || 2,
          sqft_per_box: Number(t.sqft) || 15.5,
        })).error;
        if (e2) throw e2;

        const { error: e3 } = await supabase.from('tile_media').insert({
          product_id: prod.id, image_url: url, url, kind: 'CLEAN_CUT', face_index: 0, sort: 0, sort_order: 0,
        });
        if (e3) throw e3;
        made.push({ ...t, productId: prod.id, sizeKey });
      }

      const bySize = {};
      made.forEach((m) => { if (!bySize[m.sizeKey]) bySize[m.sizeKey] = []; bySize[m.sizeKey].push(m); });
      for (const rackSize of Object.keys(bySize)) {
        let { data: rack } = await supabase.from('tile_racks').select('id').eq('factory_id', factoryId).eq('size_key', rackSize).maybeSingle();
        if (!rack) {
          const r = await supabase.from('tile_racks').insert({ factory_id: factoryId, size_key: rackSize, title: rackSize + ' Rack' }).select().single();
          if (!r.error) rack = r.data;
        }
        if (rack) {
          const sets = arrangeConcepts(bySize[rackSize]);
          for (let s = 0; s < sets.length; s++) {
            const { data: panel } = await supabase.from('tile_rack_panels').insert({ rack_id: rack.id, panel_no: (Date.now() % 10000) + s + 1, concept: 'LIGHT/HIGHLIGHTER/DARK/FLOOR' }).select().single();
            if (panel) {
              const rows = Object.entries(sets[s]).map(([role, item], k) => ({ panel_id: panel.id, product_id: item.productId, role, sort: k }));
              await supabase.from('tile_rack_panel_items').insert(rows);
            }
          }
        }
      }

      setProg('LIVE! Published ' + made.length + ' tiles to Catalog & 3D Showroom. Add more PDF or Photos anytime.');
      setTiles([]);
      if (onPublished) onPublished();
    } catch (e) {
      setProg('Publish failed: ' + ((e && e.message) || e));
    }
    setBusy(false);
  }
  const includedCount = tiles.filter((t) => t.include).length;

  return (
    <div style={S.box}>
      <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 900, color: '#000' }}>Catalog &amp; Tiles Upload</h3>
      <p style={{ color: '#4B5563', fontSize: 12.5, margin: '0 0 12px' }}>Upload full PDF catalog, part PDFs, or take direct photos from Camera / Gallery.</p>

      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ ...S.btn, width: '100%', boxSizing: 'border-box' }}>
          <span>Upload PDF Catalog (Full or Parts)</span>
          <input type="file" accept="application/pdf" style={{ display: 'none' }} disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; handlePdf(f); }} />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={S.btnDark}>
            <span>Camera</span>
            <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} disabled={busy} onChange={(e) => { handlePhotos(e.target.files); e.target.value = ''; }} />
          </label>
          <label style={S.btnDark}>
            <span>Gallery</span>
            <input type="file" accept="image/*" multiple style={{ display: 'none' }} disabled={busy} onChange={(e) => { handlePhotos(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
      </div>

      {busy && <button type="button" style={{ ...S.btnDark, width: '100%', marginTop: 8, background: '#DC2626', color: '#fff' }} onClick={() => abort.current?.abort()}>Stop Scanning</button>}
      {prog && <p style={{ fontSize: 12.5, fontWeight: 800, color: '#111827', background: '#FEF9C3', padding: 9, borderRadius: 10, margin: '10px 0 0' }}>{prog}</p>}

      {tiles.length > 0 && (
        <>
          <div style={S.grid}>
            {tiles.map((t, idx) => (
              <div key={t.id} style={{ border: t.done ? '2.5px solid #16A34A' : '2px solid #111827', borderRadius: 14, padding: 10, background: t.done ? '#F0FDF4' : '#fff', opacity: t.include ? 1 : 0.45 }}>
                <div style={{ position: 'relative' }}>
                  <img src={t.preview} alt={t.code} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 10 }} />
                  <span style={{ position: 'absolute', bottom: 8, left: 8, background: '#111827', color: '#fff', fontWeight: 900, fontSize: 12, padding: '3px 8px', borderRadius: 6 }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div style={{ marginTop: 8 }}>
                  <span style={S.lb}>Design Name / Code</span>
                  <input style={S.in} value={t.code || ''} onChange={(e) => upd(t.id, { code: e.target.value, name: e.target.value })} />
                </div>

                <div style={{ marginTop: 6 }}>
                  <span style={S.lb}>Tiles Size</span>
                  <select style={S.in} value={t.size} onChange={(e) => updSize(t.id, e.target.value)}>
                    {SIZES.map((sz) => <option key={sz} value={sz}>{sz}</option>)}
                    <option value="OTHER">Other (Custom Size)</option>
                  </select>
                  {t.size === 'OTHER' && (
                    <input style={{ ...S.in, marginTop: 5 }} placeholder="Enter size e.g. 900x1800 mm" value={t.customSize} onChange={(e) => upd(t.id, { customSize: e.target.value })} />
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
                  <div>
                    <span style={S.lb}>Pcs / Box</span>
                    <input style={S.in} type="number" value={t.pcs} onChange={(e) => upd(t.id, { pcs: e.target.value })} />
                  </div>
                  <div>
                    <span style={S.lb}>Box Price (₹)</span>
                    <input style={S.in} type="number" value={t.inr} onChange={(e) => upd(t.id, { inr: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
                  <div>
                    <span style={S.lb}>Type / Finish</span>
                    <select style={S.in} value={t.finish} onChange={(e) => upd(t.id, { finish: e.target.value })}>
                      {FINISHES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <span style={S.lb}>Floor / Wall</span>
                    <select style={S.in} value={t.area} onChange={(e) => upd(t.id, { area: e.target.value })}>
                      {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                  <button type="button" onClick={() => upd(t.id, { done: !t.done, include: true })} style={{ padding: '9px 6px', borderRadius: 10, border: 0, background: t.done ? '#16A34A' : INK, color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>
                    {t.done ? 'Done ✓ (Edit)' : 'Done ✓'}
                  </button>
                  <button type="button" onClick={() => upd(t.id, { include: !t.include })} style={{ padding: '9px 6px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#fff', color: '#DC2626', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                    {t.include ? 'Skip' : 'Include'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button type="button" style={{ ...S.btn, width: '100%', marginTop: 14, background: '#16A34A', color: '#fff', fontSize: 15.5 }} disabled={busy || !includedCount} onClick={publish}>
            Publish {includedCount} Tiles to Catalog &amp; 3D Showroom
          </button>
        </>
      )}
    </div>
  );
}
