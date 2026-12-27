'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { arr, imgOf, normSize, priceInfo, skuOf, boxesFor } from './itemUtils';

const KEY = 'morbi_house_plan_v1';
const EVT = 'morbi-house';
export const WASTAGE = 10;
export const TREAD_FT = 1.0;
export const RISER_FT = 0.58;
export const DEFAULT_KG_PER_BOX = 27;

export const CATEGORIES = [
  { key: 'hall', label: 'Hall / Living' },
  { key: 'bedroom', label: 'Bedroom' },
  { key: 'kitchen', label: 'Kitchen' },
  { key: 'bathroom', label: 'Bathroom' },
  { key: 'staircase', label: 'Staircase' },
  { key: 'faliyu', label: 'Parking' },
  { key: 'elevation', label: 'Front Elevation' },
];

export const SURFACES = {
  floor: 'Floor',
  wall: 'Wall',
  feature_wall: 'Feature / TV Wall',
  backsplash: 'Kitchen Backsplash',
  exterior_wall: 'Bathroom Exterior Wall',
  steps: 'Staircase Steps',
};

export function surfaceLabel(surface, category) {
  if (surface === 'exterior_wall' && category === 'elevation') return 'Elevation Wall';
  if (surface === 'feature_wall' && category === 'hall') return 'TV Wall';
  return SURFACES[surface] || surface;
}

export function pillLabel(surface, category) {
  if (surface === 'exterior_wall') return category === 'elevation' ? 'Elevation Wall' : 'Exterior Wall';
  if (surface === 'feature_wall') return category === 'hall' ? 'TV Wall' : 'Feature Wall';
  const m = { floor: 'Floor', wall: 'Wall', backsplash: 'Backsplash', steps: 'Steps' };
  return m[surface] || surface;
}

export function fixRoomName(n) {
  return String(n === undefined || n === null ? '' : n).replace(/Faliyu\s*\/\s*Parking/ig, 'Parking').replace(/Faliyu/ig, 'Parking');
}

export const ROOM_TEMPLATES = [
  { roomId: 'hall', roomName: 'Living Hall', roomCategory: 'hall', lengthFt: 20, widthFt: 15, wallHeightFt: 10 },
  { roomId: 'master', roomName: 'Master Bedroom', roomCategory: 'bedroom', lengthFt: 14, widthFt: 12, wallHeightFt: 10 },
  { roomId: 'bed2', roomName: 'Bedroom 2', roomCategory: 'bedroom', lengthFt: 12, widthFt: 11, wallHeightFt: 10 },
  { roomId: 'kids', roomName: 'Kids Room', roomCategory: 'bedroom', lengthFt: 11, widthFt: 10, wallHeightFt: 10 },
  { roomId: 'kitchen', roomName: 'Kitchen', roomCategory: 'kitchen', lengthFt: 12, widthFt: 10, wallHeightFt: 10 },
  { roomId: 'bath1', roomName: 'Bathroom 1', roomCategory: 'bathroom', lengthFt: 8, widthFt: 6, wallHeightFt: 9 },
  { roomId: 'bathext', roomName: 'Bathroom Exterior Wall', roomCategory: 'bathroom', lengthFt: 8, widthFt: 6, wallHeightFt: 9, virtual: true, defaultSurface: 'exterior_wall' },
  { roomId: 'stairs', roomName: 'Staircase', roomCategory: 'staircase', lengthFt: 4, widthFt: 4, wallHeightFt: 10, stepCount: 18, stepWidthFt: 4 },
  { roomId: 'faliyu', roomName: 'Parking', roomCategory: 'faliyu', lengthFt: 20, widthFt: 15, wallHeightFt: 0 },
  { roomId: 'elevation', roomName: 'Front Elevation', roomCategory: 'elevation', lengthFt: 30, widthFt: 1, wallHeightFt: 12 },
];

function R(roomId, roomName, roomCategory, L, W, H, extra) {
  return { roomId, roomName, roomCategory, lengthFt: L, widthFt: W, wallHeightFt: H, ...(extra || {}) };
}

