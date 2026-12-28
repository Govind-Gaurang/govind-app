'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { supabase } from '../../lib/supabase';
import { useCurrency, priceInCurrency, formatMoney } from '../../lib/currency';
import CurrencySwitcher from './CurrencySwitcher';
import TileCadModal from './TileCadModal';
import { G, arr, tileMm, waLink } from './itemUtils';
import { trackActivity, getBuyer, saveBuyer } from './track';
import {
  useHousePlan, TREAD_FT, RISER_FT, lookDataUrl, isSlippery, needsAntiSlip, SAFETY_NOTE,
  allowedSurfaces, effSurface, HOUSE_PRESETS, newRoomFor, surfaceLabel, pillLabel,
} from './housePlanStore';

const GOVIND_WA = typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_GOVIND_WHATSAPP ? process.env.NEXT_PUBLIC_GOVIND_WHATSAPP : '';

const PRESETS = [
  { key: 'top', label: 'Full House Top View' },
  { key: 'hall', label: 'Hall' },
  { key: 'bedroom', label: 'Bedrooms' },
  { key: 'kitbath', label: 'Kitchen & Bath' },
  { key: 'staircase', label: 'Staircase' },
  { key: 'faliyu', label: 'Parking' },
  { key: 'elevation', label: 'Elevation' },
];

function clampDim(v, d) { const n = Number(v); return Math.max(3, Math.min(60, isFinite(n) && n > 0 ? n : d)); }
function r2(n) { return Math.round(n * 100) / 100; }

// Surfaces shown as pills for one room. The bathroom exterior wall is hidden; Front Elevation uses it.
function pillSurfaces(room) {
  return arr(allowedSurfaces(room)).filter((s) => s !== 'exterior_wall' || (room && room.roomCategory === 'elevation'));
}

function layoutHouse(rooms) {
  const indoor = [], stairs = [], outdoor = [], facade = [];
  arr(rooms).forEach((r) => {
    if (r.virtual) return;
    if (r.roomCategory === 'staircase') stairs.push(r);
    else if (r.roomCategory === 'faliyu') outdoor.push(r);
    else if (r.roomCategory === 'elevation') facade.push(r);
    else indoor.push(r);
  });
  const blocks = [];
  const MAXW = 50, GAPW = 0.8;
  let x = 0, z = 0, rowD = 0;
  const place = (kind, room, fw, fd, h) => {
    if (x > 0 && x + fw > MAXW) { x = 0; z += rowD + GAPW; rowD = 0; }
    blocks.push({ kind, room, x, z, w: fw, d: fd, h });
    x += fw + GAPW; rowD = Math.max(rowD, fd);
  };
  indoor.forEach((r) => place('room', r, clampDim(r.lengthFt, 10), clampDim(r.widthFt, 10), Number(r.wallHeightFt) || 10));
  stairs.forEach((r) => {
    const n = Math.max(2, Math.min(40, Number(r.stepCount) || 18));
    place('stairs', r, clampDim(r.stepWidthFt, 4), n * TREAD_FT, n * RISER_FT);
  });
  const inW = blocks.reduce((m, b) => Math.max(m, b.x + b.w), 0);
  const zIn = blocks.length ? z + rowD : 0;
  let zNext = zIn;
  if (facade.length) {
    zNext = zIn + 2.5;
    facade.forEach((r) => {
      const fw = clampDim(r.lengthFt, 30);
      const fd = Math.max(0.6, Math.min(3, Number(r.widthFt) || 1));
      const fh = Math.max(4, Math.min(30, Number(r.wallHeightFt) || 12));
      blocks.push({ kind: 'elevation', room: r, x: Math.max(0, (inW - fw) / 2), z: zNext, w: fw, d: fd, h: fh });
      zNext += fd + 0.5;
    });
  }
  const zOut = blocks.length ? zNext + 4 : 0;
  let fx = 0;
  outdoor.forEach((r) => {
    const fw = clampDim(r.lengthFt, 20), fd = clampDim(r.widthFt, 15);
    blocks.push({ kind: 'faliyu', room: r, x: fx, z: zOut, w: fw, d: fd, h: 0 });
    fx += fw + GAPW;
  });
  return blocks;
}

function bboxOf(blocks, fn) {
  const sel = arr(blocks).filter(fn);
  if (!sel.length) return null;
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  sel.forEach((k) => { a = Math.min(a, k.x); b = Math.max(b, k.x + k.w); c = Math.min(c, k.z); d = Math.max(d, k.z + k.d); });
  return { cx: (a + b) / 2, cz: (c + d) / 2, bw: b - a, bd: d - c };
}

// Distance at which a w x h (feet) area fills the screen. Camera field of view is 48 degrees.
function distFor(w, h, aspect) {
  const a = Math.max(0.3, Math.min(2.5, Number(aspect) || 0.6));
  return Math.max(8, w / (0.89 * a), h / 0.89);
}

function goalFrom(bb, pitch, yaw, aspect, extraH) {
  return { tx: bb.cx, ty: 1.5, tz: bb.cz, yaw: yaw, pitch: pitch, dist: Math.min(200, distFor(bb.bw * 1.1 + 3, bb.bd * Math.sin(pitch) + (extraH || 8), aspect)) };
}

// Camera goal that zooms close onto one room (Slide 1). The surface decides the look angle.
function focusGoalFor(blocks, roomId, surface, aspect) {
  const b = arr(blocks).find((k) => k.room.roomId === roomId);
  if (!b) return null;
  const cx = b.x + b.w / 2, cz = b.z + b.d / 2;
  const g = { tx: cx, ty: 1.5, tz: cz, yaw: 0.18, pitch: 0.95, dist: 14 };
  if (b.kind === 'room') {
    if (surface === 'floor') {
      g.pitch = 1.2; g.dist = distFor(b.w * 1.1 + 1, b.d * 0.95 + 3, aspect);
    } else if (surface === 'backsplash') {
      g.pitch = 0.45; g.ty = 3.5; g.dist = distFor(b.w * 1.05, 8, aspect);
    } else {
      g.pitch = 0.4; g.ty = b.h * 0.42; g.dist = distFor(b.w * 1.1 + 1, b.h * 1.25, aspect);
    }
  } else if (b.kind === 'stairs') {
    g.pitch = 0.55; g.yaw = 0.8; g.ty = b.h * 0.4; g.dist = distFor(b.d * 0.9 + 4, b.h * 1.4 + 4, aspect);
  } else if (b.kind === 'elevation') {
    g.pitch = 0.2; g.yaw = 0; g.ty = b.h * 0.45; g.dist = distFor(b.w * 1.1 + 2, b.h * 1.3, aspect);
  } else {
    g.pitch = 1.2; g.dist = distFor(b.w * 1.1 + 1, b.d * 0.95 + 3, aspect);
  }
  g.dist = Math.min(200, g.dist);
  return g;
}

const LOCK_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6fdc8c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';

// Export document settings. Origin country and port can be changed per item later (for example item.origin_country for other countries).
const EXPORT_CFG = {
  exporter: 'MORBI TILES & SANITARYWARE BY GOVIND',
  address: 'Morbi Ceramic Cluster, Gujarat, India',
  portOfLoading: 'Mundra / Kandla Port, India',
  hsCode: '6907.21 (Vitrified Ceramic Tiles)',
  origin: 'India',
  incoterm: 'FOB Mundra',
  containerTons: 26,
  boxesPerPallet: 44,
  packingPct: 2,
  defaultKgPerBox: 27,
};

