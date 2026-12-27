'use client';
import { useState, useMemo } from 'react';
import { G, arr, tileMm, waLink } from './itemUtils';
import { TREAD_FT, RISER_FT, effSurface, surfaceLabel } from './housePlanStore';

const MM_FT = 304.8;
const EPS = 0.01;

function r2(n) { return Math.round(n * 100) / 100; }
function mmStr(ft) { return Math.round(ft * MM_FT) + ' mm'; }

function surfaceRect(e, part) {
  const L = Number(e.lengthFt) || 10;
  const W = Number(e.widthFt) || 10;
  const H = Number(e.wallHeightFt) || 10;
  const s = effSurface(e);
  if (s === 'floor') return { w: L, h: W, mult: 1, label: 'Floor ' + L + ' x ' + W + ' ft' };
  if (s === 'wall') return { w: 2 * (L + W), h: H, mult: 1, label: 'All walls unrolled ' + r2(2 * (L + W)) + ' x ' + H + ' ft' };
  if (s === 'feature_wall') return { w: L, h: H, mult: 1, label: 'Feature wall ' + L + ' x ' + H + ' ft' };
  if (s === 'backsplash') return { w: L, h: 3, mult: 1, label: 'Backsplash ' + L + ' x 3 ft' };
  if (s === 'exterior_wall' && e.roomCategory === 'elevation') return { w: L, h: H, mult: 1, label: 'Elevation wall ' + L + ' x ' + H + ' ft' };
  if (s === 'exterior_wall') return { w: L + 2 * W, h: H, mult: 1, label: 'Exterior wall ' + r2(L + 2 * W) + ' x ' + H + ' ft' };
  if (s === 'steps') {
    const n = Number(e.stepCount) || 18;
    const sw = Number(e.stepWidthFt) || 4;
    if (part === 'riser') return { w: sw, h: RISER_FT, mult: n, label: 'One riser ' + sw + ' x ' + RISER_FT + ' ft, x ' + n + ' steps' };
    return { w: sw, h: TREAD_FT, mult: n, label: 'One tread ' + sw + ' x ' + TREAD_FT + ' ft, x ' + n + ' steps' };
  }
  return { w: L, h: W, mult: 1, label: 'Surface' };
}

function axisOptions(len, p) {
  const out = new Array();
  const nFull = Math.floor(len / p + 1e-6);
  const rem = len - nFull * p;
  const corner = new Array();
  for (let i = 0; i < nFull; i++) corner.push(p);
  if (rem > EPS) corner.push(rem);
  out.push({ key: 'corner', label: 'Start from wall / corner', segs: corner, cut: rem > EPS ? rem : 0 });

  const side = (len - p) / 2;
  if (side >= -1e-6) {
    const kf = Math.floor(Math.max(0, side) / p + 1e-6);
    const c = Math.max(0, side) - kf * p;
    const segs = new Array();
    if (c > EPS) segs.push(c);
    for (let i = 0; i < kf; i++) segs.push(p);
    segs.push(p);
    for (let i = 0; i < kf; i++) segs.push(p);
    if (c > EPS) segs.push(c);
    out.push({ key: 'center_tile', label: 'Full tile at the centre', segs, cut: c > EPS ? c : 0 });
  }

  const half = len / 2;
  const kh = Math.floor(half / p + 1e-6);
  const ch = half - kh * p;
  if (kh >= 1) {
    const segs = new Array();
    if (ch > EPS) segs.push(ch);
    for (let i = 0; i < kh; i++) segs.push(p);
    for (let i = 0; i < kh; i++) segs.push(p);
    if (ch > EPS) segs.push(ch);
    out.push({ key: 'center_joint', label: 'Joint on the centre line', segs, cut: ch > EPS ? ch : 0 });
  }
  return out;
}

function fullFlag(d, t) { return d >= t - 0.004; }