export const HOUSE_PRESETS = [
  { key: '1bhk', label: '1 BHK Flat', rooms: [
    R('hall', 'Living Hall', 'hall', 14, 12, 10), R('master', 'Bedroom 1', 'bedroom', 12, 11, 10),
    R('kitchen', 'Kitchen', 'kitchen', 9, 8, 10), R('bath1', 'Bathroom 1', 'bathroom', 7, 5, 9),
  ] },
  { key: '2bhk', label: '2 BHK Flat', rooms: [
    R('hall', 'Living Hall', 'hall', 16, 13, 10), R('master', 'Master Bedroom', 'bedroom', 13, 12, 10),
    R('bed2', 'Bedroom 2', 'bedroom', 12, 11, 10), R('kitchen', 'Kitchen', 'kitchen', 10, 9, 10),
    R('bath1', 'Bathroom 1', 'bathroom', 8, 5, 9), R('bath2', 'Bathroom 2', 'bathroom', 7, 5, 9),
  ] },
  { key: '3bhk', label: '3 BHK Flat', rooms: [
    R('hall', 'Living Hall', 'hall', 18, 14, 10), R('master', 'Master Bedroom', 'bedroom', 14, 12, 10),
    R('bed2', 'Bedroom 2', 'bedroom', 12, 11, 10), R('kids', 'Bedroom 3', 'bedroom', 11, 10, 10),
    R('kitchen', 'Kitchen', 'kitchen', 12, 10, 10), R('bath1', 'Bathroom 1', 'bathroom', 8, 6, 9),
    R('bath2', 'Bathroom 2', 'bathroom', 8, 5, 9), R('bath3', 'Bathroom 3', 'bathroom', 7, 5, 9),
  ] },
  { key: '4bhk', label: '4 BHK Bungalow / Duplex', rooms: [
    R('hall', 'Living Hall', 'hall', 22, 16, 10), R('master', 'Master Bedroom', 'bedroom', 15, 13, 10),
    R('bed2', 'Bedroom 2', 'bedroom', 13, 12, 10), R('kids', 'Bedroom 3', 'bedroom', 12, 11, 10),
    R('bed4', 'Bedroom 4', 'bedroom', 12, 11, 10), R('kitchen', 'Kitchen', 'kitchen', 13, 11, 10),
    R('bath1', 'Bathroom 1', 'bathroom', 8, 6, 9), R('bath2', 'Bathroom 2', 'bathroom', 8, 6, 9),
    R('bath3', 'Bathroom 3', 'bathroom', 7, 5, 9), R('bath4', 'Bathroom 4', 'bathroom', 7, 5, 9),
    R('stairs', 'Staircase', 'staircase', 4, 4, 10, { stepCount: 18, stepWidthFt: 4 }),
    R('faliyu', 'Parking', 'faliyu', 25, 15, 0),
    R('elevation', 'Front Elevation', 'elevation', 30, 1, 12),
  ] },
];
export function allowedSurfaces(room) {
  const c = room && room.roomCategory;
  if (c === 'staircase') return ['steps'];
  if (c === 'faliyu') return ['floor'];
  if (c === 'elevation') return ['exterior_wall'];
  if (c === 'bathroom') return ['floor', 'wall', 'exterior_wall'];
  if (c === 'kitchen') return ['floor', 'wall', 'backsplash'];
  return ['floor', 'wall', 'feature_wall'];
}

export function effSurface(e) {
  if (e && e.surface === 'wall' && e.wallScope === 'feature') return e.roomCategory === 'kitchen' ? 'backsplash' : 'feature_wall';
  return e ? e.surface : '';
}

const SKEY = 'morbi_shortlist_v1';
const SEVT = 'morbi-shortlist';
export const SHORTLIST_MAX = 20;
export const SAFETY_NOTE = 'Expert Safety Note: High-Glossy tiles become slippery when wet. Matt, Rustic, or Anti-Skid finish is recommended for Bathroom Floor & Parking.';

