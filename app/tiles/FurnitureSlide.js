'use client';
import React, { useState } from 'react';
import { useHousePlan } from './housePlanStore';
import { trackActivity } from './track';
import {
  NL, card, darkCard, btnDark, inp, lbl, h2, chip, G, arr, num, buyerLine, waHref,
  K, TwoPager, RateBoard, ShopList, VehicleCard,
} from './slideKit';

const SHEET_SQFT = 32;
const WASTE = 1.1;
const MAIN_KG = 50;
const DOOR_KG = 20;
const WIN_KG = 15;
const SHEET_KG = 30;
const DEFAULTS = { living: new Array(1, 2, 0), bedroom: new Array(1, 1, 30), kitchen: new Array(1, 1, 40), bath: new Array(1, 1, 0) };
const EN_ROOM = { living: 'Living Hall', bedroom: 'Bedroom', kitchen: 'Kitchen', bath: 'Bathroom' };
const EN_DOOR = { flush: 'Flush Door', wpc: 'WPC Door' };
const EN_WIN = { upvc: 'UPVC Window', alu: 'Aluminium Window' };

const L = {
  en: {
    title: 'Govind Furniture and Doors Store', sub: 'Main doors, flush and WPC doors, UPVC and aluminium windows, modular furniture',
    cats: ['Main Doors', 'Flush and WPC Doors', 'UPVC and Aluminium Windows', 'Modular Furniture', 'Plywood and Laminate'],
    calcTitle: 'Room-wise Door, Window and Plywood Calculator', calcSub: 'Add each room, then see the total list',
    rooms: { living: 'Living Hall', bedroom: 'Bedroom', kitchen: 'Kitchen', bath: 'Bathroom', other: 'Room' },
    roomName: 'Room name', doors: 'Doors', windows: 'Windows', ply: 'Plywood (sq ft)', add: 'Add room', remove: 'Remove', usePlan: 'Use my house plan',
    planNone: 'No rooms in your house plan yet.', main: 'Main doors for the house', doorType: 'Inside door type', winType: 'Window type',
    door: { flush: 'Flush door', wpc: 'WPC door' }, win: { upvc: 'UPVC window', alu: 'Aluminium window' },
    rMain: 'Main doors', rDoor: 'Inside doors', rWin: 'Windows', rPly: 'Plywood sheets (8 x 4 ft)', pcs: 'pcs', sheets: 'sheets',
    note: 'Plywood includes 10 percent wastage. Weights are rough and used only for the vehicle suggestion.',
    delivery: 'Delivery and pickup booking', send: 'Send list on WhatsApp', enter: 'Add at least one item to see the list.',
  },
  gu: {
    title: 'ગોવિંદ ફર્નિચર અને ડોર સ્ટોર', sub: 'મુખ્ય દરવાજા, ફ્લશ અને WPC દરવાજા, UPVC અને એલ્યુમિનિયમ બારીઓ, મોડ્યુલર ફર્નિચર',
    cats: ['મુખ્ય દરવાજા', 'ફ્લશ અને WPC દરવાજા', 'UPVC અને એલ્યુમિનિયમ બારીઓ', 'મોડ્યુલર ફર્નિચર', 'પ્લાયવુડ અને લેમિનેટ'],
    calcTitle: 'રૂમ પ્રમાણે દરવાજા, બારી અને પ્લાયવુડ કેલ્ક્યુલેટર', calcSub: 'દરેક રૂમ ઉમેરો, પછી કુલ યાદી જુઓ',
    rooms: { living: 'લિવિંગ હોલ', bedroom: 'બેડરૂમ', kitchen: 'રસોડું', bath: 'બાથરૂમ', other: 'રૂમ' },
    roomName: 'રૂમનું નામ', doors: 'દરવાજા', windows: 'બારીઓ', ply: 'પ્લાયવુડ (ચો.ફૂટ)', add: 'રૂમ ઉમેરો', remove: 'કાઢો', usePlan: 'મારા ઘરનો પ્લાન વાપરો',
    planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.', main: 'ઘર માટે મુખ્ય દરવાજા', doorType: 'અંદરના દરવાજાનો પ્રકાર', winType: 'બારીનો પ્રકાર',
    door: { flush: 'ફ્લશ ડોર', wpc: 'WPC ડોર' }, win: { upvc: 'UPVC બારી', alu: 'એલ્યુમિનિયમ બારી' },
    rMain: 'મુખ્ય દરવાજા', rDoor: 'અંદરના દરવાજા', rWin: 'બારીઓ', rPly: 'પ્લાયવુડ શીટ (8 x 4 ફૂટ)', pcs: 'નંગ', sheets: 'શીટ',
    note: 'પ્લાયવુડમાં 10 ટકા વેસ્ટેજ ગણેલ છે. વજન અંદાજિત છે અને ફક્ત ગાડીની ભલામણ માટે વપરાય છે.',
    delivery: 'ડિલિવરી અને પિકઅપ બુકિંગ', send: 'યાદી વોટ્સએપ પર મોકલો', enter: 'યાદી જોવા માટે ઓછામાં ઓછી એક વસ્તુ ઉમેરો.',
  },
  hi: {
    title: 'गोविंद फर्नीचर और डोर स्टोर', sub: 'मुख्य दरवाज़े, फ्लश और WPC दरवाज़े, UPVC और एल्युमिनियम खिड़कियाँ, मॉड्यूलर फर्नीचर',
    cats: ['मुख्य दरवाज़े', 'फ्लश और WPC दरवाज़े', 'UPVC और एल्युमिनियम खिड़कियाँ', 'मॉड्यूलर फर्नीचर', 'प्लाइवुड और लैमिनेट'],
    calcTitle: 'कमरे के हिसाब से दरवाज़ा, खिड़की और प्लाइवुड कैलकुलेटर', calcSub: 'हर कमरा जोड़ें, फिर कुल सूची देखें',
    rooms: { living: 'लिविंग हॉल', bedroom: 'बेडरूम', kitchen: 'रसोई', bath: 'बाथरूम', other: 'कमरा' },
    roomName: 'कमरे का नाम', doors: 'दरवाज़े', windows: 'खिड़कियाँ', ply: 'प्लाइवुड (वर्ग फुट)', add: 'कमरा जोड़ें', remove: 'हटाएँ', usePlan: 'मेरे घर का प्लान लें',
    planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।', main: 'घर के मुख्य दरवाज़े', doorType: 'अंदर के दरवाज़े का प्रकार', winType: 'खिड़की का प्रकार',
    door: { flush: 'फ्लश डोर', wpc: 'WPC डोर' }, win: { upvc: 'UPVC खिड़की', alu: 'एल्युमिनियम खिड़की' },
    rMain: 'मुख्य दरवाज़े', rDoor: 'अंदर के दरवाज़े', rWin: 'खिड़कियाँ', rPly: 'प्लाइवुड शीट (8 x 4 फुट)', pcs: 'नग', sheets: 'शीट',
    note: 'प्लाइवुड में 10 प्रतिशत वेस्टेज जोड़ा गया है। वज़न अनुमानित है और सिर्फ़ वाहन सुझाव के लिए है।',
    delivery: 'डिलीवरी और पिकअप बुकिंग', send: 'सूची व्हाट्सऐप पर भेजें', enter: 'सूची देखने के लिए कम से कम एक चीज़ जोड़ें।',
  },
};
function newRow(key, name, d) {
  const base = d || DEFAULTS[key] || new Array(1, 1, 0);
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), key, name: name || '', doors: String(base[0]), windows: String(base[1]), ply: String(base[2]) };
}