function evaluate(sx, sy, tw, th, g) {
  const px = tw + g, py = th + g;
  const isFullX = (v) => v >= px - 0.004;
  const isFullY = (v) => v >= py - 0.004;
  let full = 0;
  const groups = {};
  let sliver = 0;
  arr(sx).forEach((a) => {
    const fx = isFullX(a);
    arr(sy).forEach((b) => {
      const fy = isFullY(b);
      if (fx && fy) { full += 1; return; }
      const dx = fx ? tw : Math.max(0.02, a - g);
      const dy = fy ? th : Math.max(0.02, b - g);
      if (dx < 0.15 * tw || dy < 0.15 * th) sliver += 1;
      const k = Math.round(dx * 1000) + 'x' + Math.round(dy * 1000);
      if (!groups[k]) groups[k] = { dx, dy, count: 0 };
      groups[k].count += 1;
    });
  });
  let cutPieces = 0;
  let cutTiles = 0;
  const list = Object.keys(groups).map((k) => {
    const gr = groups[k];
    const yx = Math.max(1, Math.floor((tw + g) / (gr.dx + g)));
    const yy = Math.max(1, Math.floor((th + g) / (gr.dy + g)));
    const perTile = fullFlag(gr.dx, tw) && fullFlag(gr.dy, th) ? 1 : yx * yy;
    const tiles = Math.ceil(gr.count / perTile);
    cutPieces += gr.count;
    cutTiles += tiles;
    return { dx: gr.dx, dy: gr.dy, count: gr.count, perTile, tiles };
  }).sort((a, b) => b.count - a.count);
  return { full, cutPieces, cutTiles, tilesToBuy: full + cutTiles, sliver, groups: list };
}