export const FLOORS = [
  { key: 'ground', label: 'Ground Floor' },
  { key: 'first', label: 'First Floor' },
  { key: 'second', label: 'Second Floor' },
  { key: 'terrace', label: 'Terrace' },
];
export function floorLabel(k) { const f = FLOORS.find((x) => x.key === k); return f ? f.label : 'Ground Floor'; }

export function isSlippery(item) {
  if (!item) return false;
  const t = [item.finish, item.body_type, item.name, item.kind, item.grade].join(' ').toLowerCase();
  if (/matt|matte|rustic|anti.?skid|non.?slip/.test(t) && !/gloss|polish|pgvt/.test(t)) return false;
  return /gloss|polish|pgvt|mirror/.test(t);
}

export function needsAntiSlip(category, surface) {
  return (category === 'bathroom' && surface === 'floor') || category === 'faliyu';
}

function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function rngFrom(seed) { let a = seed || 1; return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

const lookCache = {};
export function lookDataUrl(item) {
  if (typeof document === 'undefined' || !item) return '';
  const txt = [item.design_code, item.name, item.finish, item.body_type, item.kind, item.color, item.colour, item.series, Array.isArray(item.tags) ? item.tags.join(' ') : ''].join(' ').toLowerCase();
  if (lookCache[txt]) return lookCache[txt];
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  const rnd = rngFrom(hashStr(txt));
  let kind = 'marble';
  let c1 = '#ece9e3', c2 = '#d9d5cc', vein = '110,110,118';
  const custom = [item.hex, item.base_color, item.color_hex, item.color].filter((v) => typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v))[0];
  if (/p-502|parking|diamond|blue|moroccan/.test(txt)) { kind = 'parking'; c1 = '#f4f7fb'; c2 = '#dbeafe'; vein = '37,99,235'; }
  else if (/black|nero|dark|marquina|onyx|d-103|charcoal|graphite|anthracite/.test(txt)) { kind = 'dark'; c1 = '#15151a'; c2 = '#2a2a31'; vein = '235,215,160'; }
  else if (/gold|carving|golden|champagne|d-102|brass|bronze/.test(txt)) { kind = 'gold'; c1 = '#b98f35'; c2 = '#e3c477'; vein = '110,75,15'; }
  else if (/wood|oak|teak|walnut|timber|plank|wenge/.test(txt)) { kind = 'wood'; c1 = '#7d4f25'; c2 = '#a56f3a'; vein = '60,35,12'; }
  else if (/beige|cream|ivory|sand|travertine|botticino/.test(txt)) { c1 = '#e6d9bf'; c2 = '#d3c3a1'; vein = '150,120,80'; }
  else if (/grey|gray|cement|slate|stone|rustic|concrete/.test(txt)) { c1 = '#9a9a9c'; c2 = '#7e7e82'; vein = '60,60,66'; }
  if (custom && kind === 'marble') { c1 = custom; c2 = custom; }
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.lineCap = 'round';
  const veins = (n, alphaMax, wMax) => {
    for (let i = 0; i < n; i++) {
      x.strokeStyle = 'rgba(' + vein + ',' + (0.1 + rnd() * alphaMax) + ')';
      x.lineWidth = 0.5 + rnd() * wMax;
      let px = rnd() * S, py = 0;
      x.beginPath(); x.moveTo(px, py);
      while (py < S) {
        px += (rnd() - 0.5) * 60; py += 18 + rnd() * 26;
        x.quadraticCurveTo(px + (rnd() - 0.5) * 30, py - 10, px, py);
      }
      x.stroke();
    }
  };
  if (kind === 'parking') {
    x.strokeStyle = 'rgba(' + vein + ',0.65)';
    x.lineWidth = 3;
    const step = S / 4;
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) {
        const cx = k * step + step / 2, cy = r * step + step / 2, d = step * 0.36;
        x.beginPath();
        x.moveTo(cx, cy - d); x.lineTo(cx + d, cy); x.lineTo(cx, cy + d); x.lineTo(cx - d, cy);
        x.closePath(); x.stroke();
      }
    }
  } else if (kind === 'wood') {
    const plank = S / 4;
    for (let p = 0; p < 4; p++) {
      x.fillStyle = 'rgba(' + (p % 2 ? '255,220,170' : '0,0,0') + ',0.07)';
      x.fillRect(0, p * plank, S, plank);
      for (let k = 0; k < 26; k++) {
        const yy = p * plank + rnd() * plank;
        x.strokeStyle = 'rgba(' + vein + ',' + (0.12 + rnd() * 0.25) + ')';
        x.lineWidth = 0.5 + rnd();
        x.beginPath(); x.moveTo(0, yy);
        for (let xx = 0; xx <= S; xx += 32) x.lineTo(xx, yy + Math.sin(xx * 0.05 + k) * 2.5);
        x.stroke();
      }
      x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, p * plank, S, 1.5);
    }
  } else if (kind === 'gold') {
    x.strokeStyle = 'rgba(' + vein + ',0.45)'; x.lineWidth = 1.2;
    for (let i = -S; i < S * 2; i += 32) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke();
      x.beginPath(); x.moveTo(i, S); x.lineTo(i + S, 0); x.stroke();
    }
    x.strokeStyle = 'rgba(255,240,190,0.5)'; x.lineWidth = 0.8;
    for (let i = -S + 16; i < S * 2; i += 32) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke();
    }
    veins(6, 0.2, 1.2);
  } else if (kind === 'dark') {
    veins(10, 0.5, 1.6);
    x.fillStyle = 'rgba(255,255,255,0.03)'; x.fillRect(0, 0, S, S / 2);
  } else {
    veins(8, 0.35, 1.4);
  }
  const url = c.toDataURL('image/jpeg', 0.8);
  lookCache[txt] = url;
  return url;
}
function num(v, d) { const n = Number(v); return isFinite(n) && n > 0 ? n : d; }
function r1(n) { return Math.round(n * 10) / 10; }