function esc(s) {
  return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmt(n, d) {
  const x = Number(n);
  const dd = d === undefined ? 2 : d;
  return (isFinite(x) ? x : 0).toLocaleString('en-US', { minimumFractionDigits: dd, maximumFractionDigits: dd });
}
function fmtDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  try { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return d.toDateString(); }
}
function newPiRef() {
  const d = new Date();
  const p = (n) => (n < 10 ? '0' + n : '' + n);
  return 'GVD-PI-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

// Groups the house entries by factory + design + size + finish and calculates every export figure (all values in USD).
function buildExportData(entries, rates, buyer, ref, dateIso) {
  const map = {};
  const order = [];
  arr(entries).forEach((e) => {
    const it = e.item || {};
    const key = [it.factory_id, it.design_code || it.name, it.size, it.finish].join('|');
    if (!map[key]) {
      const rate = priceInCurrency({ inr: it.price_inr, usd: it.price_usd }, 'USD', rates) || 0;
      map[key] = {
        code: it.design_code || it.name || '-', factory: it.factory_name || '', size: it.size || it.size_code || '-', finish: it.finish || '-',
        origin: it.origin_country || EXPORT_CFG.origin, rate: rate, pcs: Number(it.pcs_per_box) || 0,
        kgBox: Number(it.kg_per_box) || EXPORT_CFG.defaultKgPerBox, cap20: Number(it.boxes_20ft) || 1000, boxes: 0, sqft: 0,
      };
      order.push(key);
    }
    map[key].boxes += Number(e.boxes) || 0;
    map[key].sqft += Number(e.areaSqft) || 0;
  });
  let cum = 0;
  const rows = order.map((k) => {
    const r = map[k];
    const startP = Math.floor(cum / EXPORT_CFG.boxesPerPallet) + 1;
    cum += r.boxes;
    const endP = Math.max(startP, Math.ceil(cum / EXPORT_CFG.boxesPerPallet));
    return {
      ...r,
      pieces: r.pcs > 0 ? r.boxes * r.pcs : 0,
      sqm: r.sqft * 0.092903,
      total: r.rate * r.boxes,
      netKg: r.boxes * r.kgBox,
      volFill: r.boxes / r.cap20,
      pallets: startP === endP ? 'P' + startP : 'P' + startP + '-P' + endP,
    };
  });
  const boxes = rows.reduce((s, r) => s + r.boxes, 0);
  const netKg = rows.reduce((s, r) => s + r.netKg, 0);
  const grossKg = netKg * (1 + EXPORT_CFG.packingPct / 100);
  const volFill = rows.reduce((s, r) => s + r.volFill, 0);
  const weightFill = grossKg / 1000 / EXPORT_CFG.containerTons;
  const containers = Math.max(1, Math.ceil(Math.max(weightFill, volFill) - 1e-9));
  const origins = order.map((k) => map[k].origin).filter((v, i, a) => a.indexOf(v) === i);
  return {
    ref: ref, date: fmtDate(dateIso), buyer: buyer, rows: rows, origins: origins,
    boxes: boxes, pieces: rows.reduce((s, r) => s + r.pieces, 0),
    sqft: rows.reduce((s, r) => s + r.sqft, 0), sqm: rows.reduce((s, r) => s + r.sqm, 0),
    netTons: netKg / 1000, grossTons: grossKg / 1000,
    value: rows.reduce((s, r) => s + r.total, 0), unpriced: rows.filter((r) => !(r.rate > 0)).length,
    pallets: Math.ceil(boxes / EXPORT_CFG.boxesPerPallet), containers: containers,
    weightPct: Math.min(100, (weightFill / containers) * 100), volPct: Math.min(100, (volFill / containers) * 100),
    utilPct: Math.min(100, (Math.max(weightFill, volFill) / containers) * 100),
  };
}

function buildPrintHtml(d) {
  const th = 'border:1px solid #94a3b8;padding:5px 6px;background:#e2e8f0;font-size:11px;text-align:left;';
  const td = 'border:1px solid #94a3b8;padding:5px 6px;font-size:11px;vertical-align:top;';
  const tdr = td + 'text-align:right;';
  const piRows = arr(d.rows).map((r, i) => '<tr><td style="' + td + '">' + (i + 1) + '</td><td style="' + td + '"><b>' + esc(r.code) + '</b>' + (r.factory ? '<br/><span style="color:#475569">' + esc(r.factory) + '</span>' : '') + '</td><td style="' + td + '">' + esc(r.size) + '</td><td style="' + td + '">' + esc(r.finish) + '</td><td style="' + tdr + '">' + fmt(r.boxes, 0) + '</td><td style="' + tdr + '">' + (r.pieces ? fmt(r.pieces, 0) : '-') + '</td><td style="' + tdr + '">' + fmt(r.sqft, 1) + ' / ' + fmt(r.sqm, 2) + '</td><td style="' + tdr + '">' + (r.rate > 0 ? fmt(r.rate, 2) : 'On request') + '</td><td style="' + tdr + '">' + (r.rate > 0 ? fmt(r.total, 2) : '-') + '</td></tr>').join('');
  const plRows = arr(d.rows).map((r, i) => '<tr><td style="' + td + '">' + (i + 1) + '</td><td style="' + td + '"><b>' + esc(r.code) + '</b></td><td style="' + td + '">' + esc(r.size) + '</td><td style="' + tdr + '">' + fmt(r.boxes, 0) + '</td><td style="' + tdr + '">' + (r.pcs ? r.pcs : '-') + '</td><td style="' + tdr + '">' + fmt(r.kgBox, 1) + '</td><td style="' + tdr + '">' + fmt(r.netKg, 0) + '</td><td style="' + td + '">' + esc(r.pallets) + '</td><td style="' + td + '">' + esc(r.origin) + '</td></tr>').join('');
  return '<html><head><title>' + esc(d.ref) + '</title></head><body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;padding:18px;">'
    + '<h2 style="margin:0 0 4px">1. COMMERCIAL PROFORMA INVOICE (PI)</h2>'
    + '<div style="font-size:12px;line-height:1.6;margin-bottom:8px">'
    + '<b>Exporter:</b> ' + esc(EXPORT_CFG.exporter) + ' - ' + esc(EXPORT_CFG.address) + ' (Port of Loading: ' + esc(EXPORT_CFG.portOfLoading) + ')<br/>'
    + '<b>PI Reference:</b> ' + esc(d.ref) + ' &nbsp; <b>Invoice Date:</b> ' + esc(d.date) + ' &nbsp; <b>HS Code:</b> ' + esc(EXPORT_CFG.hsCode) + '<br/>'
    + '<b>Buyer:</b> ' + esc(d.buyer.name || '-') + ' &nbsp; <b>Phone:</b> ' + esc(d.buyer.phone || '-') + ' &nbsp; <b>Destination:</b> ' + esc(d.buyer.city || '-') + '<br/>'
    + '<b>Terms:</b> ' + esc(EXPORT_CFG.incoterm) + ' &nbsp; <b>Country of Origin:</b> ' + esc(arr(d.origins).join(', ')) + '</div>'
    + '<table style="border-collapse:collapse;width:100%"><tr><th style="' + th + '">#</th><th style="' + th + '">Design Code</th><th style="' + th + '">Size (mm)</th><th style="' + th + '">Finish</th><th style="' + th + '">Boxes</th><th style="' + th + '">Pieces</th><th style="' + th + '">Area (sq.ft / sq.m)</th><th style="' + th + '">Unit Rate (USD/box)</th><th style="' + th + '">Total (USD)</th></tr>' + piRows + '</table>'
    + '<div style="font-size:12px;line-height:1.7;margin-top:8px"><b>Total Boxes:</b> ' + fmt(d.boxes, 0) + ' &nbsp; <b>Total Pieces:</b> ' + (d.pieces ? fmt(d.pieces, 0) : '-') + ' &nbsp; <b>Net Weight:</b> ' + fmt(d.netTons, 2) + ' Tons &nbsp; <b>Gross Weight (+' + EXPORT_CFG.packingPct + '% pallet / packaging):</b> ' + fmt(d.grossTons, 2) + ' Tons<br/>'
    + '<b style="font-size:14px">Total ' + esc(EXPORT_CFG.incoterm) + ' Value: USD ' + fmt(d.value, 2) + '</b>' + (d.unpriced ? ' <span style="color:#b45309">(' + d.unpriced + ' item(s) price on request, not included)</span>' : '') + '<br/>'
    + '<span style="color:#475569">Payment terms, validity and final prices are confirmed by the Govind export desk on order.</span></div>'
    + '<div style="page-break-before:always"></div>'
    + '<h2 style="margin:0 0 4px">2. EXPORT PACKING LIST AND 20FT CONTAINER LOAD PLAN</h2>'
    + '<div style="font-size:12px;line-height:1.6;margin-bottom:8px"><b>PI Reference:</b> ' + esc(d.ref) + ' &nbsp; <b>Date:</b> ' + esc(d.date) + ' &nbsp; <b>Buyer:</b> ' + esc(d.buyer.name || '-') + ' (' + esc(d.buyer.city || '-') + ')<br/><b>Port of Loading:</b> ' + esc(EXPORT_CFG.portOfLoading) + '</div>'
    + '<table style="border-collapse:collapse;width:100%"><tr><th style="' + th + '">#</th><th style="' + th + '">Design Code</th><th style="' + th + '">Size (mm)</th><th style="' + th + '">Boxes</th><th style="' + th + '">Pcs / Box</th><th style="' + th + '">Kg / Box</th><th style="' + th + '">Net Kg</th><th style="' + th + '">Pallets</th><th style="' + th + '">Origin</th></tr>' + plRows + '</table>'
    + '<div style="font-size:12px;line-height:1.7;margin-top:8px"><b>Total Boxes:</b> ' + fmt(d.boxes, 0) + ' &nbsp; <b>Wooden Pallets (' + EXPORT_CFG.boxesPerPallet + ' boxes each):</b> ' + fmt(d.pallets, 0) + '<br/>'
    + '<b>Net Weight:</b> ' + fmt(d.netTons, 2) + ' Tons &nbsp; <b>Gross Weight:</b> ' + fmt(d.grossTons, 2) + ' Tons<br/>'
    + '<b>20ft Heavy-Duty Containers:</b> ' + d.containers + ' (max ' + EXPORT_CFG.containerTons + ' Tons each) &nbsp; <b>Weight utilisation:</b> ' + fmt(d.weightPct, 0) + '% &nbsp; <b>Volume utilisation (estimate):</b> ' + fmt(d.volPct, 0) + '%</div>'
    + '</body></html>';
}

function buildShareText(d) {
  const lines = [
    'EXPORT PROFORMA INVOICE REQUEST - Morbi Tiles by Govind',
    'PI Ref: ' + d.ref + ' | Date: ' + d.date,
    'Buyer: ' + (d.buyer.name || '-') + ', ' + (d.buyer.phone || '-'),
    'Destination: ' + (d.buyer.city || '-'),
    'Terms: ' + EXPORT_CFG.incoterm + ' | HS Code ' + EXPORT_CFG.hsCode,
    '',
  ];
  arr(d.rows).forEach((r) => {
    lines.push('- ' + r.code + ' | ' + r.size + ' mm | ' + r.finish + ' | ' + fmt(r.boxes, 0) + ' boxes' + (r.pieces ? ' (' + fmt(r.pieces, 0) + ' pcs)' : '') + ' | ' + (r.rate > 0 ? 'USD ' + fmt(r.rate, 2) + '/box = USD ' + fmt(r.total, 2) : 'price on request') + (r.factory ? ' | ' + r.factory : ''));
  });
  lines.push('');
  lines.push('Total: ' + fmt(d.boxes, 0) + ' boxes' + (d.pieces ? ', ' + fmt(d.pieces, 0) + ' pcs' : '') + ', ' + fmt(d.sqm, 1) + ' sq.m');
  lines.push('Net ' + fmt(d.netTons, 2) + ' Tons | Gross ' + fmt(d.grossTons, 2) + ' Tons | Pallets ' + d.pallets + ' | 20ft containers ' + d.containers);
  lines.push('Total ' + EXPORT_CFG.incoterm + ' value: USD ' + fmt(d.value, 2) + (d.unpriced ? ' (+ ' + d.unpriced + ' item(s) price on request)' : ''));
    return lines.join('\n');
}
function StatusBadge({ status }) {
  const ok = status === 'confirmed';
  return (
    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700, letterSpacing: 0.5, background: ok ? '#12331a' : '#3a2a08', color: ok ? '#6fdc8c' : '#ffcf70', border: '1px solid ' + (ok ? '#2c7a41' : '#e0a030'), whiteSpace: 'nowrap' }}>
      {ok ? 'CONFIRMED' : 'PENDING'}
    </span>
  );
}