function startText(axisName, opt) {
  if (!opt) return '';
  if (opt.key === 'corner') return axisName + ': start with a full tile at the wall; the last tile gets cut to ' + mmStr(opt.cut || 0) + (opt.cut ? '.' : ' (no cut needed).');
  if (opt.key === 'center_tile') return axisName + ': snap a centre line, lay one full tile on it; both side walls get equal cut tiles of ' + mmStr(opt.cut || 0) + (opt.cut ? '.' : ' (no cut needed).');
  return axisName + ': put a tile joint on the centre line; both side walls get equal cut tiles of ' + mmStr(opt.cut || 0) + (opt.cut ? '.' : ' (no cut needed).');
}
export default function TileCadModal({ entries, rooms, initialEntryId, onClose }) {
  const list = arr(entries);
  const [entryId, setEntryId] = useState(initialEntryId || (list[0] ? list[0].entryId : ''));
  const [rotate, setRotate] = useState(false);
  const [groutMm, setGroutMm] = useState(3);
  const [mode, setMode] = useState('auto');
  const [part, setPart] = useState('tread');

  const entry = list.find((e) => e.entryId === entryId) || list[0] || null;

  const plan = useMemo(() => {
    if (!entry) return null;
    const rect = surfaceRect(entry, part);
    const mm = tileMm(entry.item);
    let tw = mm[0] / MM_FT, th = mm[1] / MM_FT;
    if (rotate) { const t = tw; tw = th; th = t; }
    const g = Math.max(0, Number(groutMm) || 0) / MM_FT;
    const px = tw + g, py = th + g;
    const optsX = axisOptions(rect.w, px);
    const optsY = axisOptions(rect.h, py);
    let best = null;
    let base = null;
    arr(optsX).forEach((ox) => {
      arr(optsY).forEach((oy) => {
        const ev = evaluate(ox.segs, oy.segs, tw, th, g);
        const combo = { ox, oy, ev, score: ev.tilesToBuy + (ev.sliver > 0 ? 5 : 0) };
        if (ox.key === 'corner' && oy.key === 'corner') base = combo;
        if (mode !== 'auto') {
          const okX = ox.key === mode || (mode === 'corner' && ox.key === 'corner');
          const okY = oy.key === mode || (mode === 'corner' && oy.key === 'corner');
          const fallbackX = !arr(optsX).some((o) => o.key === mode) && ox.key === 'corner';
          const fallbackY = !arr(optsY).some((o) => o.key === mode) && oy.key === 'corner';
          if (!((okX || fallbackX) && (okY || fallbackY))) return;
        }
        if (!best || combo.score < best.score || (combo.score === best.score && ev.cutPieces < best.ev.cutPieces)) best = combo;
      });
    });
    if (!best) best = base;
    const tileArea = tw * th;
    const area = rect.w * rect.h;
    const mult = rect.mult;
    const tilesOne = best.ev.tilesToBuy;
    const tiles = tilesOne * mult;
    const withBreakage = Math.ceil(tiles * 1.05);
    const pcs = Number(entry.item && entry.item.pcs_per_box) || 0;
    const sqftBox = Number(entry.item && entry.item.sqft_per_box) || 0;
    const boxes = pcs > 0 ? Math.ceil(withBreakage / pcs) : (sqftBox > 0 ? Math.ceil((withBreakage * tileArea) / sqftBox) : 0);
    const wastePct = tilesOne > 0 ? Math.max(0, (1 - area / (tilesOne * tileArea)) * 100) : 0;
    const baseTiles = base ? base.ev.tilesToBuy * mult : tiles;
    return { rect, tw, th, g, best, base, tiles, withBreakage, boxes, pcs, wastePct, saved: Math.max(0, baseTiles - tiles), mult, area, tileArea, optsX, optsY };
  }, new Array(entry, rotate, groutMm, mode, part));

  function summaryText() {
    if (!entry || !plan) return '';
    const b = plan.best;
    const lines = new Array(
      'Tile-CAD Mason Plan - Govind Morbi Tiles',
      'Kadiya mate cutting plan',
      'Room: ' + entry.roomName + ' / ' + (surfaceLabel(effSurface(entry), entry.roomCategory)),
      'Tile: ' + (entry.item.design_code || entry.item.name) + ', ' + entry.item.size + ' mm' + (rotate ? ' (rotated 90 deg)' : ''),
      'Factory: ' + (entry.item.factory_name || '-'),
      'Surface: ' + plan.rect.label,
      'Grout: ' + groutMm + ' mm',
      '',
      startText('Length (across)', b.ox),
      startText('Width (down)', b.oy),
      '',
      'Full tiles: ' + b.ev.full * plan.mult,
      'Cut pieces: ' + b.ev.cutPieces * plan.mult,
      'Tiles to buy (with offcut reuse): ' + plan.tiles + ' (+5% breakage = ' + plan.withBreakage + ')',
      plan.pcs > 0 ? 'Boxes: ' + plan.boxes + ' (' + plan.pcs + ' pcs per box)' : 'Boxes: ' + plan.boxes,
      'Wastage: ' + r2(plan.wastePct) + '%',
      plan.saved > 0 ? 'Saved vs corner start: ' + plan.saved + ' tiles' : '',
      '',
      'Cut sizes (mm):'
    );
    arr(b.ev.groups).forEach((c) => {
      lines.push('- ' + Math.round(c.dx * MM_FT) + ' x ' + Math.round(c.dy * MM_FT) + ' mm : ' + c.count * plan.mult + ' pcs');
    });
    return lines.filter((x) => x !== undefined).join('\n');
  }

  function printPlan() {
    if (!plan || !entry) return;
    const svg = document.getElementById('tilecad-svg');
    const w = window.open('', '_blank');
    if (!w) return;
    const rows = arr(plan.best.ev.groups).map((c) => '<tr><td>' + Math.round(c.dx * MM_FT) + ' x ' + Math.round(c.dy * MM_FT) + ' mm</td><td>' + c.count * plan.mult + '</td></tr>').join('');
    w.document.write('<html><head><title>Tile-CAD Mason Plan</title></head><body style="font-family:sans-serif;padding:16px">' +
      '<h2 style="margin:0 0 6px">Tile-CAD Mason Plan - Govind Morbi Tiles</h2>' +
      '<div style="font-size:13px;margin-bottom:8px">' + summaryText().replace(/\n/g, '<br/>') + '</div>' +
      (svg ? '<div style="max-width:700px">' + svg.outerHTML + '</div>' : '') +
      '<table border="1" cellpadding="6" style="border-collapse:collapse;margin-top:10px;font-size:13px"><tr><th>Cut size</th><th>Pieces</th></tr>' + rows + '</table>' +
      '</body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
  }

  function shareWhatsApp() {
    try { window.open(waLink('', summaryText()), '_blank'); } catch (e) {}
  }
  const chip = (on) => ({ padding: '9px 12px', minHeight: 40, fontSize: 12, borderRadius: 18, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G, whiteSpace: 'nowrap' });
  const lab = { fontSize: 11, color: '#aaa', marginBottom: 3 };
  const inp = { padding: 10, fontSize: 15, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff', boxSizing: 'border-box' };

  let svgBody = null;
  if (plan) {
    const b = plan.best;
    const W = plan.rect.w, H = plan.rect.h;
    const px = plan.tw + plan.g, py = plan.th + plan.g;
    const cells = arr(b.ox.segs).length * arr(b.oy.segs).length;
    const sw = Math.max(0.01, Math.min(W, H) / 400);
    const rects = new Array();
    let x = 0;
    arr(b.ox.segs).forEach((a, i) => {
      const fx = a >= px - 0.004;
      let y = 0;
      arr(b.oy.segs).forEach((c, j) => {
        const fy = c >= py - 0.004;
        const cut = !(fx && fy);
        if (cut || cells <= 2500) {
          rects.push(<rect key={i + '-' + j} x={x} y={y} width={a} height={c} fill={cut ? '#f2b035' : '#ece6d4'} stroke="#8a7f66" strokeWidth={sw} />);
        }
        y += c;
      });
      x += a;
    });
    svgBody = (
      <svg id="tilecad-svg" xmlns="http://w3.org" viewBox={'-0.2 -0.2 ' + (W + 0.4) + ' ' + (H + 0.4)} style={{ width: '100%', maxHeight: 360, background: '#fff', borderRadius: 8, display: 'block' }}>
        {cells > 2500 ? <rect x="0" y="0" width={W} height={H} fill="#ece6d4" stroke="#8a7f66" strokeWidth={sw} /> : null}
        {rects}
        <rect x="0" y="0" width={W} height={H} fill="none" stroke="#111" strokeWidth={sw * 3} />
      </svg>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#0d0d0d', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderBottom: '1px solid #2a2a2a' }}>
        <button onClick={onClose} style={{ padding: '10px 12px', minHeight: 40, background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, fontSize: 14 }}>Back</button>
        <strong style={{ color: G, flex: 1, fontSize: 15 }}>2D Mason Cutting Plan (Tile-CAD)</strong>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12 }}>
        {!entry ? <div style={{ color: '#aaa', fontSize: 14 }}>No tile has been assigned to any surface yet. Add a tile first, then open the cutting plan.</div> : (
          <div>
            <div style={lab}>Surface with tile</div>
            <select value={entry.entryId} onChange={(e) => setEntryId(e.target.value)} style={{ ...inp, width: '100%', marginBottom: 10 }}>
              {list.map((e) => <option key={e.entryId} value={e.entryId}>{e.roomName} - {surfaceLabel(effSurface(e), e.roomCategory)} - {e.item.design_code || e.item.name} ({e.item.size} mm)</option>)}
            </select>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 10 }}>
              <div><div style={lab}>Grout (mm)</div><input style={{ ...inp, width: 80 }} inputMode="decimal" value={groutMm} onChange={(e) => setGroutMm(e.target.value)} /></div>
              <button style={chip(rotate)} onClick={() => setRotate(!rotate)}>Rotate tile 90 deg: {rotate ? 'ON' : 'OFF'}</button>
              {effSurface(entry) === 'steps' ? (
                <span style={{ display: 'inline-flex', gap: 6 }}>
                  <button style={chip(part === 'tread')} onClick={() => setPart('tread')}>Tread</button>
                  <button style={chip(part === 'riser')} onClick={() => setPart('riser')}>Riser</button>
                </span>
              ) : null}
            </div>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 10 }}>
              <button style={chip(mode === 'auto')} onClick={() => setMode('auto')}>Best (auto)</button>
              <button style={chip(mode === 'corner')} onClick={() => setMode('corner')}>Corner start</button>
              <button style={chip(mode === 'center_tile')} onClick={() => setMode('center_tile')}>Centre tile</button>
              <button style={chip(mode === 'center_joint')} onClick={() => setMode('center_joint')}>Centre joint</button>
            </div>

            <div style={{ fontSize: 12, color: '#bbb', marginBottom: 6 }}>
              {plan.rect.label} | Tile {Math.round(plan.tw * MM_FT)} x {Math.round(plan.th * MM_FT)} mm | Yellow = cut pieces, cream = full tiles
            </div>
            {svgBody}

            <div style={{ background: '#151515', border: '1px solid ' + G, borderRadius: 10, padding: 12, marginTop: 12, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Full tiles</span><strong>{plan.best.ev.full * plan.mult}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Cut pieces</span><strong>{plan.best.ev.cutPieces * plan.mult}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tiles to buy (offcuts reused)</span><strong>{plan.tiles}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>With 5% breakage</span><strong>{plan.withBreakage}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Boxes{plan.pcs > 0 ? ' (' + plan.pcs + ' pcs/box)' : ''}</span><strong style={{ color: G }}>{plan.boxes}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Wastage</span><strong>{r2(plan.wastePct)}%</strong></div>
              {plan.saved > 0 ? <div style={{ color: '#6fdc8c', fontSize: 12, marginTop: 4 }}>This start point saves {plan.saved} tiles compared with starting from the corner.</div> : null}
              {plan.best.ev.sliver > 0 ? <div style={{ color: '#ffcf70', fontSize: 12, marginTop: 4 }}>Some cut pieces are very thin. Try Centre tile or Centre joint, or rotate the tile.</div> : null}
            </div>

            <div style={{ background: '#151515', border: '1px solid #2c2c2c', borderRadius: 10, padding: 12, marginTop: 10, fontSize: 13 }}>
              <div style={{ color: G, fontWeight: 700, marginBottom: 6 }}>Where to start laying</div>
              <div>{startText('Length (across)', plan.best.ox)}</div>
              <div style={{ marginTop: 4 }}>{startText('Width (down)', plan.best.oy)}</div>
              <div style={{ color: G, fontWeight: 700, margin: '10px 0 4px' }}>Cut list</div>
              {arr(plan.best.ev.groups).length === 0 ? <div style={{ color: '#9fe0ae' }}>No cutting needed. Every tile is a full tile.</div> : null}
              {arr(plan.best.ev.groups).map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderTop: '1px solid #262626' }}>
                  <span>{Math.round(c.dx * MM_FT)} x {Math.round(c.dy * MM_FT)} mm</span>
                  <span>{c.count * plan.mult} pcs ({c.perTile > 1 ? c.perTile + ' per tile' : '1 per tile'})</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingBottom: 20 }}>
              <button onClick={shareWhatsApp} style={{ flex: 1, minHeight: 48, background: '#25D366', color: '#000', fontWeight: 700, fontSize: 14, border: 'none', borderRadius: 10 }}>Share Mason Summary on WhatsApp</button>
              <button onClick={printPlan} style={{ flex: 1, minHeight: 48, background: '#111', color: G, fontWeight: 700, fontSize: 14, border: '1px solid ' + G, borderRadius: 10 }}>Print</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