export function areaFor(surface, room, wallScope) {
  const L = num(room && room.lengthFt, 10), W = num(room && room.widthFt, 10), H = num(room && room.wallHeightFt, 10);
  const cat = room && room.roomCategory;
  if (surface === 'floor') return r1(L * W);
  if (surface === 'steps') return r1(num(room && room.stepCount, 18) * num(room && room.stepWidthFt, 4) * (TREAD_FT + RISER_FT));
  if (surface === 'exterior_wall') return cat === 'elevation' ? r1(L * H) : r1((L + 2 * W) * H);
  if (surface === 'feature_wall') return r1(L * H);
  if (surface === 'backsplash') return r1(L * 3);
  if (surface === 'wall') {
    if (wallScope === 'feature') return r1(cat === 'kitchen' ? L * 3 : L * H);
    return r1(2 * (L + W) * H);
  }
  return 0;
}

export function calcEntry(e) {
  const room = { roomCategory: e.roomCategory, lengthFt: e.lengthFt, widthFt: e.widthFt, wallHeightFt: e.wallHeightFt, stepCount: e.stepCount, stepWidthFt: e.stepWidthFt };
  const area = areaFor(e.surface, room, e.wallScope);
  const spb = num(e.item && e.item.sqft_per_box, 16);
  const manual = Number(e.boxesManual) > 0 ? Math.round(Number(e.boxesManual)) : 0;
  const boxes = manual || boxesFor(area, spb, WASTAGE);
  const pcs = Number(e.item && e.item.pcs_per_box) || 0;
  return { ...e, areaSqft: area, boxes, pieces: pcs > 0 ? boxes * pcs : 0 };
}

export function entryKg(e) {
  const kg = Number(e && e.item && e.item.kg_per_box) || DEFAULT_KG_PER_BOX;
  return (Number(e && e.boxes) || 0) * kg;
}