function startRows() {
  return [newRow('living'), newRow('bedroom'), newRow('kitchen'), newRow('bath')];
}

export default function FurnitureSlide({ lang, slide, onSlide, active }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { rooms } = useHousePlan();
  const [rows, setRows] = useState(startRows);
  const [mainDoors, setMainDoors] = useState('1');
  const [doorType, setDoorType] = useState('flush');
  const [winType, setWinType] = useState('upvc');
  const [planMsg, setPlanMsg] = useState('');

  const upd = (id, field, value) => setRows((rs) => arr(rs).map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  const del = (id) => setRows((rs) => arr(rs).filter((r) => r.id !== id));
  const addRow = () => setRows((rs) => arr(rs).concat([newRow('other', '', new Array(1, 1, 0))]));

  function fillFromPlan() {
    const map = { hall: 'living', bedroom: 'bedroom', kitchen: 'kitchen', bathroom: 'bath' };
    const list = arr(rooms).filter((r) => r && !r.virtual && map[r.roomCategory]);
    if (!list.length) {
      setPlanMsg(t.planNone);
      return;
    }
    setPlanMsg('');
    setRows(list.map((r) => newRow(map[r.roomCategory], r.roomName || '')));
  }

  const M = Math.round(num(mainDoors));
  const doors = arr(rows).reduce((s, r) => s + Math.round(num(r.doors)), 0);
  const wins = arr(rows).reduce((s, r) => s + Math.round(num(r.windows)), 0);
  const plySq = arr(rows).reduce((s, r) => s + num(r.ply), 0);
  const sheets = Math.ceil((plySq * WASTE) / SHEET_SQFT);
  const hasAny = M + doors + wins + sheets > 0;
  const kg = M * MAIN_KG + doors * DOOR_KG + wins * WIN_KG + sheets * SHEET_KG;
  const tons = Math.round((kg / 1000) * 100) / 100;

  const lines = ['Furniture and doors request',
    'Main doors: ' + M,
    EN_DOOR[doorType] + ' (inside): ' + doors,
    EN_WIN[winType] + ': ' + wins,
    'Plywood sheets (8 x 4 ft): ' + sheets]
    .concat(arr(rows).map((r) => (r.name || EN_ROOM[r.key] || 'Room') + ': doors ' + Math.round(num(r.doors)) + ', windows ' + Math.round(num(r.windows)) + ', plywood ' + num(r.ply) + ' sq ft'))
    .concat([buyerLine()]).filter(Boolean);
  const href = waHref(lines.join(NL));

  const small = { ...inp, minHeight: 40, padding: 8 };
  const resRow = (label, value) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eef0f3', fontSize: 14 }}>
      <span style={{ fontWeight: 700 }}>{label}</span>
      <span>{value}</span>
    </div>
  );
  return (
    <TwoPager index={slide} onIndex={onSlide} active={active}>
      <div style={{ padding: 12 }}>
        <div style={darkCard}>
          <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {arr(t.cats).map((c) => <span key={c} style={{ ...chip(false), cursor: 'default' }}>{c}</span>)}
        </div>
        <div style={h2}>{k.rates}</div>
        <RateBoard lang={lang} category="furniture" />
        <div style={h2}>{k.shops}</div>
        <ShopList lang={lang} focus="FURNITURE" />
      </div>

      <div style={{ padding: 12 }}>
        <div style={darkCard}>
          <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.calcTitle}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.calcSub}</div>
        </div>

        <div style={card}>
          <label style={lbl}>{t.main}</label>
          <input type="number" inputMode="numeric" min="0" value={mainDoors} onChange={(e) => setMainDoors(e.target.value)} style={inp} />
          <div style={{ ...lbl, marginTop: 10 }}>{t.doorType}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {arr(['flush', 'wpc']).map((x) => <button key={x} type="button" style={chip(doorType === x)} onClick={() => setDoorType(x)}>{t.door[x]}</button>)}
          </div>
          <div style={{ ...lbl, marginTop: 10 }}>{t.winType}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {arr(['upvc', 'alu']).map((x) => <button key={x} type="button" style={chip(winType === x)} onClick={() => setWinType(x)}>{t.win[x]}</button>)}
          </div>
        </div>

        {arr(rows).map((r) => (
          <div key={r.id} style={card}>
            <label style={lbl}>{t.roomName}</label>
            <input value={r.name} placeholder={t.rooms[r.key] || t.rooms.other} onChange={(e) => upd(r.id, 'name', e.target.value)} style={small} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
              <div><label style={lbl}>{t.doors}</label><input type="number" inputMode="numeric" min="0" value={r.doors} onChange={(e) => upd(r.id, 'doors', e.target.value)} style={small} /></div>
              <div><label style={lbl}>{t.windows}</label><input type="number" inputMode="numeric" min="0" value={r.windows} onChange={(e) => upd(r.id, 'windows', e.target.value)} style={small} /></div>
              <div><label style={lbl}>{t.ply}</label><input type="number" inputMode="decimal" min="0" value={r.ply} onChange={(e) => upd(r.id, 'ply', e.target.value)} style={small} /></div>
            </div>
            <button type="button" onClick={() => del(r.id)} style={{ ...btnDark, marginTop: 8, minHeight: 36, padding: '6px 12px' }}>{t.remove}</button>
          </div>
        ))}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <button type="button" onClick={addRow} style={btnDark}>{t.add}</button>
          <button type="button" onClick={fillFromPlan} style={btnDark}>{t.usePlan}</button>
        </div>
        {planMsg ? <div style={{ fontSize: 12.5, color: '#b91c1c', marginBottom: 8 }}>{planMsg}</div> : null}

        {hasAny ? (
          <div style={card}>
            {resRow(t.rMain, M + ' ' + t.pcs)}
            {resRow(t.rDoor + ' (' + t.door[doorType] + ')', doors + ' ' + t.pcs)}
            {resRow(t.rWin + ' (' + t.win[winType] + ')', wins + ' ' + t.pcs)}
            {resRow(t.rPly, sheets + ' ' + t.sheets)}
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{t.note}</div>
          </div>
        ) : (
          <div style={{ ...card, fontSize: 13 }}>{t.enter}</div>
        )}

        <div style={h2}>{t.delivery}</div>
        <VehicleCard lang={lang} tons={hasAny ? tons : 0} />

        {hasAny && href ? (
          <a href={href} target="_blank" rel="noopener noreferrer"
            onClick={() => trackActivity({ id: 'govind_furniture', business_name: 'Govind Furniture Store' }, { name: 'Doors and windows list', design_code: 'furniture_calc' }, 'furniture_calc')}
            style={{ ...btnDark, width: '100%', boxSizing: 'border-box' }}>{t.send}</a>
        ) : null}
      </div>
    </TwoPager>
  );
}
