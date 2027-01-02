// app/tiles/partner/PdfImporter.js
'use client';

import { useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { SIZES, BODIES, FINISHES, deriveSpecs, shortSize, packingFor } from '../../../lib/tiles/specs';
import { extractCatalog, arrangeConcepts } from '../../../lib/tiles/pdfExtract';

const Y = '#FFC400';
const INK = '#111827';
const AREAS = ['Floor', 'Wall', 'Floor & Wall'];
const MAX_PDF_MB = 80;

const S = {
  box: { background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 16, padding: 14, marginTop: 10 },
  in: {
    padding: '9px 10px',
    border: '1.5px solid #CBD5E1',
    borderRadius: 10,
    fontSize: 13.5,
    width: '100%',
    boxSizing: 'border-box',
    background: '#fff',
    color: INK,
    fontWeight: 700,
  },
  inOff: {
    padding: '9px 10px',
    border: '1.5px solid #D1D5DB',
    borderRadius: 10,
    fontSize: 13.5,
    width: '100%',
    boxSizing: 'border-box',
    background: '#F8FAFC',
    color: '#111827',
    fontWeight: 700,
    opacity: 0.85,
  },
  lb: { fontSize: 12, fontWeight: 900, color: '#000', marginBottom: 3, display: 'block' },
  btn: {
    background: Y,
    color: INK,
    border: 0,
    borderRadius: 12,
    padding: '13px 16px',
    fontWeight: 900,
    cursor: 'pointer',
    fontSize: 14.5,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnDark: {
    background: INK,
    color: Y,
    border: 0,
    borderRadius: 12,
    padding: '12px 14px',
    fontWeight: 900,
    cursor: 'pointer',
    fontSize: 13.5,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 12,
    marginTop: 12,
  },
};

function findSize(re) {
  return SIZES.find((x) => re.test(x)) || '';
}

function detectSizeFromText(txt) {
  const s = String(txt || '').toLowerCase().replace(/s+/g, '');
  if (/600x1200|60x120|2x4ft/.test(s)) return findSize(/600x1200/);
  if (/300x450|30x45|12x18/.test(s)) return findSize(/300x450/);
  if (/600x600|60x60|2x2ft/.test(s)) return findSize(/600x600/);
  if (/1200x600|120x60|4x2ft/.test(s)) return findSize(/1200x600/);
  if (/400x400|40x40|16x16/.test(s)) return findSize(/400x400/);
  if (/800x2400|80x240|15mm/.test(s)) return findSize(/800x2400/);
  if (/1200x1800|120x180|4x6ft/.test(s)) return findSize(/1200x1800/);
  if (/1200x2400|120x240|4x8ft/.test(s)) return findSize(/1200x2400/);
  if (/800x800|80x80/.test(s)) return findSize(/800x800/);
  return '';
}

function defaultSize() {
  return SIZES.find((x) => /600x1200/.test(x)) || SIZES[0];
}

function safeName(v) {
  return String(v || 'T')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'T';
}

export default function PdfImporter({ factoryId, onPublished }) {
  const firstSize = defaultSize();
  const firstPack = packingFor(firstSize);
  const [tiles, setTiles] = useState([]);
  const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef(null);

  function clearAll() {
    try { abort.current?.abort(); } catch {}
    setTiles([]);
    setProg('');
    setBusy(false);
  }

  async function handlePdf(file) {
    if (!file) return;
    if (file.type && file.type !== 'application/pdf') {
      setProg('Please choose a PDF file.');
      return;
    }
    if (file.size > MAX_PDF_MB * 1024 * 1024) {
      setProg(`PDF is too large. Maximum ${MAX_PDF_MB} MB.`);
      return;
    }

    setBusy(true);
    setProg('Opening PDF...');
    abort.current = new AbortController();

    try {
      const res = await extractCatalog(file, {
        grid: null,
        signal: abort.current.signal,
        onProgress: (p, n) => setProg('Scanning page ' + p + ' of ' + n + '...'),
      });

      const list = Array.isArray(res) ? res : [];

      const mapped = list.map((t, idx) => {
        const guessed = detectSizeFromText(
          `${t.name || ''} ${t.code || ''} ${t.text || ''}`
        );
        const size = guessed || firstSize;
        const pack = packingFor(size);

        return {
          ...t,
          id: t.id || `pdf-${Date.now()}-${idx}`,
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
          pcs: String(pack.pcs_per_box || firstPack.pcs_per_box || 2),
          sqft: String(pack.sqft_per_box || firstPack.sqft_per_box || 15.5),
          lum: t.lum ?? 0.5,
          contrast: t.contrast ?? 0.5,
          sat: t.sat ?? 0.5,
        };
      });

      setTiles((prev) => [...prev, ...mapped]);
      setProg(
        mapped.length
          ? `Extracted ${mapped.length} tiles. Check details below each photo and press Done.`
          : 'No tile images found. Try a clearer PDF or add Camera/Gallery photos.'
      );
    } catch (e) {
      setProg('Error: ' + (e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  function handlePhotos(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
    if (!files.length) return;

    const added = files.map((f, idx) => ({
      id: 'cam-' + Date.now() + '-' + idx,
      code: 'TILE-' + String(Math.floor(100 + Math.random() * 900)),
      name: f.name.replace(/.[^.]+$/, ''),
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
      pcs: String(firstPack.pcs_per_box || 2),
      sqft: String(firstPack.sqft_per_box || 15.5),
      lum: 0.5,
      contrast: 0.5,
      sat: 0.5,
      faces: null,
    }));

    setTiles((prev) => [...prev, ...added]);
    setProg(`Added ${added.length} tile photo(s). Fill size, pieces/box & price below.`);
  }

  const upd = (id, patch) =>
    setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const updSize = (id, size) => {
    if (size === 'OTHER') {
      upd(id, { size: 'OTHER', customSize: '' });
      return;
    }
    const p = packingFor(size);
    upd(id, {
      size,
      customSize: '',
      pcs: String(p.pcs_per_box || 2),
      sqft: String(p.sqft_per_box || 15.5),
    });
  };

  function toggleDone(t) {
    if (!t.done) {
      if (t.size === 'OTHER' && !String(t.customSize || '').trim()) {
        setProg('Please type the custom tile size before pressing Done.');
        return;
      }
      if (!String(t.code || '').trim()) {
        setProg('Please enter the Design Name / Code before pressing Done.');
        return;
      }
    }
    upd(t.id, { done: !t.done, include: true });
    setProg(t.done ? 'Card unlocked. You can edit it again.' : 'Card verified. Press Done again to edit.');
  }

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
    const chosen = tiles.filter((t) => t.include && t.blob);
    if (!chosen.length) return;
    if (!factoryId) {
      setProg('Factory ID is missing. Please reload the partner dashboard.');
      return;
    }

    setBusy(true);
    setProg('Preparing catalog...');

    try {
      const stamp = Date.now();
      const made = [];

      for (let i = 0; i < chosen.length; i++) {
        const t = chosen[i];
        const finalSize =
          t.size === 'OTHER'
            ? String(t.customSize || '').trim() || 'Custom Size'
            : t.size;

        setProg(`Publishing ${i + 1} of ${chosen.length}...`);

        const spec = deriveSpecs(t.body, finalSize);
        const code = String(t.code || `T-${i + 1}`).trim();
        const path = `${factoryId}/${stamp}/${safeName(code)}-${i}.jpg`;

        const up = await supabase.storage
          .from('tile-media')
          .upload(path, t.blob, {
            contentType: t.blob.type || 'image/jpeg',
            upsert: false,
          });

        if (up.error) throw up.error;

        const url = supabase.storage.from('tile-media').getPublicUrl(path).data.publicUrl;
        const sizeKey = shortSize(finalSize);

        const payload = {
          factory_id: factoryId,
          name: `${t.name || code || 'Tile'} (${t.area})`,
          design_code: code || `T-${i + 1}`,
          size_code: sizeKey,
          size_label: finalSize,
          body_type: t.body,
          finish: t.finish,
          thickness_mm: spec.thickness,
          grade: t.shade || spec.grade,
          water_absorption: spec.water,
          random_faces: t.faces ?? spec.faces,
          verified: true,
        };

        const { data: prod, error: e1 } = await supabase
          .from('tile_products')
          .insert(payload)
          .select()
          .single();

        if (e1) throw e1;

        const inrVal = Number(t.inr) || 680;
        const skuRes = await insertSku({
          product_id: prod.id,
          sku_code:
            `${code || 'T'}-${sizeKey.replace(/s+/g, '')}-${t.shade || 'S1'}`
              .replace(/[^a-zA-Z0-9_-]+/g, '-')
              .toUpperCase(),
          price_per_box_inr: inrVal,
          price_inr: inrVal,
          price_usd: Number((inrVal / 84.5).toFixed(2)),
          stock_boxes: Number(t.stock) || 500,
          pcs_per_box: Number(t.pcs) || 2,
          sqft_per_box: Number(t.sqft) || 15.5,
        });

        if (skuRes.error) throw skuRes.error;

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

      let panelOffset = 0;

      for (const rackSize of Object.keys(bySize)) {
        let { data: rack } = await supabase
          .from('tile_racks')
          .select('id')
          .eq('factory_id', factoryId)
          .eq('size_key', rackSize)
          .maybeSingle();

        if (!rack) {
          const r = await supabase
            .from('tile_racks')
            .insert({
              factory_id: factoryId,
              size_key: rackSize,
              title: `${rackSize} Rack`,
            })
            .select()
            .single();

          if (!r.error) rack = r.data;
        }

        if (!rack) continue;

        const sets = arrangeConcepts(bySize[rackSize]);

        for (let s = 0; s < sets.length; s++) {
          const panelNo = (Date.now() % 100000) + panelOffset + s + 1;

          const { data: panel } = await supabase
            .from('tile_rack_panels')
            .insert({
              rack_id: rack.id,
              panel_no: panelNo,
              concept: 'LIGHT/HIGHLIGHTER/DARK/FLOOR',
            })
            .select()
            .single();

          if (panel) {
            const rows = Object.entries(sets[s]).map(([role, item], k) => ({
              panel_id: panel.id,
              product_id: item.productId,
              role,
              sort: k,
            }));

            if (rows.length) {
              await supabase.from('tile_rack_panel_items').insert(rows);
            }
          }
        }

        panelOffset += sets.length + 10;
      }

      setProg(
        `LIVE! Published ${made.length} tiles to Catalog & 3D Showroom. Add more PDF or Photos anytime.`
      );
      setTiles([]);
      if (onPublished) onPublished();
    } catch (e) {
      setProg('Publish failed: ' + (e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  const includedCount = tiles.filter((t) => t.include).length;

  return (
    <div style={S.box}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 900, color: '#000' }}>
            Catalog &amp; Tiles Upload
          </h3>
          <p style={{ color: '#4B5563', fontSize: 12.5, margin: '0 0 12px' }}>
            Upload a full PDF catalog, part PDFs, or take direct photos from Camera / Gallery.
          </p>
        </div>

        {tiles.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            style={{
              flexShrink: 0,
              padding: '8px 12px',
              borderRadius: 10,
              border: '1.5px solid #DC2626',
              background: '#FEF2F2',
              color: '#B91C1C',
              fontSize: 12,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ ...S.btn, width: '100%', boxSizing: 'border-box' }}>
          <span>Upload PDF Catalog (Full or Parts)</span>
          <input
            type="file"
            accept="application/pdf"
            style={{ display: 'none' }}
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              handlePdf(f);
            }}
          />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={S.btnDark}>
            <span>Camera</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              disabled={busy}
              onChange={(e) => {
                handlePhotos(e.target.files);
                e.target.value = '';
              }}
            />
          </label>

          <label style={S.btnDark}>
            <span>Gallery</span>
            <input
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              disabled={busy}
              onChange={(e) => {
                handlePhotos(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {busy && (
        <button
          type="button"
          style={{
            ...S.btnDark,
            width: '100%',
            marginTop: 8,
            background: '#DC2626',
            color: '#fff',
          }}
          onClick={() => abort.current?.abort()}
        >
          Stop Scanning
        </button>
      )}

      {prog && (
        <p
          style={{
            fontSize: 12.5,
            fontWeight: 800,
            color: '#111827',
            background: '#FEF9C3',
            padding: 9,
            borderRadius: 10,
            margin: '10px 0 0',
          }}
        >
          {prog}
        </p>
      )}

      {tiles.length > 0 && (
        <>
          <div style={S.grid}>
            {tiles.map((t, idx) => {
              const inp = t.done ? S.inOff : S.in;
              return (
                <div
                  key={t.id}
                  style={{
                    border: t.done ? '2.5px solid #16A34A' : '2px solid #111827',
                    borderRadius: 14,
                    padding: 10,
                    background: t.done ? '#F0FDF4' : '#fff',
                    opacity: t.include ? 1 : 0.45,
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    <img
                      src={t.preview}
                      alt={t.code}
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        objectFit: 'cover',
                        borderRadius: 10,
                        background: '#F3F4F6',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 8,
                        left: 8,
                        background: '#111827',
                        color: '#fff',
                        fontWeight: 900,
                        fontSize: 12,
                        padding: '3px 8px',
                        borderRadius: 6,
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <span style={S.lb}>Design Name / Code</span>
                    <input
                      style={inp}
                      disabled={t.done}
                      value={t.code || ''}
                      onChange={(e) =>
                        upd(t.id, {
                          code: e.target.value,
                          name: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div style={{ marginTop: 6 }}>
                    <span style={S.lb}>Tiles Size</span>
                    <select
                      style={inp}
                      disabled={t.done}
                      value={t.size}
                      onChange={(e) => updSize(t.id, e.target.value)}
                    >
                      {SIZES.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                      <option value="OTHER">Other (Custom Size)</option>
                    </select>

                    {t.size === 'OTHER' && (
                      <input
                        style={{ ...inp, marginTop: 5 }}
                        disabled={t.done}
                        placeholder="e.g. 900x1800 mm"
                        value={t.customSize}
                        onChange={(e) => upd(t.id, { customSize: e.target.value })}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                      marginTop: 6,
                    }}
                  >
                    <div>
                      <span style={S.lb}>Pcs / Box</span>
                      <input
                        style={inp}
                        disabled={t.done}
                        type="number"
                        inputMode="numeric"
                        value={t.pcs}
                        onChange={(e) => upd(t.id, { pcs: e.target.value })}
                      />
                    </div>
                    <div>
                      <span style={S.lb}>Per Box Price (₹)</span>
                      <input
                        style={inp}
                        disabled={t.done}
                        type="number"
                        inputMode="numeric"
                        value={t.inr}
                        onChange={(e) => upd(t.id, { inr: e.target.value })}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                      marginTop: 6,
                    }}
                  >
                    <div>
                      <span style={S.lb}>Type / Finish</span>
                      <select
                        style={inp}
                        disabled={t.done}
                        value={t.finish}
                        onChange={(e) => upd(t.id, { finish: e.target.value })}
                      >
                        {FINISHES.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span style={S.lb}>Floor / Wall</span>
                      <select
                        style={inp}
                        disabled={t.done}
                        value={t.area}
                        onChange={(e) => upd(t.id, { area: e.target.value })}
                      >
                        {AREAS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                      marginTop: 8,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleDone(t)}
                      style={{
                        padding: '9px 6px',
                        borderRadius: 10,
                        border: 0,
                        background: t.done ? '#16A34A' : INK,
                        color: '#fff',
                        fontWeight: 900,
                        fontSize: 12.5,
                        cursor: 'pointer',
                      }}
                    >
                      {t.done ? 'Done ✓ (Edit)' : 'Done ✓'}
                    </button>

                    <button
                      type="button"
                      onClick={() => upd(t.id, { include: !t.include })}
                      style={{
                        padding: '9px 6px',
                        borderRadius: 10,
                        border: '1.5px solid #CBD5E1',
                        background: '#fff',
                        color: '#DC2626',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {t.include ? 'Skip' : 'Include'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            style={{
              ...S.btn,
              width: '100%',
              marginTop: 14,
              background: '#16A34A',
              color: '#fff',
              fontSize: 15.5,
            }}
            disabled={busy || !includedCount}
            onClick={publish}
          >
            Publish {includedCount} Tiles to Catalog &amp; 3D Showroom
          </button>
        </>
      )}
    </div>
  );
}