export function vehiclePlan(tons, isExport) {
  const t = Number(tons) || 0;
  if (t <= 0) return { label: 'No load yet', capacity: 0, count: 0, fillPct: 0 };
  if (isExport) {
    const n = Math.max(1, Math.ceil(t / 26));
    return { label: (n > 1 ? n + ' x ' : '') + '20ft Export Container', capacity: 26, count: n, fillPct: Math.min(100, (t / (26 * n)) * 100) };
  }
  if (t <= 10) return { label: '10-Ton Eicher Truck', capacity: 10, count: 1, fillPct: (t / 10) * 100 };
  if (t <= 16) return { label: '16-Ton 6-Wheeler Truck', capacity: 16, count: 1, fillPct: (t / 16) * 100 };
  if (t <= 28) return { label: '28-Ton Trailer', capacity: 28, count: 1, fillPct: (t / 28) * 100 };
  const n = Math.ceil(t / 28);
  return { label: n + ' x 28-Ton Trailer', capacity: 28, count: n, fillPct: Math.min(100, (t / (28 * n)) * 100) };
}

const renderCache = {};
export async function renderTileDataUrl(item) {
  if (!item) return '';
  const real = imgOf(item);
  if (real) return real;
  const key = [item.design_code, item.name, item.finish, item.kind].join('|');
  if (renderCache[key]) return renderCache[key];
  let url = '';
  try {
    const tx = await import('./textures');
    const dp = await import('./demoPanels');
    let kind;
    try { kind = dp.kindFor ? dp.kindFor(item) : undefined; } catch (e) { kind = undefined; }
    const r = await tx.proceduralTexture(kind);
    const src = r && r.image ? r.image : r;
    if (typeof r === 'string') {
      url = r;
    } else if (src && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 384; c.height = 384;
      const x = c.getContext('2d');
      if (src.data && src.width && src.height && typeof src.data.length === 'number') {
        const tmp = document.createElement('canvas');
        tmp.width = src.width; tmp.height = src.height;
        tmp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(src.data), src.width, src.height), 0, 0);
        x.drawImage(tmp, 0, 0, 384, 384);
      } else {
        x.drawImage(src, 0, 0, 384, 384);
      }
      url = c.toDataURL('image/jpeg', 0.8);
    }
  } catch (e) { url = ''; }
  if (!url) url = lookDataUrl(item);
  renderCache[key] = url;
  return url;
}

export async function snapshotItemAsync(item, factory) {
  const snap = snapshotItem(item, factory);
  if (snap.texReady || imgOf(item)) return { ...snap, texReady: true };
  let url = snap.texture_url;
  try { url = (await renderTileDataUrl(item)) || url; } catch (e) {}
  return { ...snap, texture_url: url, texReady: true };
}

export function snapshotItem(item, factory) {
  if (item && item.isSnapshot) return item;
  const pi = priceInfo(item);
  const sku = skuOf(item);
  const f = factory || {};
  return {
    id: item && item.id,
    design_code: (item && item.design_code) || '',
    name: (item && item.name) || '',
    size: normSize(item),
    size_code: normSize(item),
    finish: (item && item.finish) || '',
    body_type: (item && item.body_type) || '',
    texture_url: imgOf(item) || lookDataUrl(item),
    isSnapshot: true,
    kind: (item && (item.kind || item.body_type)) || 'tile',
    price_inr: pi.inr,
    price_usd: pi.usd,
    sqft_per_box: Number(sku.sqft_per_box) || pi.sqft,
    pcs_per_box: Number(sku.pcs_per_box) || 0,
    boxes_20ft: Number(sku.boxes_20ft) || 0,
    kg_per_box: Number(sku.kg_per_box) || 0,
    factory_id: f.id !== undefined ? f.id : (item && item.factory_id),
    factory_name: f.business_name || f.name || '',
    factory_whatsapp: f.whatsapp || '',
  };
}
export function shortlistKey(it) { return String(it && it.id) + '|' + String((it && it.design_code) || ''); }

