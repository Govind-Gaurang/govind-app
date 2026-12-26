'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { arr, imgOf, normSize, priceInfo, skuOf, boxesFor } from './itemUtils';
import { kindFor } from './demoPanels';

const KEY = 'morbi_house_plan_v2';
const EVT = 'morbi-house';
export const WASTAGE = 10;
export const TREAD_FT = 1.0;
export const RISER_FT = 0.58;

export const CATEGORIES = [
  { key: 'hall', label: 'Hall / Living' },
  { key: 'bedroom', label: 'Bedroom' },
  { key: 'kitchen', label: 'Kitchen' },
  { key: 'bathroom', label: 'Bathroom' },
  { key: 'staircase', label: 'Staircase' },
  { key: 'faliyu', label: 'Faliyu / Parking / Terrace' },
];

export const SURFACES = {
  floor: 'Floor',
  wall: 'Wall',
  exterior_wall: 'Bathroom Exterior Wall',
  steps: 'Staircase Steps',
};

export const ROOM_TEMPLATES = [
  { roomId: 'hall', roomName: 'Living Hall', roomCategory: 'hall', lengthFt: 20, widthFt: 15, wallHeightFt: 10 },
  { roomId: 'master', roomName: 'Master Bedroom', roomCategory: 'bedroom', lengthFt: 14, widthFt: 12, wallHeightFt: 10 },
  { roomId: 'bed2', roomName: 'Bedroom 2', roomCategory: 'bedroom', lengthFt: 12, widthFt: 11, wallHeightFt: 10 },
  { roomId: 'kids', roomName: 'Kids Room', roomCategory: 'bedroom', lengthFt: 11, widthFt: 10, wallHeightFt: 10 },
  { roomId: 'kitchen', roomName: 'Kitchen', roomCategory: 'kitchen', lengthFt: 12, widthFt: 10, wallHeightFt: 10 },
  { roomId: 'bath1', roomName: 'Bathroom 1', roomCategory: 'bathroom', lengthFt: 8, widthFt: 6, wallHeightFt: 9 },
  { roomId: 'bathext', roomName: 'Bathroom Exterior Wall', roomCategory: 'bathroom', lengthFt: 8, widthFt: 6, wallHeightFt: 9, virtual: true, defaultSurface: 'exterior_wall' },
  { roomId: 'stairs', roomName: 'Staircase', roomCategory: 'staircase', lengthFt: 4, widthFt: 4, wallHeightFt: 10, stepCount: 18, stepWidthFt: 4 },
  { roomId: 'faliyu', roomName: 'Faliyu / Parking', roomCategory: 'faliyu', lengthFt: 20, widthFt: 15, wallHeightFt: 0 },
];

export function allowedSurfaces(room) {
  const c = room && room.roomCategory;
  if (c === 'staircase') return ['steps'];
  if (c === 'faliyu') return ['floor'];
  if (c === 'bathroom') return ['floor', 'wall', 'exterior_wall'];
  return ['floor', 'wall'];
}

export function isWetSlipRisk(item, roomCategory, surface) {
  const f = String((item && item.finish) || '').toLowerCase();
  const glossy = /gloss|polish|mirror|crystal/.test(f);
  if (!glossy) return false;
  if (roomCategory === 'faliyu') return true;
  if (roomCategory === 'bathroom' && surface === 'floor') return true;
  return false;
}

function num(v, d) { const n = Number(v); return isFinite(n) && n > 0 ? n : d; }
function r1(n) { return Math.round(n * 10) / 10; }

export function areaFor(surface, room, wallScope) {
  const L = num(room && room.lengthFt, 10), W = num(room && room.widthFt, 10), H = num(room && room.wallHeightFt, 10);
  const cat = room && room.roomCategory;
  if (surface === 'floor') return r1(L * W);
  if (surface === 'steps') return r1(num(room && room.stepCount, 18) * num(room && room.stepWidthFt, 4) * (TREAD_FT + RISER_FT));
  if (surface === 'exterior_wall') return r1((L + 2 * W) * H);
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
  return { ...e, areaSqft: area, boxes: manual || boxesFor(area, spb, WASTAGE) };
}