// First screen: buyer builds the house map in a few taps, edits sizes, then generates the 3D house.
function HouseMapSetup({ initialRooms, initialLabel, hasEntries, onGenerate, onCancel }) {
  const [draft, setDraft] = useState(() => arr(initialRooms).filter((r) => !r.virtual).map((r) => ({ ...r })));
  const [customName, setCustomName] = useState('');
  const [note, setNote] = useState('');
  const [label, setLabel] = useState(initialLabel || 'Custom House Map');

  const usePreset = (p) => {
    setDraft(arr(p.rooms).map((r) => ({ ...r })));
    setLabel(p.label);
    setNote(hasEntries ? 'Rooms that are not part of this map will lose their tile selection.' : '');
  };
  const add = (kind) => {
    setDraft((d) => arr(d).concat([newRoomFor(kind, d, customName.trim())]));
    setLabel('Custom House Map');
    if (kind === 'custom') setCustomName('');
  };
  const edit = (id, k, v) => setDraft((d) => arr(d).map((r) => (r.roomId === id ? { ...r, [k]: v } : r)));
  const remove = (id) => { setDraft((d) => arr(d).filter((r) => r.roomId !== id)); setLabel('Custom House Map'); };

  const sbtn = { padding: '11px 12px', minHeight: 44, fontSize: 13, fontWeight: 700, borderRadius: 10, border: '1px solid ' + G, background: '#111', color: G };
  const num = { width: '100%', boxSizing: 'border-box', padding: 8, fontSize: 15, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' };
  const lb = { fontSize: 10, color: '#999', display: 'block', marginBottom: 2 };

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12 }}>
      <div style={{ color: G, fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Set up your house map</div>
      <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 14, border: '1px solid ' + G, color: G, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Selected layout: {label}</div>
      <div style={{ fontSize: 12, color: '#aaa', marginBottom: 10 }}>Pick a quick preset or add rooms one by one. Edit each room size, then generate your 3D house. You only pay for the rooms where you choose tiles.</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
        {arr(HOUSE_PRESETS).map((p) => <button key={p.key} style={sbtn} onClick={() => usePreset(p)}>{p.label}</button>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
        <button style={sbtn} onClick={() => add('kitchen')}>+ Add Kitchen</button>
        <button style={sbtn} onClick={() => add('bathroom')}>+ Add Bathroom</button>
        <button style={sbtn} onClick={() => add('bedroom')}>+ Add Bedroom</button>
        <button style={sbtn} onClick={() => add('parking')}>+ Add Parking</button>
        <button style={sbtn} onClick={() => add('elevation')}>+ Add Front Elevation</button>
        <button style={sbtn} onClick={() => add('custom')}>+ Add Custom Room</button>
      </div>
      <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Custom room name (example: Puja Room)" style={{ ...num, marginBottom: 12 }} />
      {note ? <div style={{ fontSize: 12, color: '#ffcf70', marginBottom: 8 }}>{note}</div> : null}

      {arr(draft).length === 0 ? <div style={{ color: '#999', fontSize: 13, padding: 12, textAlign: 'center' }}>No rooms yet. Choose a preset above.</div> : null}
      {arr(draft).map((r) => (
        <div key={r.roomId} style={{ background: '#151515', border: '1px solid #2c2c2c', borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
            <input value={r.roomName} onChange={(e) => edit(r.roomId, 'roomName', e.target.value)} style={{ ...num, flex: 1, fontWeight: 700 }} />
            <button onClick={() => remove(r.roomId)} style={{ padding: '8px 10px', minHeight: 38, background: 'none', color: '#ddd', border: '1px solid #666', borderRadius: 8, fontSize: 12 }}>Remove</button>
          </div>
          {r.roomCategory === 'staircase' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div><span style={lb}>Number of steps</span><input style={num} inputMode="numeric" value={r.stepCount} onChange={(e) => edit(r.roomId, 'stepCount', e.target.value)} /></div>
              <div><span style={lb}>Step width (ft)</span><input style={num} inputMode="decimal" value={r.stepWidthFt} onChange={(e) => edit(r.roomId, 'stepWidthFt', e.target.value)} /></div>
            </div>
          ) : r.roomCategory === 'elevation' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div><span style={lb}>Facade length (ft)</span><input style={num} inputMode="decimal" value={r.lengthFt} onChange={(e) => edit(r.roomId, 'lengthFt', e.target.value)} /></div>
              <div><span style={lb}>Facade height (ft)</span><input style={num} inputMode="decimal" value={r.wallHeightFt} onChange={(e) => edit(r.roomId, 'wallHeightFt', e.target.value)} /></div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: r.roomCategory === 'faliyu' ? '1fr 1fr' : '1fr 1fr 1fr', gap: 8 }}>
              <div><span style={lb}>Length (ft)</span><input style={num} inputMode="decimal" value={r.lengthFt} onChange={(e) => edit(r.roomId, 'lengthFt', e.target.value)} /></div>
              <div><span style={lb}>Width (ft)</span><input style={num} inputMode="decimal" value={r.widthFt} onChange={(e) => edit(r.roomId, 'widthFt', e.target.value)} /></div>
              {r.roomCategory !== 'faliyu' ? <div><span style={lb}>Height (ft)</span><input style={num} inputMode="decimal" value={r.wallHeightFt} onChange={(e) => edit(r.roomId, 'wallHeightFt', e.target.value)} /></div> : null}
            </div>
          )}
        </div>
      ))}

      <button disabled={arr(draft).length === 0} onClick={() => onGenerate(draft, label)} style={{ width: '100%', minHeight: 52, padding: 12, marginTop: 6, background: G, color: '#000', fontWeight: 700, fontSize: 16, border: 'none', borderRadius: 12, opacity: arr(draft).length === 0 ? 0.5 : 1 }}>
        Generate My 3D House
      </button>
      {onCancel ? <button onClick={onCancel} style={{ width: '100%', minHeight: 44, padding: 10, marginTop: 8, background: 'none', color: '#ddd', border: '1px solid #555', borderRadius: 10, fontSize: 14 }}>Cancel</button> : null}
    </div>
  );
}
export default function WholeHouse3DModal({ onClose }) {
  const { code, setCode, rates, live } = useCurrency();
  const hp = useHousePlan();
  const [tab, setTab] = useState(1);
  const [slide, setSlide] = useState(1);
  const [buyer, setBuyer] = useState({ name: '', phone: '', city: '' });
  const [msg, setMsg] = useState('');
  const [selRoomId, setSelRoomId] = useState('');
  const [selSurface, setSelSurface] = useState('');
  const [toast, setToast] = useState('');
  const [sampleOpen, setSampleOpen] = useState(true);
  const [editMap, setEditMap] = useState(false);
  const [cadId, setCadId] = useState('');
  const [docOpen, setDocOpen] = useState(false);
  const [docRef, setDocRef] = useState('');
  const [docIso, setDocIso] = useState('');
  const [docMsg, setDocMsg] = useState('');
  const [hostEl, setHostEl] = useState(null);
  const [sceneVer, setSceneVer] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const overlayRef = useRef(null);
  const imgCache = useRef({});
  const S = useRef({
    cur: { tx: 10, ty: 1.5, tz: 8, yaw: 0.25, pitch: 1.0, dist: 40 }, goal: null, anim: false, labels: [], presets: {},
    first: true, snap: false, group: null, scene: null, resize: null, aspect: 0.6, mode: 'room', slide: 1, activeRoomId: '', focusGoal: null,
  });

  useEffect(() => { const b = getBuyer(); setBuyer({ name: b.name || '', phone: b.phone || '', city: b.city || '' }); }, []);

  const entries = hp.entries;
  const blocks = useMemo(() => layoutHouse(hp.rooms), [hp.rooms]);
  const showSetup = hp.ready && (!hp.mapReady || editMap);

  // Active room and surface (Slide 1). Everything below follows these two values.
  const mapRooms = useMemo(() => arr(hp.rooms).filter((r) => !r.virtual), [hp.rooms]);
  const activeRoom = arr(mapRooms).find((r) => r.roomId === selRoomId) || arr(mapRooms)[0] || null;
  const pills = activeRoom ? pillSurfaces(activeRoom) : [];
  const activeSurface = pills.indexOf(selSurface) >= 0 ? selSurface : (pills[0] || '');
  const target = activeRoom ? (arr(entries).find((e) => e.roomId === activeRoom.roomId && effSurface(e) === activeSurface) || null) : null;
  const focusGoal = activeRoom ? focusGoalFor(blocks, activeRoom.roomId, activeSurface, S.current.aspect) : null;
  const focusSig = activeRoom ? activeRoom.roomId + '|' + activeSurface : '';

  // Values read by the animation loop and the camera helpers.
  S.current.slide = slide;
  S.current.mode = slide === 1 ? 'room' : 'top';
  S.current.activeRoomId = activeRoom ? activeRoom.roomId : '';
  S.current.focusGoal = focusGoal;

  // Create the 3D scene as soon as the host div exists (also while the setup screen is showing first).
  useEffect(() => {
    const host = hostEl;
    if (!host) return undefined;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { setWebglOk(false); return undefined; }
    const st = S.current;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const el = renderer.domElement;
    el.style.display = 'block'; el.style.touchAction = 'none'; el.style.width = '100%'; el.style.height = '100%';
    host.appendChild(el);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101418);
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 600);
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.75); dl.position.set(30, 60, 40); scene.add(dl);
    const group = new THREE.Group(); scene.add(group);
    st.scene = scene; st.group = group;

    let cw = 0, ch = 0;
    const size = () => {
      cw = host.clientWidth; ch = host.clientHeight;
      if (cw < 2 || ch < 2) return;
      st.aspect = cw / ch;
      renderer.setSize(cw, ch, false);
      camera.aspect = cw / ch; camera.updateProjectionMatrix();
    };
    size();
    st.resize = size;
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(size); ro.observe(host); }

    const ptrs = new Map();
    let sx = 0, sy = 0, lx = 0, ly = 0, moved = false, pinch = 0;
    const pd = (e) => {
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 1) { sx = lx = e.clientX; sy = ly = e.clientY; moved = false; }
      if (ptrs.size === 2) { const a = Array.from(ptrs.values()); pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); moved = true; }
    };
    const pm = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const c = st.cur;
      if (ptrs.size === 2) {
        const a = Array.from(ptrs.values());
        const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        if (pinch && d) c.dist = Math.min(220, Math.max(4, c.dist * (pinch / d)));
        pinch = d; st.anim = false; return;
      }
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
      moved = true; st.anim = false;
      c.yaw -= (e.clientX - lx) * 0.006;
      c.pitch = Math.max(0.12, Math.min(1.5, c.pitch + (e.clientY - ly) * 0.005));
      lx = e.clientX; ly = e.clientY;
    };
    const pu = (e) => { ptrs.delete(e.pointerId); };
    const wh = (e) => { e.preventDefault(); st.anim = false; st.cur.dist = Math.min(220, Math.max(4, st.cur.dist + e.deltaY * 0.05)); };
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm);
    el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', pu);
    el.addEventListener('wheel', wh, { passive: false });

    const v = new THREE.Vector3();
    let raf = 0, dead = false;
    const loop = () => {
      if (dead) return;
      raf = requestAnimationFrame(loop);
      if (host.clientWidth < 2 || host.clientHeight < 2) return;
      if (host.clientWidth !== cw || host.clientHeight !== ch) size();
      const c = st.cur;
      if (st.anim && st.goal) {
        let done = true;
        ['tx', 'ty', 'tz', 'yaw', 'pitch', 'dist'].forEach((k) => {
          const d = st.goal[k] - c[k]; c[k] += d * 0.12;
          if (Math.abs(d) > 0.02) done = false;
        });
        if (done) { Object.assign(c, st.goal); st.anim = false; }
      }
      camera.position.set(c.tx + c.dist * Math.sin(c.yaw) * Math.cos(c.pitch), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * Math.cos(c.yaw) * Math.cos(c.pitch));
      camera.lookAt(c.tx, c.ty, c.tz);
      renderer.render(scene, camera);

      // Callout labels. Top view: compact name + staggered leader line to each room. Room view: only the active room, with details.
      const mode = st.mode;
      arr(st.labels).forEach((l) => {
        const show = mode === 'top' || l.roomId === st.activeRoomId;
        if (!show) { l.box.style.display = 'none'; l.leader.style.display = 'none'; l.dot.style.display = 'none'; return; }
        v.copy(l.pos).project(camera);
        const ax = (v.x * 0.5 + 0.5) * cw, ay = (-v.y * 0.5 + 0.5) * ch;
        // Hide the callout when its room centre leaves the safe area, so it never floats over a neighbouring room.
        if (v.z > 1 || v.z < -1 || ax < 16 || ax > cw - 16 || ay < 50 || ay > ch - 20) {
          l.box.style.display = 'none'; l.leader.style.display = 'none'; l.dot.style.display = 'none';
          return;
        }
        const off = mode === 'top' ? 28 + l.level * 24 : 62;
        if (l.mode !== mode) {
          l.det.style.display = mode === 'top' ? 'none' : 'block';
          l.sum.style.display = mode === 'top' ? 'block' : 'none';
          l.mode = mode;
        }
        let by = ay - off;
        if (mode !== 'top' && by < 92) by = 92;
        const lh = Math.max(0, ay - by);
        l.box.style.display = 'block';
        l.box.style.transform = 'translate(-50%,-50%) translate(' + ax + 'px,' + by + 'px)';
        l.leader.style.display = lh > 2 ? 'block' : 'none';
        l.leader.style.left = ax + 'px';
        l.leader.style.top = by + 'px';
        l.leader.style.height = lh + 'px';
        l.dot.style.display = 'block';
        l.dot.style.transform = 'translate(-50%,-50%) translate(' + ax + 'px,' + ay + 'px)';
      });
    };
    loop();
    setSceneVer((n) => n + 1);

    return () => {
      dead = true; cancelAnimationFrame(raf);
      st.resize = null;
      if (ro) ro.disconnect();
      el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm);
      el.removeEventListener('pointerup', pu); el.removeEventListener('pointercancel', pu);
      el.removeEventListener('wheel', wh);
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      if (el.parentNode) el.parentNode.removeChild(el);
      st.scene = null; st.group = null;
    };
  }, [hostEl]);

  // Build / rebuild every room, wall and label when the map or the tiles change.
  useEffect(() => {
    const st = S.current;
    const group = st.group;
    const overlay = overlayRef.current;
    if (!group || !overlay) return undefined;
    let dead = false;
    const disp = [];
    const reg = (o) => { disp.push(o); return o; };
    const labels = [];

    const getImg = (item) => {
      const key = item.texture_url || ('p:' + item.design_code + item.name);
      if (imgCache.current[key]) return imgCache.current[key];
      imgCache.current[key] = new Promise((res) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => { const f = new Image(); f.onload = () => res(f); f.src = lookDataUrl(item); };
        im.src = item.texture_url || lookDataUrl(item);
      });
      return imgCache.current[key];
    };
    const tiled = (entry, wFt, hFt) => {
      const m = reg(new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 0.4, metalness: 0.05 }));
      const mm = tileMm(entry.item);
      const tw = mm[0] / 304.8, th = mm[1] / 304.8;
      getImg(entry.item).then((img) => {
        if (dead) return;
        const t = reg(new THREE.Texture(img));
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        t.wrapS = t.wrapT = entry.bookmatch ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
        t.repeat.set(Math.max(0.1, wFt / tw), Math.max(0.1, hFt / th));
        t.needsUpdate = true;
        m.map = t; m.color.set(0xffffff); m.needsUpdate = true;
      });
      return m;
    };
    const solid = (hex, rough) => reg(new THREE.MeshStandardMaterial({ color: hex, roughness: rough || 0.85 }));
    const wallN = solid(0xe9e5dc), floorN = solid(0xcdc7ba), counterM = solid(0x6b5a48), groundM = solid(0x1c2024), topM = solid(0xf4f1ea);
    const ceramicM = solid(0xf8fafc, 0.2), chromeM = solid(0x94a3b8, 0.3), bedM = solid(0x8c5a32, 0.7), sheetM = solid(0xf1f5f9, 0.85), sofaM = solid(0x475569, 0.8), tvM = solid(0x0f172a, 0.2);
    const doorM = solid(0x1a1410, 0.6), capM = solid(0x3a3f45, 0.5);

    const add = (geo, mat, x, y, z, rx) => {
      reg(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      group.add(m);
      return m;
    };
    const pick = (roomId, surface) => arr(entries).find((e) => e.roomId === roomId && effSurface(e) === surface) || null;
    const extFor = (roomId) => pick(roomId, 'exterior_wall') || arr(entries).find((e) => effSurface(e) === 'exterior_wall' && e.roomCategory !== 'elevation') || null;
    // Callout: room name, a short summary (top view) and one line per tiled surface (room view):
    // "Floor: WP-401 (1200x600)" + [padlock] LOCKED (green) or PENDING (amber).
    let labelIdx = 0;
    const addLabel = (room, title, rows, x, y, z) => {
      const list = arr(rows).filter((rw) => rw && rw[1]);
      const mine = arr(entries).filter((e) => e.roomId === room.roomId);
      const dotColor = mine.length === 0 ? '#888888' : (mine.every((e) => e.status === 'confirmed') ? '#6fdc8c' : '#ffcf70');
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;background:rgba(0,0,0,0.82);color:#fff;border:1px solid ' + G + ';border-radius:6px;padding:3px 7px;font:11px/1.35 sans-serif;white-space:nowrap;text-align:center;display:none;z-index:2;';
      const head = document.createElement('div');
      head.style.cssText = 'color:' + G + ';font-weight:700;';
      head.textContent = title;
      box.appendChild(head);
      const sum = document.createElement('div');
      sum.style.cssText = 'font-size:10px;color:#cfcfcf;';
      sum.textContent = list.length ? (list.filter((rw) => rw[1].status === 'confirmed').length + '/' + list.length + ' locked') : 'No tile yet';
      box.appendChild(sum);
      const det = document.createElement('div');
      det.style.cssText = 'display:none;text-align:left;margin-top:2px;';
      if (!list.length) {
        const none = document.createElement('div');
        none.style.cssText = 'color:#bbb;text-align:center;';
        none.textContent = 'No tile selected yet';
        det.appendChild(none);
      }
      list.forEach((rw) => {
        const e = rw[1];
        const sz = e.item && (e.item.size || e.item.size_code) ? ' (' + (e.item.size || e.item.size_code) + ')' : '';
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
        const txt = document.createElement('span');
        txt.textContent = rw[0] + ': ' + ((e.item && (e.item.design_code || e.item.name)) || '-') + sz;
        const badge = document.createElement('span');
        if (e.status === 'confirmed') {
          badge.style.cssText = 'display:inline-flex;align-items:center;gap:3px;font-weight:700;font-size:10px;color:#6fdc8c;';
          badge.innerHTML = LOCK_SVG + 'LOCKED';
        } else {
          badge.style.cssText = 'font-weight:700;font-size:10px;color:#ffcf70;';
          badge.textContent = 'PENDING';
        }
        row.appendChild(txt);
        row.appendChild(badge);
        det.appendChild(row);
      });
      box.appendChild(det);
      const leader = document.createElement('div');
      leader.style.cssText = 'position:absolute;left:0;top:0;width:1px;background:' + G + ';opacity:0.85;pointer-events:none;display:none;z-index:1;';
      const dot = document.createElement('div');
      dot.style.cssText = 'position:absolute;left:0;top:0;width:8px;height:8px;border-radius:4px;background:' + dotColor + ';border:1px solid #000;pointer-events:none;display:none;z-index:2;';
      overlay.appendChild(leader); overlay.appendChild(dot); overlay.appendChild(box);
      labels.push({ box, sum, det, leader, dot, pos: new THREE.Vector3(x, y, z), roomId: room.roomId, level: labelIdx % 3, mode: '' });
      labelIdx += 1;
    };

    let maxX = 20, maxZ = 20;
    arr(blocks).forEach((b) => { maxX = Math.max(maxX, b.x + b.w); maxZ = Math.max(maxZ, b.z + b.d); });
    add(new THREE.PlaneGeometry(maxX + 60, maxZ + 60), groundM, maxX / 2, -0.06, maxZ / 2, -Math.PI / 2);

    arr(blocks).forEach((b) => {
      const r = b.room;
      const fl = pick(r.roomId, 'floor');
      const rows = [];
      if (b.kind === 'room') {
        const wl = pick(r.roomId, 'wall');
        const fw = pick(r.roomId, 'feature_wall');
        const bs = pick(r.roomId, 'backsplash');
        const ex = r.roomCategory === 'bathroom' ? extFor(r.roomId) : null;
        const t = 0.35, h = b.h;
        add(new THREE.PlaneGeometry(b.w, b.d), fl ? tiled(fl, b.w, b.d) : floorN, b.x + b.w / 2, 0.02, b.z + b.d / 2, -Math.PI / 2);
        const kitchen = r.roomCategory === 'kitchen';
        const intBack = fw ? tiled(fw, b.w, h) : (wl ? tiled(wl, b.w, h) : wallN);
        const sideWall = () => (wl ? tiled(wl, b.d, h) : wallN);
        const extBack = ex ? tiled(ex, b.w, h) : wallN;
        add(new THREE.BoxGeometry(b.w, h, t), [wallN, wallN, topM, topM, intBack, extBack], b.x + b.w / 2, h / 2, b.z + t / 2);
        add(new THREE.BoxGeometry(t, h, b.d), [sideWall(), ex ? tiled(ex, b.d, h) : wallN, topM, topM, wallN, wallN], b.x + t / 2, h / 2, b.z + b.d / 2);
        add(new THREE.BoxGeometry(t, h, b.d), [ex ? tiled(ex, b.d, h) : wallN, sideWall(), topM, topM, wallN, wallN], b.x + b.w - t / 2, h / 2, b.z + b.d / 2);

        if (kitchen) {
          add(new THREE.BoxGeometry(b.w - 1, 2.9, 2), counterM, b.x + b.w / 2, 1.45, b.z + t + 1.05);
          if (bs) add(new THREE.PlaneGeometry(b.w - 1, 3), tiled(bs, b.w - 1, 3), b.x + b.w / 2, 4.6, b.z + t + 0.03);
        } else if (r.roomCategory === 'bathroom') {
          add(new THREE.BoxGeometry(1.4, 1.5, 2.1), ceramicM, b.x + 1.4, 0.75, b.z + t + 1.1);
          add(new THREE.BoxGeometry(1.4, 1.3, 0.6), ceramicM, b.x + 1.4, 2.0, b.z + t + 0.35);
          add(new THREE.BoxGeometry(1.8, 0.6, 1.4), ceramicM, b.x + b.w - 1.6, 2.6, b.z + t + 0.75);
          add(new THREE.BoxGeometry(0.15, 3.5, 0.15), chromeM, b.x + b.w / 2, 5.2, b.z + t + 0.2);
        } else if (r.roomCategory === 'bedroom') {
          const bw = Math.min(6, b.w - 2), bd = Math.min(6.5, b.d - 2);
          add(new THREE.BoxGeometry(bw, 1.3, bd), bedM, b.x + b.w / 2, 0.65, b.z + t + bd / 2 + 0.2);
          add(new THREE.BoxGeometry(bw - 0.3, 0.4, bd - 0.3), sheetM, b.x + b.w / 2, 1.5, b.z + t + bd / 2 + 0.2);
        } else if (r.roomCategory === 'hall') {
          const sw = Math.min(7, b.w - 2);
          add(new THREE.BoxGeometry(sw, 1.4, 2.4), sofaM, b.x + b.w / 2, 0.7, b.z + b.d - 1.8);
          add(new THREE.BoxGeometry(Math.min(5, b.w - 2), 2.5, 0.2), tvM, b.x + b.w / 2, 4.5, b.z + t + 0.15);
        }

        rows.push(['Floor', fl], ['Wall', wl], [r.roomCategory === 'hall' ? 'TV Wall' : 'Feature Wall', fw], ['Backsplash', bs], ['Exterior', ex]);
        addLabel(r, r.roomName, rows, b.x + b.w / 2, 0.3, b.z + b.d / 2);
      } else if (b.kind === 'stairs') {
        const n = Math.max(2, Math.min(40, Number(r.stepCount) || 18));
        const st2 = pick(r.roomId, 'steps');
        const tread = st2 ? tiled(st2, b.w, TREAD_FT) : floorN;
        const riser = st2 ? tiled(st2, b.w, RISER_FT) : floorN;
        for (let i = 0; i < n; i++) {
          const hgt = (i + 1) * RISER_FT;
          const zc = b.z + b.d - (i + 1) * TREAD_FT + TREAD_FT / 2;
          add(new THREE.BoxGeometry(b.w, hgt, TREAD_FT), [wallN, wallN, tread, wallN, riser, wallN], b.x + b.w / 2, hgt / 2, zc);
        }
        rows.push(['Steps', st2]);
        addLabel(r, r.roomName + ' (' + n + ' steps)', rows, b.x + b.w / 2, n * RISER_FT * 0.5, b.z + b.d / 2);
      } else if (b.kind === 'elevation') {
        const ef = pick(r.roomId, 'exterior_wall');
        const th = b.d;
        const cx = b.x + b.w / 2, cz = b.z + th / 2;
        const faceM = ef ? tiled(ef, b.w, b.h) : wallN;
        add(new THREE.BoxGeometry(b.w, b.h, th), [capM, capM, topM, topM, faceM, wallN], cx, b.h / 2, cz);
        add(new THREE.BoxGeometry(b.w + 0.8, 0.5, th + 0.6), capM, cx, b.h + 0.25, cz);
        add(new THREE.BoxGeometry(b.w + 0.4, 0.6, th + 0.3), counterM, cx, 0.3, cz);
        add(new THREE.PlaneGeometry(3.5, Math.min(7, b.h - 1)), doorM, cx, Math.min(7, b.h - 1) / 2 + 0.6, b.z + th + 0.03);
        rows.push(['Elevation', ef]);
        addLabel(r, r.roomName, rows, cx, b.h * 0.5, b.z + th + 0.1);
      } else {
        add(new THREE.PlaneGeometry(b.w, b.d), fl ? tiled(fl, b.w, b.d) : floorN, b.x + b.w / 2, 0.03, b.z + b.d / 2, -Math.PI / 2);
        rows.push(['Floor', fl]);
        addLabel(r, r.roomName, rows, b.x + b.w / 2, 0.3, b.z + b.d / 2);
      }
    });

    const asp = st.aspect;
    const top = bboxOf(blocks, () => true) || { cx: 10, cz: 8, bw: 20, bd: 16 };
    const P = { top: goalFrom(top, 1.3, 0.15, asp, 8) };
    const set = (key, fn, pitch, yaw) => { const bb = bboxOf(blocks, fn); P[key] = bb ? goalFrom(bb, pitch, yaw, asp, 10) : null; };
    set('hall', (k) => k.kind === 'room' && k.room.roomCategory === 'hall', 0.75, 0.2);
    set('bedroom', (k) => k.kind === 'room' && k.room.roomCategory === 'bedroom', 0.8, 0.2);
    set('kitbath', (k) => k.kind === 'room' && (k.room.roomCategory === 'kitchen' || k.room.roomCategory === 'bathroom'), 0.8, 0.5);
    set('staircase', (k) => k.kind === 'stairs', 0.5, 0.9);
    set('faliyu', (k) => k.kind === 'faliyu', 0.8, 0.1);
    const eb = bboxOf(blocks, (k) => k.kind === 'elevation');
    const eh = arr(blocks).filter((k) => k.kind === 'elevation').reduce((m, k) => Math.max(m, k.h), 10);
    P.elevation = eb ? { tx: eb.cx, ty: eh * 0.45, tz: eb.cz, yaw: 0, pitch: 0.2, dist: Math.min(200, distFor(eb.bw * 1.1 + 2, eh * 1.3, asp)) } : null;
    st.presets = P;
    st.labels = labels;
    if (st.first || st.snap) {
      const g0 = st.slide === 1 && st.focusGoal ? st.focusGoal : P.top;
      Object.assign(st.cur, g0); st.anim = false; st.goal = null; st.first = false; st.snap = false;
    }

    return () => {
      dead = true;
      st.labels = [];
      while (group.children.length) group.remove(group.children[0]);
      arr(disp).forEach((d) => { if (d && d.dispose) d.dispose(); });
      arr(labels).forEach((l) => {
        if (l.box.parentNode) l.box.parentNode.removeChild(l.box);
        if (l.leader.parentNode) l.leader.parentNode.removeChild(l.leader);
        if (l.dot.parentNode) l.dot.parentNode.removeChild(l.dot);
      });
    };
  }, [blocks, entries, sceneVer, showSetup]);
  // Jump (no animation) to the current slide's camera: Slide 1 = active room, Slide 2 = Full House Top View.
  function snapView() {
    const st = S.current;
    const g = st.slide === 1 ? (st.focusGoal || (st.presets && st.presets.top)) : (st.presets && st.presets.top);
    if (!g) { st.snap = true; return; }
    if (st.resize) st.resize();
    Object.assign(st.cur, g);
    st.anim = false; st.goal = null; st.snap = false;
  }

  // Force a renderer resize whenever the 3D area becomes visible again.
  useEffect(() => {
    if (showSetup || tab !== 1) return undefined;
    const st = S.current;
    let n = 0;
    let raf = 0;
    const tick = () => {
      if (st.resize) st.resize();
      n += 1;
      if (n < 4) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showSetup, tab, slide, sceneVer]);

  // As soon as the setup screen closes, snap the camera.
  useEffect(() => {
    if (showSetup || !hp.ready) return undefined;
    const st = S.current;
    st.snap = true;
    const t1 = setTimeout(snapView, 80);
    const t2 = setTimeout(snapView, 350);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [showSetup, sceneVer, hp.ready]);

  // Smooth zoom when the buyer changes slide, room or surface.
  useEffect(() => {
    if (showSetup || tab !== 1) return;
    const st = S.current;
    const g = slide === 1 ? st.focusGoal : (st.presets && st.presets.top);
    if (!g) return;
    st.goal = { ...g }; st.anim = true;
  }, [slide, focusSig, blocks, sceneVer, showSetup, tab]);

  const samples = arr(hp.shortlist);
  const pendingCount = arr(entries).filter((e) => e.status !== 'confirmed').length;
  const targetWarn = !!(activeRoom && target && isSlippery(target.item) && needsAntiSlip(activeRoom.roomCategory, activeSurface));
  const activeLabel = activeRoom ? activeRoom.roomName + ' - ' + pillLabel(activeSurface, activeRoom.roomCategory) : '';
  const sl = (e) => pillLabel(effSurface(e), e.roomCategory);

  function chooseRoom(id) {
    const r = arr(mapRooms).find((x) => x.roomId === id);
    const first = r ? (pillSurfaces(r)[0] || '') : '';
    const en = arr(entries).find((e) => e.roomId === id && effSurface(e) === first);
    setSelRoomId(id);
    setSelSurface('');
    setToast('');
    setSampleOpen(!(en && en.status === 'confirmed'));
  }

  function chooseSurface(s) {
    const en = activeRoom ? arr(entries).find((e) => e.roomId === activeRoom.roomId && effSurface(e) === s) : null;
    setSelSurface(s);
    setToast('');
    setSampleOpen(!(en && en.status === 'confirmed'));
  }

  // Builder shortcut: copy the active Bedroom/Bathroom Floor + Wall tiles to all similar rooms.
  function applyAll() {
    if (!activeRoom) return;
    const r = hp.applyToSimilarRooms(activeRoom.roomId);
    if (r.tiles > 0) setToast('Copied Floor / Wall tiles of ' + activeRoom.roomName + ' to ' + r.rooms + ' other room' + (r.rooms > 1 ? 's' : '') + '.');
    else setToast('Add a Floor or Wall tile to ' + activeRoom.roomName + ' first.');
  }

  // Tapping a sample previews it at once on the active room surface.
  function applySample(sm) {
    if (!activeRoom || !activeSurface) return;
    if (target) {
      hp.swapEntryItem(target.entryId, sm);
    } else {
      const r = activeRoom;
      hp.saveEntry({
        room: { roomId: r.roomId, roomName: r.roomName, roomCategory: r.roomCategory, lengthFt: r.lengthFt, widthFt: r.widthFt, wallHeightFt: r.wallHeightFt, stepCount: r.stepCount, stepWidthFt: r.stepWidthFt, virtual: false },
        surface: activeSurface,
        wallScope: 'all',
        bookmatch: false,
        item: sm,
        status: 'pending',
      });
    }
    setToast('Showing ' + (sm.design_code || sm.name) + ' on ' + activeLabel + '. Tap Lock / Confirm This Tile to keep it.');
    trackActivity({ id: sm.factory_id, name: sm.factory_name }, { design_code: sm.design_code, name: sm.name, size_code: sm.size, finish: sm.finish }, 'room_test', { roomType: activeRoom.roomCategory, area: target ? target.areaSqft : undefined });
  }

  function lockTarget(entry) {
    const t = entry || target;
    if (!t) { setToast('Tap a sample first, then lock it for this surface.'); return; }
    hp.lockEntry(t.entryId);
    trackActivity({ id: t.item.factory_id, name: t.item.factory_name }, { design_code: t.item.design_code, name: t.item.name, size_code: t.item.size, finish: t.item.finish }, 'lock_tile', { boxes: t.boxes, roomType: t.roomCategory, area: t.areaSqft });
    const nxt = arr(entries).find((e) => e.entryId !== t.entryId && e.status !== 'confirmed');
    if (nxt) {
      setSelRoomId(nxt.roomId); setSelSurface(effSurface(nxt));
      setSampleOpen(true);
      setToast('Locked ' + t.roomName + ' - ' + sl(t) + '. Next: ' + nxt.roomName + ' - ' + sl(nxt) + '.');
    } else {
      setSampleOpen(false);
      setToast('Locked ' + t.roomName + ' - ' + sl(t) + '. Every added surface is confirmed. Pick another room or place your order.');
    }
  }

  // One tap clears the tile from the active surface.
  function removeTile() {
    if (!target) return;
    hp.removeEntry(target.entryId);
    setToast('Removed the tile from ' + activeLabel + '.');
  }

  function goPreset(key) {
    const st = S.current;
    const g = (st.presets && (st.presets[key] || st.presets.top)) || null;
    if (!g) return;
    if (st.resize) st.resize();
    st.goal = { ...g }; st.anim = true;
  }

  function generateHouse(rooms, label) {
    hp.setHouseMap(rooms, label);
    setEditMap(false);
    setSelRoomId('');
    setSelSurface('');
    setSlide(2);
    S.current.slide = 2;
    S.current.snap = true;
    setTimeout(snapView, 250);
    setTimeout(snapView, 600);
  }

  // Only surfaces that have a tile are counted. Empty rooms never add boxes, weight or price.
  const calc = useMemo(() => {
    let sub = 0, unpriced = 0, fill = 0, totalKg = 0;
    arr(entries).forEach((e) => {
      const per = priceInCurrency({ inr: e.item.price_inr, usd: e.item.price_usd }, code, rates);
      if (per > 0) sub += per * e.boxes; else unpriced += 1;
      fill += e.boxes / (Number(e.item.boxes_20ft) || 1000);
      totalKg += e.boxes * (Number(e.item.kg_per_box) || 27);
    });
    const gst = code === 'INR' ? sub * 0.18 : 0;
    const tons = Math.round((totalKg / 1000) * 100) / 100;
    const vehicle = tons <= 10 ? '10-Ton Eicher Truck' : tons <= 16 ? '16-Ton 6-Wheeler Truck' : '28-Ton Trailer / 20ft Container';
    return { sub, gst, total: sub + gst, unpriced, fill, tons, vehicle };
  }, [entries, code, rates]);

  const factories = useMemo(() => {
    const m = {}; const o = [];
    arr(entries).forEach((e) => {
      const k = String(e.item.factory_id) + '|' + e.item.factory_name;
      if (!m[k]) { m[k] = { id: e.item.factory_id, name: e.item.factory_name, whatsapp: e.item.factory_whatsapp, list: [] }; o.push(k); }
      m[k].list.push(e);
    });
    return o.map((k) => {
      const f = m[k];
      let sub = 0;
      f.list.forEach((e) => { const p = priceInCurrency({ inr: e.item.price_inr, usd: e.item.price_usd }, code, rates); if (p > 0) sub += p * e.boxes; });
      const kg = f.list.reduce((s, e) => s + e.boxes * (Number(e.item.kg_per_box) || 27), 0);
      return {
        ...f,
        sqft: r2(f.list.reduce((s, e) => s + e.areaSqft, 0)),
        boxes: f.list.reduce((s, e) => s + e.boxes, 0),
        pieces: f.list.reduce((s, e) => s + (e.pieces || 0), 0),
        tons: r2(kg / 1000),
        sub,
      };
    });
  }, [entries, code, rates]);

  function lineText(e) {
    const per = priceInCurrency({ inr: e.item.price_inr, usd: e.item.price_usd }, code, rates);
    return '- [' + (e.status === 'confirmed' ? 'CONFIRMED' : 'PENDING') + '] ' + e.roomName + (e.roomCategory === 'staircase' ? ' (' + e.stepCount + ' steps)' : '') + ' / ' + surfaceLabel(effSurface(e), e.roomCategory) + ': ' + (e.item.design_code || e.item.name) + ', ' + e.item.size + ' mm, ' + (e.item.finish || '-') + ', ' + e.areaSqft + ' sq.ft, ' + e.boxes + ' boxes' + (e.pieces ? ' (' + e.pieces + ' pcs)' : '') + (e.bookmatch ? ', bookmatch' : '') + (per > 0 ? ', ' + formatMoney(per * e.boxes, code) : ', price on request');
  }

  function buyerPhone() {
    const ph = buyer.phone.replace(/D/g, '');
    if (!buyer.name.trim() || ph.length < 8 || !buyer.city.trim()) { setMsg('Enter buyer name, valid phone and city to place the order.'); return ''; }
    setMsg('');
    saveBuyer({ name: buyer.name.trim(), phone: ph, city: buyer.city.trim() });
    return ph;
  }
  function factoryText(f) {
    const gst = code === 'INR' ? f.sub * 0.18 : 0;
    return [
      'Factory: ' + f.name,
      arr(f.list).map(lineText).join('\n'),
      'Area: ' + f.sqft + ' sq.ft | Boxes: ' + f.boxes + (f.pieces ? ' (' + f.pieces + ' pcs)' : '') + ' | Weight: ' + f.tons + ' tons',
      f.sub > 0 ? 'Estimated subtotal: ' + formatMoney(f.sub, code) + (code === 'INR' ? ' + GST 18% ' + formatMoney(gst, code) + ' = ' + formatMoney(f.sub + gst, code) : '') : 'Please share live factory rates.',
    ].join('\n');
  }
 function rowsFor(list, ph) {
    return arr(list).map((e) => {
      const p = priceInCurrency({ inr: e.item.price_inr, usd: e.item.price_usd }, 'INR', rates);
      return {
        factory_id: e.item.factory_id !== undefined && e.item.factory_id !== null ? String(e.item.factory_id) : null,
        factory_name: e.item.factory_name || null,
        buyer_name: buyer.name.trim(), buyer_phone: ph, buyer_city: buyer.city.trim(),
        design_code: (e.item.design_code || e.item.name) + ' | ' + e.roomName + ' ' + sl(e),
        size_key: e.item.size || null, finish: e.item.finish || null, boxes: e.boxes,
        estimated_total: e.item.price_inr > 0 ? Math.round(e.item.price_inr * e.boxes) : (p > 0 ? Math.round(p * e.boxes) : null),
        status: 'new',
      };
    });
  }

  function saveAndTrack(list, ph) {
    try { Promise.resolve(supabase.from('tile_enquiries').insert(rowsFor(list, ph))).then(function () {}, function () {}); } catch (er) {}
    arr(list).forEach((e) => {
      trackActivity({ id: e.item.factory_id, name: e.item.factory_name }, { design_code: e.item.design_code, name: e.item.name, size_code: e.item.size, finish: e.item.finish }, 'enquiry', { boxes: e.boxes, roomType: e.roomCategory, area: e.areaSqft });
    });
  }
  function orderFor(f) {
    const ph = buyerPhone();
    if (!ph) return;
    const text = ['Complete House Order - Morbi Tiles by Govind', 'Buyer: ' + buyer.name.trim() + ', ' + buyer.city.trim() + ', ' + ph, '', factoryText(f)].join('\n');
    try { window.open(waLink(f.whatsapp, text), '_blank'); } catch (er) {}
    saveAndTrack(f.list, ph);
    setMsg('Order enquiry saved and WhatsApp opened for ' + f.name + '.');
  }

  function masterOrder() {
    const ph = buyerPhone();
    if (!ph) return;
    const text = [
      'MASTER MULTI-FACTORY ORDER - Morbi Tiles by Govind',
      'Buyer: ' + buyer.name.trim() + ', ' + buyer.city.trim() + ', ' + ph,
      'Total: ' + hp.totals.sqft + ' sq.ft | ' + hp.totals.boxes + ' boxes' + (hp.totals.pieces ? ' (' + hp.totals.pieces + ' pcs)' : '') + ' | ' + calc.tons + ' tons | ' + calc.vehicle,
      '',
      arr(factories).map(factoryText).join('\n\n'),
    ].join('\n');
    try { window.open(waLink(GOVIND_WA, text), '_blank'); } catch (er) {}
    saveAndTrack(entries, ph);
    setMsg('Master order saved for ' + factories.length + ' factories and sent to the Govind expert on WhatsApp.');
  }
 function openDocs() {
    setDocRef(newPiRef());
    setDocIso(new Date().toISOString());
    setDocMsg('');
    setDocOpen(true);
  }

  function docBuyerOk() {
    const ph = String(buyer.phone || '').replace(/D/g, '');
    if (!buyer.name.trim() || ph.length < 8 || !buyer.city.trim()) {
      setDocMsg('Enter buyer name, phone and destination city / country first.');
      return '';
    }
    saveBuyer({ name: buyer.name.trim(), phone: ph, city: buyer.city.trim() });
    setDocMsg('');
    return ph;
  }

  const docData = docOpen ? buildExportData(entries, rates, buyer, docRef, docIso) : null;

  function printDocs() {
    if (!docData || !docBuyerOk()) return;
    const w = window.open('', '_blank');
    if (!w) { setDocMsg('Allow pop-ups to print or save the PDF.'); return; }
    w.document.write(buildPrintHtml(docData));
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch (er) {} }, 400);
  }

  function shareDocs() {
    if (!docData) return;
    const ph = docBuyerOk();
    if (!ph) return;
    try { window.open(waLink(GOVIND_WA, buildShareText(docData)), '_blank'); } catch (er) {}
    saveAndTrack(entries, ph);
    setDocMsg('Export PI request saved and WhatsApp opened for the Govind export desk.');
  }

  const chip = (on) => ({ flex: '0 0 auto', padding: '9px 12px', minHeight: 40, fontSize: 12, borderRadius: 18, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G, whiteSpace: 'nowrap' });
  const inp = { width: '100%', boxSizing: 'border-box', padding: 11, fontSize: 16, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff', marginBottom: 8 };
  const small = { width: 36, height: 36, borderRadius: 8, border: '1px solid ' + G, background: '#111', color: G, fontSize: 18 };
  const card = { background: '#151515', border: '1px solid #2c2c2c', borderRadius: 10, padding: 10, marginBottom: 12 };
  function renderEntry(e) {
    const per = priceInCurrency({ inr: e.item.price_inr, usd: e.item.price_usd }, code, rates);
    return (
      <div key={e.entryId} style={{ padding: '8px 0', borderTop: '1px solid #262626', fontSize: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span>{e.roomName} - {surfaceLabel(effSurface(e), e.roomCategory)}: <strong>{e.item.design_code || e.item.name}</strong> - {e.item.size} mm {e.bookmatch ? '- bookmatch' : ''} <StatusBadge status={e.status} /></span>
          <button onClick={() => hp.removeEntry(e.entryId)} style={{ background: 'none', border: '1px solid #666', color: '#ddd', borderRadius: 6, padding: '4px 8px', fontSize: 12, height: 28 }}>Remove</button>
        </div>
        <div style={{ color: '#999', fontSize: 12 }}>{e.areaSqft} sq.ft{e.pieces ? ' | ' + e.pieces + ' pcs' : ''}{e.item.pcs_per_box ? ' (' + e.item.pcs_per_box + ' pcs/box)' : ''}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
          <button style={small} onClick={() => hp.updateEntry(e.entryId, { boxesManual: Math.max(1, e.boxes - 1) })}>-</button>
          <strong style={{ minWidth: 60, textAlign: 'center' }}>{e.boxes} boxes</strong>
          <button style={small} onClick={() => hp.updateEntry(e.entryId, { boxesManual: e.boxes + 1 })}>+</button>
          {e.status !== 'confirmed' ? <button onClick={() => lockTarget(e)} style={{ padding: '8px 10px', minHeight: 36, fontSize: 12, fontWeight: 700, background: '#25D366', color: '#000', border: 'none', borderRadius: 8 }}>Lock</button> : null}
          <button onClick={() => setCadId(e.entryId)} style={{ padding: '8px 10px', minHeight: 36, fontSize: 12, fontWeight: 700, background: '#111', color: G, border: '1px solid ' + G, borderRadius: 8 }}>Cut Plan</button>
          <span style={{ marginLeft: 'auto' }}>{per > 0 ? formatMoney(per * e.boxes, code) : 'On Request'}</span>
        </div>
      </div>
    );
  }

  const shortMap = (hp.mapLabel || (arr(hp.rooms).length ? 'Custom House Map' : '')).split(' / ')[0];
  const cat0 = activeRoom ? activeRoom.roomCategory : '';
  const similarCount = activeRoom ? arr(mapRooms).filter((r) => r.roomId !== activeRoom.roomId && r.roomCategory === cat0).length : 0;
  const canApplyAll = !!activeRoom && (cat0 === 'bedroom' || cat0 === 'bathroom') && similarCount > 0
    && arr(entries).some((e) => e.roomId === activeRoom.roomId && (effSurface(e) === 'floor' || effSurface(e) === 'wall'));
  const applyLabel = cat0 === 'bedroom' ? 'Apply to All Bedrooms' : 'Apply to All Bathrooms';
  const chipO = (on) => ({ flex: '0 0 auto', padding: '6px 10px', minHeight: 34, fontSize: 12, fontWeight: 700, borderRadius: 16, border: '1px solid ' + G, background: on ? G : 'rgba(0,0,0,0.72)', color: on ? '#000' : G, whiteSpace: 'nowrap' });

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 90, background: '#0d0d0d', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', zIndex: 30, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderBottom: '1px solid #2a2a2a' }}>
        <button onClick={onClose} style={{ padding: '8px 10px', minHeight: 40, background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, fontSize: 13 }}>Back</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, color: '#999', lineHeight: 1.1 }}>My 3D House</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: G, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Active Map: {shortMap || 'Not set yet'}</div>
        </div>
        {!showSetup ? (
          <button onClick={() => setEditMap(true)} style={{ padding: '6px 10px', minHeight: 40, maxWidth: 132, background: '#111', color: G, border: '1px solid ' + G, borderRadius: 8, fontSize: 11, fontWeight: 700, lineHeight: 1.15 }}>
            Change House (1/2/3/4 BHK)
          </button>
        ) : null}
      </div>

      {showSetup ? (
        <HouseMapSetup
          initialRooms={hp.rooms}
          initialLabel={hp.mapLabel}
          hasEntries={arr(entries).length > 0}
          onGenerate={generateHouse}
          onCancel={hp.mapReady ? () => setEditMap(false) : null}
        />
      ) : null}

      <div style={{ display: showSetup ? 'none' : 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div style={{ position: 'relative', zIndex: 30, display: 'flex', gap: 6, padding: '5px 8px' }}>
          <button style={{ ...chip(tab === 1), flex: 1, minHeight: 36 }} onClick={() => setTab(1)}>3D House Walkthrough</button>
          <button style={{ ...chip(tab === 2), flex: 1, minHeight: 36 }} onClick={() => setTab(2)}>Room-by-Room Estimate</button>
        </div>

        <div style={{ display: tab === 1 ? 'flex' : 'none', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div style={{ position: 'relative', zIndex: 1, flex: 1, minHeight: 200, overflow: 'hidden' }}>
            <div ref={setHostEl} style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 1 }} />
            {!webglOk ? <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', color: '#ccc', zIndex: 3 }}>3D is not supported on this device. Your room list and estimate still work.</div> : null}
            <div ref={overlayRef} style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2 }} />

            <div style={{ position: 'absolute', top: 6, left: 6, right: 6, zIndex: 6, pointerEvents: 'none' }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button style={{ ...chipO(slide === 1), pointerEvents: 'auto' }} onClick={() => setSlide(1)}>Room Focus</button>
                <button style={{ ...chipO(slide === 2), pointerEvents: 'auto' }} onClick={() => setSlide(2)}>Top View</button>
                {slide === 1 ? (
                  <select value={activeRoom ? activeRoom.roomId : ''} onChange={(e) => chooseRoom(e.target.value)} style={{ pointerEvents: 'auto', flex: 1, minWidth: 90, boxSizing: 'border-box', minHeight: 36, padding: '6px 8px', fontSize: 13, borderRadius: 8, border: '1px solid ' + G, background: 'rgba(0,0,0,0.78)', color: '#fff' }}>
                    {arr(mapRooms).map((r) => {
                      const n = arr(entries).filter((e) => e.roomId === r.roomId).length;
                      return <option key={r.roomId} value={r.roomId}>{r.roomName}{n ? ' (' + n + ')' : ''}</option>;
                    })}
                  </select>
                ) : null}
              </div>
              {slide === 1 ? (
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingTop: 6, pointerEvents: 'auto', WebkitOverflowScrolling: 'touch' }}>
                  {arr(pills).map((s) => {
                    const en = activeRoom ? arr(entries).find((e) => e.roomId === activeRoom.roomId && effSurface(e) === s) : null;
                    return (
                      <button key={s} style={chipO(s === activeSurface)} onClick={() => chooseSurface(s)}>
                        {pillLabel(s, activeRoom ? activeRoom.roomCategory : '')}{en ? (en.status === 'confirmed' ? ' - Locked' : ' - Pending') : ''}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {slide === 1 && arr(entries).length === 0 ? (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', color: '#ccc', padding: '0 20px', fontSize: 12, pointerEvents: 'none', zIndex: 3 }}>
                Pick a room and a surface above, then tap a sample below to see it here.
              </div>
            ) : null}
          </div>

          {slide === 1 ? (
            <div style={{ position: 'relative', zIndex: 30, pointerEvents: 'auto', background: '#121212', borderTop: '1px solid ' + G, padding: '5px 8px calc(6px + env(safe-area-inset-bottom, 0px))', maxHeight: '34vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={() => setSampleOpen(!sampleOpen)} style={{ flex: '0 0 auto', padding: '6px 10px', minHeight: 34, fontSize: 11, fontWeight: 700, background: '#111', color: G, border: '1px solid ' + G, borderRadius: 8 }}>
                  Samples ({samples.length}) {sampleOpen ? 'Hide' : 'Show'}
                </button>
                <span style={{ flex: 1, minWidth: 0, fontSize: 12, color: '#ddd', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeLabel}</span>
                <span style={{ fontSize: 11, color: '#bbb', whiteSpace: 'nowrap' }}>{pendingCount} pending</span>
              </div>
              {sampleOpen ? (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '8px 0 4px', WebkitOverflowScrolling: 'touch' }}>
                  {samples.length === 0 ? <div style={{ fontSize: 12, color: '#999' }}>Shortlist samples in the showroom with + Shortlist Sample, then tap them here to try on this surface.</div> : null}
                  {arr(samples).map((sm, i) => {
                    const on = !!(target && String(target.item.id) === String(sm.id) && target.item.design_code === sm.design_code);
                    return (
                      <div key={String(sm.id) + sm.design_code + i} style={{ position: 'relative', flex: '0 0 auto', width: 62 }}>
                        <button onClick={() => applySample(sm)} style={{ width: '100%', padding: 0, background: 'none', border: 'none', color: '#ddd', textAlign: 'center' }}>
                          <div style={{ width: 46, height: 46, margin: '0 auto', borderRadius: 8, border: on ? '3px solid ' + G : '1px solid #444', boxSizing: 'border-box', backgroundColor: '#222', backgroundImage: sm.texture_url ? 'url(' + sm.texture_url + ')' : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                          <div style={{ fontSize: 9, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{(i + 1) + '. ' + (sm.design_code || sm.name)}</div>
                          <div style={{ fontSize: 9, color: G, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sm.size || sm.size_code || '-'}</div>
                        </button>
                        <button aria-label="Remove sample" onClick={() => { hp.removeFromShortlist(sm); setToast('Removed ' + (sm.design_code || sm.name) + ' from your samples.'); }} style={{ position: 'absolute', top: -6, right: 0, width: 22, height: 22, borderRadius: 11, border: '1px solid #000', background: '#e5e7eb', color: '#000', fontSize: 14, lineHeight: '18px', fontWeight: 700, padding: 0, cursor: 'pointer' }}>&times;</button>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {targetWarn ? <div style={{ padding: 6, margin: '4px 0', background: '#3a2a08', border: '1px solid #e0a030', borderRadius: 8, color: '#ffd98a', fontSize: 11 }}>{SAFETY_NOTE}</div> : null}
              {toast ? <div style={{ fontSize: 11.5, color: '#9fe0ae', margin: '4px 0' }}>{toast}</div> : null}

              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                {!target ? (
                  <div style={{ flex: 1, textAlign: 'center', fontSize: 12, color: '#bbb', padding: '8px 0' }}>No tile on {activeLabel} yet. Tap a sample to preview it.</div>
                ) : target.status === 'confirmed' ? (
                  <div style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#6fdc8c', padding: '10px 0' }}>Locked / Confirmed</div>
                ) : (
                  <button onClick={() => lockTarget(null)} style={{ flex: 2, minHeight: 44, padding: 8, fontSize: 14, fontWeight: 700, background: '#25D366', color: '#000', border: 'none', borderRadius: 10 }}>
                    Lock / Confirm This Tile
                  </button>
                )}
                {target ? (
                  <button onClick={removeTile} style={{ flex: 1, minHeight: 44, padding: 8, fontSize: 13, fontWeight: 700, background: '#111', color: '#ffb4b4', border: '1px solid #ef4444', borderRadius: 10 }}>
                    Remove Tile
                  </button>
                ) : null}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                {canApplyAll ? (
                  <button onClick={applyAll} style={{ flex: 1, minHeight: 38, padding: 6, fontSize: 12, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 10 }}>
                    {applyLabel}
                  </button>
                ) : null}
                <button onClick={() => setCadId(target ? target.entryId : (arr(entries)[0] ? arr(entries)[0].entryId : 'none'))} style={{ flex: 1, minHeight: 38, padding: 6, fontSize: 12, fontWeight: 700, background: '#111', color: G, border: '1px solid ' + G, borderRadius: 10 }}>
                  2D Mason Cutting Plan (Tile-CAD)
                </button>
              </div>
            </div>
          ) : (
            <div style={{ position: 'relative', zIndex: 30, pointerEvents: 'auto', display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 8px calc(8px + env(safe-area-inset-bottom, 0px))', borderTop: '1px solid #2a2a2a', background: '#101010' }}>
              {arr(PRESETS).map((p) => <button key={p.key} style={chip(false)} onClick={() => goPreset(p.key)}>{p.label}</button>)}
            </div>
          )}
        </div>
        <div style={{ display: tab === 2 ? 'block' : 'none', flex: 1, minHeight: 0, overflowY: 'auto', padding: '4px 12px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '4px 0 8px' }}>
            <span style={{ fontSize: 12, color: '#aaa' }}>Currency</span>
            <CurrencySwitcher code={code} setCode={setCode} live={live} />
          </div>
          {arr(entries).length === 0 ? <div style={{ color: '#aaa', fontSize: 14, padding: 16 }}>No tiles chosen yet. Rooms without a tile are not counted in boxes, weight or price.</div> : null}

          {arr(entries).length ? (
            <div>
              <div style={{ background: '#151515', border: '1px solid ' + G, borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: '#999', marginBottom: 6 }}>Counted: {hp.totals.rooms} of {hp.totals.mapRooms} map rooms have tiles. Empty rooms are not included.</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Grand total area</span><strong>{hp.totals.sqft} sq.ft</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Grand total boxes</span><strong>{hp.totals.boxes}{hp.totals.pieces ? ' (' + hp.totals.pieces + ' pcs)' : ''}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Weight &amp; Vehicle</span><strong style={{ color: G }}>{calc.tons} Tons ({calc.vehicle})</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{calc.sub > 0 ? formatMoney(calc.sub, code) : 'On Request'}</span></div>
                {code === 'INR' && calc.sub > 0 ? <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST 18%</span><span>{formatMoney(calc.gst, code)}</span></div> : null}
                {calc.sub > 0 ? <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: G, borderTop: '1px solid #333', marginTop: 4, paddingTop: 4 }}><span>Total</span><span>{formatMoney(calc.total, code)}</span></div> : null}
                {calc.unpriced > 0 ? <div style={{ fontSize: 12, color: '#ffcf70', marginTop: 4 }}>{calc.unpriced} item(s) are price on request. The factory will quote them.</div> : null}
                {pendingCount > 0 ? <div style={{ fontSize: 12, color: '#ffcf70', marginTop: 6 }}>{pendingCount} surface(s) are still PENDING. You can order now or lock them first.</div> : <div style={{ fontSize: 12, color: '#6fdc8c', marginTop: 6 }}>All surfaces CONFIRMED.</div>}
                <div style={{ marginTop: 10, fontSize: 12, color: '#bbb' }}>Container load (approx): {calc.fill.toFixed(2)} x 20ft container</div>
                <div style={{ height: 10, background: '#2a2a2a', borderRadius: 5, overflow: 'hidden', marginTop: 4 }}>
                  <div style={{ width: Math.min(100, calc.fill * 100) + '%', height: '100%', background: calc.fill >= 1 ? '#25D366' : G }} />
                </div>
                <a href="/ride" style={{ display: 'block', textAlign: 'center', marginTop: 10, padding: 10, background: '#1e293b', color: G, border: '1px solid ' + G, borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 13 }}>
                  Book Govind Transport / {calc.vehicle} ({calc.tons} Tons)
                </a>
              </div>

              <button onClick={openDocs} style={{ width: '100%', minHeight: 50, padding: 12, marginBottom: 14, background: code !== 'INR' ? G : '#111', color: code !== 'INR' ? '#000' : G, fontWeight: 700, fontSize: 14, border: '2px solid ' + G, borderRadius: 10 }}>
                Export Documents (Proforma Invoice & Packing List)
              </button>

              <div style={{ fontSize: 12, color: '#aaa', marginBottom: 4 }}>Buyer details</div>
              <input style={inp} placeholder="Buyer name" value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
              <input style={inp} placeholder="Phone (with country code if export)" inputMode="tel" value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} />
              <input style={inp} placeholder="City / Country" value={buyer.city} onChange={(e) => setBuyer({ ...buyer, city: e.target.value })} />
              {msg ? <div style={{ fontSize: 13, color: msg.indexOf('saved') >= 0 ? '#9fe0ae' : '#ff8a80', marginBottom: 8 }}>{msg}</div> : null}

              <div style={{ color: G, fontWeight: 700, margin: '8px 0 6px' }}>Orders by Factory ({factories.length})</div>
              {arr(factories).map((f) => (
                <div key={String(f.id) + f.name} style={card}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{f.name || 'Factory'}</div>
                  <div style={{ fontSize: 12, color: '#aaa', margin: '2px 0 4px' }}>{f.list.length} surface(s) | {f.sqft} sq.ft | {f.boxes} boxes{f.pieces ? ' (' + f.pieces + ' pcs)' : ''} | {f.tons} tons | {f.sub > 0 ? formatMoney(f.sub, code) : 'On Request'}</div>
                  {arr(f.list).map(renderEntry)}
                  <button onClick={() => orderFor(f)} style={{ width: '100%', minHeight: 48, padding: 12, marginTop: 10, background: '#25D366', color: '#000', fontWeight: 700, fontSize: 15, border: 'none', borderRadius: 10 }}>
                    Order from {f.name || 'Factory'} on WhatsApp + Save Enquiry
                  </button>
                </div>
              ))}
              {factories.length > 1 ? (
                <button onClick={masterOrder} style={{ width: '100%', minHeight: 50, padding: 12, marginBottom: 10, background: G, color: '#000', fontWeight: 700, fontSize: 15, border: 'none', borderRadius: 10 }}>
                  Send Master Multi-Factory Order
                </button>
              ) : null}
              <button onClick={() => hp.clearPlan()} style={{ width: '100%', padding: 10, background: 'none', color: '#ddd', border: '1px solid #555', borderRadius: 8, fontSize: 13 }}>Clear my house plan</button>
            </div>
          ) : null}
        </div>
      </div>

      {docOpen && docData ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: '#0d0d0d', color: '#fff', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderBottom: '1px solid #2a2a2a' }}>
            <button onClick={() => setDocOpen(false)} style={{ padding: '8px 12px', minHeight: 40, background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, fontSize: 13 }}>Close</button>
            <strong style={{ color: G, flex: 1, fontSize: 14 }}>Export Documents</strong>
            <span style={{ fontSize: 11, color: '#aaa' }}>All values in USD</span>
          </div>

          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 10 }}>
            <div style={{ fontSize: 12, color: '#aaa', marginBottom: 4 }}>Buyer details (printed on the invoice)</div>
            <input style={inp} placeholder="Buyer / company name" value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
            <input style={inp} placeholder="Phone (with country code)" inputMode="tel" value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} />
            <input style={inp} placeholder="Destination city / country" value={buyer.city} onChange={(e) => setBuyer({ ...buyer, city: e.target.value })} />
            {docMsg ? <div style={{ fontSize: 13, color: docMsg.indexOf('saved') >= 0 ? '#9fe0ae' : '#ff8a80', marginBottom: 8 }}>{docMsg}</div> : null}

            <div style={{ background: '#fff', color: '#0f172a', borderRadius: 8, padding: 12, fontSize: 12, lineHeight: 1.5 }}>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 6 }}>1. Commercial Proforma Invoice (PI)</div>
              <div><b>Exporter:</b> {EXPORT_CFG.exporter} - {EXPORT_CFG.address} (Port of Loading: {EXPORT_CFG.portOfLoading})</div>
              <div><b>PI Reference:</b> {docData.ref} | <b>Invoice Date:</b> {docData.date}</div>
              <div><b>HS Code:</b> {EXPORT_CFG.hsCode} | <b>Terms:</b> {EXPORT_CFG.incoterm} | <b>Origin:</b> {arr(docData.origins).join(', ')}</div>
              <div><b>Buyer:</b> {buyer.name || '-'} | <b>Phone:</b> {buyer.phone || '-'} | <b>Destination:</b> {buyer.city || '-'}</div>

              <div style={{ overflowX: 'auto', marginTop: 8 }}>
                <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 560 }}>
                  <thead>
                    <tr>
                      {['Design Code', 'Size (mm)', 'Finish', 'Boxes', 'Pieces', 'Area (sq.ft / sq.m)', 'Rate (USD/box)', 'Total (USD)'].map((h) => (
                        <th key={h} style={{ border: '1px solid #94a3b8', padding: '4px 5px', background: '#e2e8f0', fontSize: 10.5, textAlign: 'left' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {arr(docData.rows).map((r, i) => (
                      <tr key={i}>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}><b>{r.code}</b>{r.factory ? <div style={{ color: '#475569', fontSize: 10 }}>{r.factory}</div> : null}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}>{r.size}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}>{r.finish}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{fmt(r.boxes, 0)}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{r.pieces ? fmt(r.pieces, 0) : '-'}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{fmt(r.sqft, 1)} / {fmt(r.sqm, 2)}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{r.rate > 0 ? fmt(r.rate, 2) : 'On request'}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{r.rate > 0 ? fmt(r.total, 2) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: 8 }}>
                <div><b>Total Boxes:</b> {fmt(docData.boxes, 0)} | <b>Total Pieces:</b> {docData.pieces ? fmt(docData.pieces, 0) : '-'}</div>
                <div><b>Net Weight:</b> {fmt(docData.netTons, 2)} Tons | <b>Gross Weight (+{EXPORT_CFG.packingPct}% pallet / packaging):</b> {fmt(docData.grossTons, 2)} Tons</div>
                <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>Total {EXPORT_CFG.incoterm} Value: USD {fmt(docData.value, 2)}</div>
                {docData.unpriced > 0 ? <div style={{ color: '#b45309' }}>{docData.unpriced} item(s) are price on request and not included in this total.</div> : null}
                <div style={{ color: '#475569', fontSize: 11 }}>Payment terms, validity and final prices are confirmed by the Govind export desk on order.</div>
              </div>

              <div style={{ fontWeight: 800, fontSize: 14, margin: '14px 0 6px', borderTop: '2px solid #0f172a', paddingTop: 10 }}>2. Export Packing List and 20ft Container Load Plan</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 520 }}>
                  <thead>
                    <tr>
                      {['Design Code', 'Size (mm)', 'Boxes', 'Pcs / Box', 'Kg / Box', 'Net Kg', 'Pallets', 'Origin'].map((h) => (
                        <th key={h} style={{ border: '1px solid #94a3b8', padding: '4px 5px', background: '#e2e8f0', fontSize: 10.5, textAlign: 'left' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {arr(docData.rows).map((r, i) => (
                      <tr key={i}>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}><b>{r.code}</b></td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}>{r.size}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{fmt(r.boxes, 0)}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{r.pcs || '-'}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{fmt(r.kgBox, 1)}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11, textAlign: 'right' }}>{fmt(r.netKg, 0)}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}>{r.pallets}</td>
                        <td style={{ border: '1px solid #94a3b8', padding: '4px 5px', fontSize: 11 }}>{r.origin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: 8 }}>
                <div><b>Wooden Pallets ({EXPORT_CFG.boxesPerPallet} boxes each):</b> {fmt(docData.pallets, 0)}</div>
                <div><b>20ft Heavy-Duty Containers:</b> {docData.containers} (max {EXPORT_CFG.containerTons} Tons each)</div>
                <div style={{ marginTop: 6 }}>Weight utilisation: {fmt(docData.weightPct, 0)}% of {EXPORT_CFG.containerTons} Tons</div>
                <div style={{ height: 10, background: '#e2e8f0', borderRadius: 5, overflow: 'hidden' }}><div style={{ width: docData.weightPct + '%', height: '100%', background: '#16a34a' }} /></div>
                <div style={{ marginTop: 6 }}>Volume utilisation (estimate): {fmt(docData.volPct, 0)}%</div>
                <div style={{ height: 10, background: '#e2e8f0', borderRadius: 5, overflow: 'hidden' }}><div style={{ width: docData.volPct + '%', height: '100%', background: '#d4a84b' }} /></div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, padding: '8px 10px calc(10px + env(safe-area-inset-bottom, 0px))', borderTop: '1px solid #2a2a2a', background: '#101010' }}>
            <button onClick={printDocs} style={{ flex: 1, minHeight: 48, padding: 8, fontSize: 13, fontWeight: 700, background: G, color: '#000', border: 'none', borderRadius: 10 }}>Print / Save Export PDF</button>
            <button onClick={shareDocs} style={{ flex: 1, minHeight: 48, padding: 8, fontSize: 13, fontWeight: 700, background: '#25D366', color: '#000', border: 'none', borderRadius: 10 }}>Share Export PI on WhatsApp</button>
          </div>
        </div>
      ) : null}

      {!hp.ready ? <div style={{ position: 'absolute', inset: 0, zIndex: 50, background: '#0d0d0d' }} /> : null}
      {cadId ? <TileCadModal entries={entries} rooms={hp.rooms} initialEntryId={cadId} onClose={() => setCadId('')} /> : null}
    </div>
  );
}