export function nextSlot(rooms, entries, cur) {
  const slots = [];
  arr(rooms).forEach((r) => {
    arr(allowedSurfaces(r)).forEach((s) => { slots.push({ roomId: r.roomId, roomName: r.roomName, surface: s }); });
  });
  if (!slots.length) return null;
  const done = (s) => arr(entries).some((e) => e.roomId === s.roomId && effSurface(e) === s.surface && e.status === 'confirmed');
  const start = cur ? slots.findIndex((s) => s.roomId === cur.roomId && s.surface === cur.surface) : -1;
  for (let i = 1; i <= slots.length; i++) {
    const s = slots[(start + i + slots.length) % slots.length];
    if (!done(s)) return s;
  }
  return null;
}

export function readShortlist() {
  try {
    const p = JSON.parse(window.localStorage.getItem(SKEY) || '[]');
    return Array.isArray(p) ? p : [];
  } catch (e) { return []; }
}

function writeShortlist(l) {
  try {
    window.localStorage.setItem(SKEY, JSON.stringify(l));
    window.dispatchEvent(new Event(SEVT));
  } catch (e) {}
}

export function uid(p) { return (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function empty() { return { rooms: [], entries: [], mapReady: false, mapLabel: '' }; }

export function readPlan() {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (p && Array.isArray(p.rooms) && Array.isArray(p.entries)) {
      return {
        ...p,
        rooms: p.rooms.map((r) => ({ ...r, roomName: fixRoomName(r.roomName) })),
        entries: p.entries.map((e) => ({ ...e, roomName: fixRoomName(e.roomName) })),
        mapReady: p.mapReady === true,
        mapLabel: typeof p.mapLabel === 'string' ? p.mapLabel : '',
      };
    }
  } catch (e) {}
  return empty();
}

function writePlan(p) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
    window.dispatchEvent(new Event(EVT));
  } catch (e) {}
}

export function normRoom(room) {
  const cat = room.roomCategory || 'hall';
  return {
    roomId: room.roomId || uid('r'),
    roomName: fixRoomName(room.roomName) || 'Room',
    roomCategory: cat,
    lengthFt: num(room.lengthFt, cat === 'elevation' ? 30 : 10),
    widthFt: num(room.widthFt, cat === 'elevation' ? 1 : 10),
    wallHeightFt: cat === 'faliyu' ? 0 : num(room.wallHeightFt, cat === 'elevation' ? 12 : 10),
    stepCount: num(room.stepCount, 18),
    stepWidthFt: num(room.stepWidthFt, 4),
    virtual: !!room.virtual,
  };
}

export function newRoomFor(kind, existingRooms, customName) {
  const base = { kitchen: 'Kitchen', bathroom: 'Bathroom', bedroom: 'Bedroom', parking: 'Parking', elevation: 'Front Elevation' }[kind];
  const catMap = { custom: 'hall', parking: 'faliyu' };
  const cat = catMap[kind] || kind;
  const dimMap = {
    kitchen: new Array(12, 10, 10),
    bathroom: new Array(8, 6, 9),
    bedroom: new Array(12, 11, 10),
    parking: new Array(20, 15, 0),
    elevation: new Array(30, 1, 12),
    custom: new Array(12, 10, 10),
  };
  const dims = dimMap[kind] || new Array(12, 10, 10);
  const count = arr(existingRooms).filter((r) => r.roomCategory === cat && !r.virtual).length + 1;
  let name = base + ' ' + count;
  if (kind === 'custom') name = customName || 'Custom Room';
  else if ((kind === 'parking' || kind === 'elevation') && count === 1) name = base;
  return normRoom({
    roomId: uid('r'),
    roomName: name,
    roomCategory: cat,
    lengthFt: dims[0], widthFt: dims[1], wallHeightFt: dims[2],
  });
}