export function snapshotItem(item, factory) {
  const pi = priceInfo(item);
  const sku = skuOf(item);
  const f = factory || {};
  let tex = imgOf(item);
  if (!tex && typeof document !== 'undefined') {
    try {
      const k = kindFor(item);
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = k === 'marble-dark' ? '#1c1d21' : k === 'gold' ? '#231f1a' : k === 'marble-green' ? '#1e3a2f' : k === 'wood' ? '#6e472b' : k === 'stone' ? '#6b6760' : '#edeae2';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = k === 'marble-dark' || k === 'gold' ? 'rgba(212,175,55,0.55)' : 'rgba(120,115,105,0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 44);
        ctx.bezierCurveTo(85, i * 44 + 28, 170, i * 44 - 22, 256, i * 44 + 12);
        ctx.stroke();
      }
      tex = c.toDataURL('image/jpeg', 0.85);
    } catch (e) {}
  }
  return {
    id: item && item.id,
    design_code: (item && item.design_code) || '',
    name: (item && item.name) || '',
    size: normSize(item) || (item && item.size) || '',
    size_code: normSize(item) || (item && item.size) || '',
    finish: (item && item.finish) || '',
    body_type: (item && item.body_type) || '',
    texture_url: tex,
    kind: (item && (item.kind || item.body_type)) || 'tile',
    price_inr: pi.inr,
    price_usd: pi.usd,
    sqft_per_box: pi.sqft,
    boxes_20ft: Number(sku.boxes_20ft) || 0,
    kg_per_box: Number(sku.kg_per_box) || 0,
    factory_id: f.id !== undefined ? f.id : (item && item.factory_id),
    factory_name: f.business_name || f.name || '',
    factory_whatsapp: f.whatsapp || '',
  };
}
export function uid(p) { return (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function empty() { return { rooms: [], entries: [], samples: [] }; }

export function readPlan() {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (p && Array.isArray(p.rooms) && Array.isArray(p.entries)) {
      return { rooms: p.rooms, entries: p.entries, samples: Array.isArray(p.samples) ? p.samples : [] };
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

  useEffect(() => {
    const sync = () => setPlan(readPlan());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync); };
  }, []);

  const mutate = useCallback((fn) => {
    const cur = readPlan();
    const next = fn(cur) || cur;
    writePlan(next);
  }, []);

  const addRoom = useCallback((room) => {
    const r = {
      roomId: room.roomId || uid('r'),
      roomName: room.roomName || 'Room',
      roomCategory: room.roomCategory || 'hall',
      lengthFt: num(room.lengthFt, 10), widthFt: num(room.widthFt, 10), wallHeightFt: room.roomCategory === 'faliyu' ? 0 : num(room.wallHeightFt, 10),
      stepCount: num(room.stepCount, 18), stepWidthFt: num(room.stepWidthFt, 4),
      virtual: !!room.virtual,
    };
    mutate((p) => {
      const exists = arr(p.rooms).some((x) => x.roomId === r.roomId);
      const rooms = exists ? arr(p.rooms).map((x) => (x.roomId === r.roomId ? { ...x, ...r } : x)) : arr(p.rooms).concat([r]);
      return recalcRoom({ ...p, rooms }, r.roomId);
    });
    return r;
  }, [mutate]);

  const updateRoom = useCallback((roomId, patch) => {
    mutate((p) => recalcRoom({ ...p, rooms: arr(p.rooms).map((x) => (x.roomId === roomId ? { ...x, ...patch } : x)) }, roomId));
  }, [mutate]);

  const removeRoom = useCallback((roomId) => {
    mutate((p) => ({ ...p, rooms: arr(p.rooms).filter((x) => x.roomId !== roomId), entries: arr(p.entries).filter((e) => e.roomId !== roomId) }));
  }, [mutate]);

  const saveEntry = useCallback((input) => {
    const room = addRoom(input.room);
    const base = {
      entryId: uid('e'), roomId: room.roomId, roomName: room.roomName, roomCategory: room.roomCategory,
      surface: input.surface, lengthFt: room.lengthFt, widthFt: room.widthFt, wallHeightFt: room.wallHeightFt,
      stepCount: room.stepCount, stepWidthFt: room.stepWidthFt, wallScope: input.wallScope || 'all',
      bookmatch: !!input.bookmatch, locked: input.locked !== undefined ? !!input.locked : true,
      item: input.item, boxesManual: 0,
    };
    const entry = calcEntry(base);
    mutate((p) => {
      const rest = arr(p.entries).filter((e) => !(e.roomId === entry.roomId && e.surface === entry.surface));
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

  const addSample = useCallback((item, factory) => {
    const snap = snapshotItem(item, factory);
    const key = String(snap.design_code || snap.name) + '|' + String(snap.size);
    mutate((p) => {
      const rest = arr(p.samples).filter((s) => (String(s.design_code || s.name) + '|' + String(s.size)) !== key);
      return { ...p, samples: [snap].concat(rest).slice(0, 20) };
    });
    return snap;
  }, [mutate]);

  const removeSample = useCallback((idx) => {
    mutate((p) => ({ ...p, samples: arr(p.samples).filter((_, i) => i !== idx) }));
  }, [mutate]);

  const clearPlan = useCallback(() => { writePlan(empty()); }, []);

  const totals = useMemo(() => {
    const entries = arr(plan.entries);
    const roomIds = {};
    entries.forEach((e) => { roomIds[e.roomId] = true; });
    return {
      rooms: Object.keys(roomIds).length,
      entries: entries.length,
      samples: arr(plan.samples).length,
      sqft: r1(entries.reduce((s, e) => s + (Number(e.areaSqft) || 0), 0)),
      boxes: entries.reduce((s, e) => s + (Number(e.boxes) || 0), 0),
    };
  }, [plan]);

  return { plan, rooms: arr(plan.rooms), entries: arr(plan.entries), samples: arr(plan.samples), totals, addRoom, updateRoom, removeRoom, saveEntry, updateEntry, removeEntry, addSample, removeSample, clearPlan };
}