function recalcRoom(plan, roomId) {
  const room = arr(plan.rooms).find((r) => r.roomId === roomId);
  if (!room) return plan;
  return {
    ...plan,
    entries: arr(plan.entries).map((e) => (e.roomId === roomId ? calcEntry({ ...e, roomName: room.roomName, roomCategory: room.roomCategory, lengthFt: room.lengthFt, widthFt: room.widthFt, wallHeightFt: room.wallHeightFt, stepCount: room.stepCount, stepWidthFt: room.stepWidthFt }) : e)),
  };
}
export function useHousePlan() {
  const [plan, setPlan] = useState(empty());
  const [shortlist, setShortlist] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => { setPlan(readPlan()); setReady(true); };
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    const syncS = () => setShortlist(readShortlist());
    syncS();
    window.addEventListener(SEVT, syncS);
    window.addEventListener('storage', syncS);
    return () => {
      window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync);
      window.removeEventListener(SEVT, syncS); window.removeEventListener('storage', syncS);
    };
  }, []);

  const mutate = useCallback((fn) => {
    const cur = readPlan();
    const next = fn(cur) || cur;
    writePlan(next);
  }, []);

  const addRoom = useCallback((room) => {
    const r = normRoom(room);
    mutate((p) => {
      const exists = arr(p.rooms).some((x) => x.roomId === r.roomId);
      const rooms = exists ? arr(p.rooms).map((x) => (x.roomId === r.roomId ? { ...x, ...r } : x)) : arr(p.rooms).concat([r]);
      return recalcRoom({ ...p, rooms }, r.roomId);
    });
    return r;
  }, [mutate]);

  const setHouseMap = useCallback((rooms, label) => {
    const norm = arr(rooms).map(normRoom);
    mutate((p) => {
      const ids = {};
      norm.forEach((r) => { ids[r.roomId] = true; });
      let np = { ...p, rooms: norm, entries: arr(p.entries).filter((e) => ids[e.roomId]), mapReady: true, mapLabel: String(label || 'Custom House Map') };
      norm.forEach((r) => { np = recalcRoom(np, r.roomId); });
      return np;
    });
  }, [mutate]);

  const updateRoom = useCallback((roomId, patch) => {
    mutate((p) => recalcRoom({ ...p, rooms: arr(p.rooms).map((x) => (x.roomId === roomId ? { ...x, ...patch } : x)) }, roomId));
  }, [mutate]);

  const removeRoom = useCallback((roomId) => {
    mutate((p) => ({ ...p, rooms: arr(p.rooms).filter((x) => x.roomId !== roomId), entries: arr(p.entries).filter((e) => e.roomId !== roomId) }));
  }, [mutate]);

  const saveEntry = useCallback((input) => {
    const room = addRoom(input.room);
    let surface = input.surface;
    let scope = input.wallScope || 'all';
    if (surface === 'wall' && scope === 'feature') {
      surface = room.roomCategory === 'kitchen' ? 'backsplash' : 'feature_wall';
      scope = 'all';
    }
    const base = {
      entryId: uid('e'), roomId: room.roomId, roomName: room.roomName, roomCategory: room.roomCategory,
      surface, lengthFt: room.lengthFt, widthFt: room.widthFt, wallHeightFt: room.wallHeightFt,
      stepCount: room.stepCount, stepWidthFt: room.stepWidthFt, wallScope: scope,
      bookmatch: !!input.bookmatch, item: input.item, boxesManual: 0,
      status: input.status === 'confirmed' ? 'confirmed' : 'pending',
    };
    const entry = calcEntry(base);
    mutate((p) => {
      const rest = arr(p.entries).filter((e) => !(e.roomId === entry.roomId && effSurface(e) === entry.surface));
      return { ...p, entries: rest.concat([entry]) };
    });
    return entry;
  }, [addRoom, mutate]);

  const updateEntry = useCallback((entryId, patch) => {
    mutate((p) => ({ ...p, entries: arr(p.entries).map((e) => (e.entryId === entryId ? calcEntry({ ...e, ...patch }) : e)) }));
  }, [mutate]);

  const removeEntry = useCallback((entryId) => {
    mutate((p) => ({ ...p, entries: arr(p.entries).filter((e) => e.entryId !== entryId) }));
  }, [mutate]);

  const clearPlan = useCallback(() => { writePlan(empty()); }, []);

  const applyToSimilarRooms = useCallback((roomId) => {
    const p = readPlan();
    const src = arr(p.rooms).find((r) => r.roomId === roomId);
    if (!src || (src.roomCategory !== 'bedroom' && src.roomCategory !== 'bathroom')) return { rooms: 0, tiles: 0 };
    const picks = arr(p.entries).filter((e) => e.roomId === roomId && (effSurface(e) === 'floor' || effSurface(e) === 'wall'));
    const targets = arr(p.rooms).filter((r) => r.roomId !== roomId && !r.virtual && r.roomCategory === src.roomCategory);
    if (!picks.length || !targets.length) return { rooms: 0, tiles: 0 };
    let entries = arr(p.entries);
    let tiles = 0;
    targets.forEach((t) => {
      picks.forEach((e) => {
        const s = effSurface(e);
        entries = entries.filter((x) => !(x.roomId === t.roomId && effSurface(x) === s));
        entries = entries.concat([calcEntry({
          ...e, entryId: uid('e'), roomId: t.roomId, roomName: t.roomName, roomCategory: t.roomCategory,
          lengthFt: t.lengthFt, widthFt: t.widthFt, wallHeightFt: t.wallHeightFt, stepCount: t.stepCount, stepWidthFt: t.stepWidthFt,
          boxesManual: 0,
        })]);
        tiles += 1;
      });
    });
    writePlan({ ...p, entries });
    return { rooms: targets.length, tiles };
  }, []);

  const lockEntry = useCallback((entryId, locked) => {
    mutate((p) => ({ ...p, entries: arr(p.entries).map((e) => (e.entryId === entryId ? { ...e, status: locked === false ? 'pending' : 'confirmed' } : e)) }));
  }, [mutate]);

  const swapEntryItem = useCallback((entryId, snap) => {
    mutate((p) => ({ ...p, entries: arr(p.entries).map((e) => (e.entryId === entryId ? calcEntry({ ...e, item: snap, boxesManual: 0, status: 'pending' }) : e)) }));
  }, [mutate]);

  const addToShortlist = useCallback((item, factory) => {
    const snap = snapshotItem(item, factory);
    const cur = readShortlist();
    const k = shortlistKey(snap);
    if (cur.some((s) => shortlistKey(s) === k)) return 'exists';
    if (cur.length >= SHORTLIST_MAX) return 'full';
    writeShortlist(cur.concat([snap]));
    if (!imgOf(item)) {
      snapshotItemAsync(item, factory).then((sn) => {
        const list = readShortlist();
        writeShortlist(list.map((x) => (shortlistKey(x) === shortlistKey(sn) ? { ...x, texture_url: sn.texture_url } : x)));
      }).catch(() => {});
    }
    return 'added';
  }, []);

  const removeFromShortlist = useCallback((item) => {
    const k = shortlistKey(item);
    writeShortlist(readShortlist().filter((s) => shortlistKey(s) !== k));
  }, []);

  const clearShortlist = useCallback(() => { writeShortlist([]); }, []);

  const totals = useMemo(() => {
    const entries = arr(plan.entries);
    const roomIds = {};
    entries.forEach((e) => { roomIds[e.roomId] = true; });
    return {
      rooms: Object.keys(roomIds).length,
      mapRooms: arr(plan.rooms).filter((r) => !r.virtual).length,
      entries: entries.length,
      confirmed: entries.filter((e) => e.status === 'confirmed').length,
      sqft: r1(entries.reduce((s, e) => s + (Number(e.areaSqft) || 0), 0)),
      boxes: entries.reduce((s, e) => s + (Number(e.boxes) || 0), 0),
      pieces: entries.reduce((s, e) => s + (Number(e.pieces) || 0), 0),
      tons: Math.round((entries.reduce((s, e) => s + entryKg(e), 0) / 1000) * 100) / 100,
    };
  }, [plan]);

  return {
    plan, ready, mapReady: plan.mapReady === true, shortlist, rooms: arr(plan.rooms), entries: arr(plan.entries), totals,
    mapLabel: plan.mapLabel || '', applyToSimilarRooms, setHouseMap, lockEntry, swapEntryItem, addToShortlist, removeFromShortlist, clearShortlist,
    addRoom, updateRoom, removeRoom, saveEntry, updateEntry, removeEntry, clearPlan,
  };
}
