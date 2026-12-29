'use client';
import React, { useRef, useState } from 'react';
import { useHousePlan } from './housePlanStore';
import { trackActivity } from './track';
import {
  NL, card, darkCard, btnGold, btnDark, inp, lbl, h2, chip, G, arr, num, buyerLine, waHref,
  K, TwoPager, RateBoard, ShopList, VehicleCard, SearchInput, ProductGrid,
} from './slideKit';

const CAT_ITEMS = [
  { key: 'main_door', icon: 'door', en: 'Main Doors', gu: 'મુખ્ય દરવાજા', hi: 'मुख्य दरवाज़े' },
  { key: 'flush_door', icon: 'door', en: 'Flush & WPC Doors', gu: 'ફ્લશ અને WPC દરવાજા', hi: 'फ्लश और WPC दरवाज़े' },
  { key: 'windows', icon: 'window', en: 'UPVC & Aluminium Windows', gu: 'UPVC અને એલ્યુમિનિયમ બારી', hi: 'UPVC और एल्युमिनियम खिड़की' },
  { key: 'timber', icon: 'timber', en: 'Timber & Wood', gu: 'સાગ અને લાકડું', hi: 'सागौन और लकड़ी' },
  { key: 'plywood', icon: 'ply', en: 'Plywood & Laminate', gu: 'પ્લાયવુડ અને લેમિનેટ', hi: 'प्लाइवुड और लैमिनेट' },
  { key: 'glass', icon: 'glass', en: 'Glasses & Mirrors', gu: 'કાચ અને મિરર', hi: 'कांच और मिरर' },
  { key: 'modular', icon: 'sofa', en: 'Modular Furniture', gu: 'મોડ્યુલર ફર્નિચર', hi: 'मॉड्यूलर फर्नीचर' },
  { key: 'hardware', icon: 'lock', en: 'Door Hardware & Locks', gu: 'ડોર હાર્ડવેર અને લોક', hi: 'डोर हार्डवेयर और लॉक' },
];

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
    shopsTitle: 'Govind Furniture Store & Live Shops', shopsSub: 'Tap Govind Furniture Store for live rates or contact verified dealers below',
    openRates: 'View Govind Store Live Rates', hideRates: 'Hide Live Rates',
    title: 'Furniture, Doors & Windows', sub: 'Tap any category card to enquire or calculate room-wise list',
    search: 'Search main doors, UPVC windows, plywood, modular...',
    selected: 'Selected Category', askItem: 'Ask / Order This Category on WhatsApp',
    calcTitle: 'Room-wise Door, Window & Plywood Calculator', calcSub: 'Add each room, then see the total list',
    rooms: { living: 'Living Hall', bedroom: 'Bedroom', kitchen: 'Kitchen', bath: 'Bathroom', other: 'Room' },
    roomName: 'Room name', doors: 'Doors', windows: 'Windows', ply: 'Plywood (sq ft)', add: 'Add room', remove: 'Remove', usePlan: 'Use my house plan',
    planNone: 'No rooms in your house plan yet.', main: 'Main doors for the house', doorType: 'Inside door type', winType: 'Window type',
    door: { flush: 'Flush door', wpc: 'WPC door' }, win: { upvc: 'UPVC window', alu: 'Aluminium window' },
    rMain: 'Main doors', rDoor: 'Inside doors', rWin: 'Windows', rPly: 'Plywood sheets (8 x 4 ft)', pcs: 'pcs', sheets: 'sheets',
    note: 'Plywood includes 10 percent wastage. Weights are used for the vehicle suggestion.',
    delivery: 'Delivery and pickup booking', send: 'Send list on WhatsApp', enter: 'Add at least one item to see the list.',
  },
  gu: {
    shopsTitle: 'ગોવિંદ ફર્નિચર સ્ટોર અને લાઇવ દુકાનો', shopsSub: 'આજના ભાવ જોવા ગોવિંદ ફર્નિચર સ્ટોર પર ટચ કરો અથવા નીચેની દુકાનોનો સંપર્ક કરો',
    openRates: 'ગોવિંદ સ્ટોરના લાઇવ ભાવ જુઓ', hideRates: 'લાઇવ ભાવ બંધ કરો',
    title: 'ફર્નિચર, દરવાજા અને બારીઓ', sub: 'પૂછપરછ કરવા અથવા રૂમ મુજબ યાદી ગણવા કોઈ પણ કાર્ડ પર ટચ કરો',
    search: 'મુખ્ય દરવાજા, UPVC બારી, પ્લાયવુડ, ફર્નિચર શોધો...',
    selected: 'પસંદ કરેલ વિભાગ', askItem: 'વોટ્સએપ પર ઓર્ડર / ભાવ પૂછો',
    calcTitle: 'રૂમ પ્રમાણે દરવાજા, બારી અને પ્લાયવુડ કેલ્ક્યુલેટર', calcSub: 'દરેક રૂમ ઉમેરો, પછી કુલ યાદી જુઓ',
    rooms: { living: 'લિવિંગ હોલ', bedroom: 'બેડરૂમ', kitchen: 'રસોડું', bath: 'બાથરૂમ', other: 'રૂમ' },
    roomName: 'રૂમનું નામ', doors: 'દરવાજા', windows: 'બારીઓ', ply: 'પ્લાયવુડ (ચો.ફૂટ)', add: 'રૂમ ઉમેરો', remove: 'કાઢો', usePlan: 'મારા ઘરનો પ્લાન વાપરો',
    planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.', main: 'ઘર માટે મુખ્ય દરવાજા', doorType: 'અંદરના દરવાજાનો પ્રકાર', winType: 'બારીનો પ્રકાર',
    door: { flush: 'ફ્લશ ડોર', wpc: 'WPC ડોર' }, win: { upvc: 'UPVC બારી', alu: 'એલ્યુમિનિયમ બારી' },
    rMain: 'મુખ્ય દરવાજા', rDoor: 'અંદરના દરવાજા', rWin: 'બારીઓ', rPly: 'પ્લાયવુડ શીટ (8 x 4 ફૂટ)', pcs: 'નંગ', sheets: 'શીટ',
    note: 'પ્લાયવુડમાં 10 ટકા વેસ્ટેજ ગણેલ છે. વજન ગાડીની ભલામણ માટે વપરાય છે.',
    delivery: 'ડિલિવરી અને પિકઅપ બુકિંગ', send: 'યાદી વોટ્સએપ પર મોકલો', enter: 'યાદી જોવા માટે ઓછામાં ઓછી એક વસ્તુ ઉમેરો.',
  },
  hi: {
    shopsTitle: 'गोविंद फर्नीचर स्टोर और लाइव दुकानें', shopsSub: 'आज के भाव देखने के लिए गोविंद फर्नीचर स्टोर पर टच करें या नीचे दुकानों से जुड़ें',
    openRates: 'गोविंद स्टोर के लाइव भाव देखें', hideRates: 'लाइव भाव बंद करें',
    title: 'फर्नीचर, दरवाज़े और खिड़कियाँ', sub: 'पूछताछ करने या कमरे के हिसाब से सूची गिनने के लिए किसी भी कार्ड पर टच करें',
    search: 'मुख्य दरवाज़े, UPVC खिड़की, प्लाइवुड, फर्नीचर खोजें...',
    selected: 'चयनित श्रेणी', askItem: 'व्हाट्सऐप पर ऑर्डर / भाव पूछें',
    calcTitle: 'कमरे के हिसाब से दरवाज़ा, खिड़की और प्लाइवुड कैलकुलेटर', calcSub: 'हर कमरा जोड़ें, फिर कुल सूची देखें',
    rooms: { living: 'लिविंग हॉल', bedroom: 'बेडरूम', kitchen: 'रसोई', bath: 'बाथरूम', other: 'कमरा' },
    roomName: 'कमरे का नाम', doors: 'दरवाज़े', windows: 'खिड़कियाँ', ply: 'प्लाइवुड (वर्ग फुट)', add: 'कमरा जोड़ें', remove: 'हटाएँ', usePlan: 'मेरे घर का प्लान लें',
    planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।', main: 'घर के मुख्य दरवाज़े', doorType: 'अंदर के दरवाज़े का प्रकार', winType: 'खिड़की का प्रकार',
    door: { flush: 'फ्लश डोर', wpc: 'WPC डोर' }, win: { upvc: 'UPVC खिड़की', alu: 'एल्युमिनियम खिड़की' },
    rMain: 'मुख्य दरवाज़े', rDoor: 'अंदर के दरवाज़े', rWin: 'खिड़कियाँ', rPly: 'प्लाइवुड शीट (8 x 4 फुट)', pcs: 'नग', sheets: 'शीट',
    note: 'प्लाइवुड में 10 प्रतिशत वेस्टेज जोड़ा गया है। वज़न वाहन सुझाव के लिए है।',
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
  const [showGovind, setShowGovind] = useState(false);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState('main_door');
  const [rows, setRows] = useState(startRows);
  const [mainDoors, setMainDoors] = useState('1');
  const [doorType, setDoorType] = useState('flush');
  const [winType, setWinType] = useState('upvc');
  const [planMsg, setPlanMsg] = useState('');
  const detailRef = useRef(null);

  const nameOf = (it) => (lang === 'gu' ? it.gu : lang === 'hi' ? it.hi : it.en);
  const gridItems = arr(CAT_ITEMS)
    .filter((it) => {
      if (!q.trim()) return true;
      const s = q.trim().toLowerCase();
      return (it.en + ' ' + it.gu + ' ' + it.hi).toLowerCase().indexOf(s) >= 0;
    })
    .map((it) => ({ key: it.key, icon: it.icon, label: nameOf(it) }));

  function pickItem(it) {
    setPicked(it.key);
    setTimeout(() => {
      if (detailRef.current) detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  const activeCat = arr(CAT_ITEMS).find((it) => it.key === picked) || CAT_ITEMS[0];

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

  const itemHref = waHref(['Govind Furniture Store enquiry', 'Category: ' + activeCat.en, buyerLine()].filter(Boolean).join(NL));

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
          <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.shopsTitle}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.shopsSub}</div>
          <button type="button" onClick={() => setShowGovind((v) => !v)} style={{ ...btnGold, width: '100%', marginTop: 10 }}>
            {showGovind ? t.hideRates : t.openRates}
          </button>
        </div>

        {showGovind ? (
          <>
            <div style={h2}>{k.rates}</div>
            <RateBoard lang={lang} category="furniture" />
          </>
        ) : null}

        <div style={h2}>{k.shops}</div>
        <ShopList lang={lang} focus="FURNITURE" />
      </div>

      <div style={{ padding: 12 }}>
        <div style={darkCard}>
          <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
        </div>

        <SearchInput value={q} onChange={setQ} placeholder={t.search} />
        <ProductGrid items={gridItems} activeKey={picked} onSelect={pickItem} />

        <div ref={detailRef} style={card}>
          <div style={{ fontSize: 12, color: '#64748B', fontWeight: 700 }}>{t.selected}</div>
          <div style={{ fontSize: 15.5, fontWeight: 900, marginTop: 2 }}>{nameOf(activeCat)}</div>
          {itemHref ? (
            <a
              href={itemHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackActivity({ id: 'govind_furniture', business_name: 'Govind Furniture Store' }, { name: activeCat.en, design_code: activeCat.key }, 'furniture_enquiry')}
              style={{ ...btnDark, width: '100%', marginTop: 10 }}
            >
              {t.askItem}
            </a>
          ) : null}
        </div>

        <div style={{ ...darkCard, marginTop: 14 }}>
          <div style={{ fontSize: 15.5, fontWeight: 900, color: G }}>{t.calcTitle}</div>
          <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>{t.calcSub}</div>
        </div>

        <div style={card}>
          <label style={lbl}>{t.main}</label>
          <input type="number" inputMode="numeric" min="0" value={mainDoors} onChange={(e) => setMainDoors(e.target.value)} style={inp} />
          <div style={{ ...lbl, marginTop: 10 }}>{t.doorType}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {arr(['flush', 'wpc']).map((x) => (
              <button key={x} type="button" style={chip(doorType === x)} onClick={() => setDoorType(x)}>
                {t.door[x]}
              </button>
            ))}
          </div>
          <div style={{ ...lbl, marginTop: 10 }}>{t.winType}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {arr(['upvc', 'alu']).map((x) => (
              <button key={x} type="button" style={chip(winType === x)} onClick={() => setWinType(x)}>
                {t.win[x]}
              </button>
            ))}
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
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackActivity({ id: 'govind_furniture', business_name: 'Govind Furniture Store' }, { name: 'Doors and windows list', design_code: 'furniture_calc' }, 'furniture_calc')}
                style={{ ...btnDark, width: '100%', marginTop: 10 }}
              >
                {t.send}
              </a>
            ) : null}
          </div>
        ) : (
          <div style={{ ...card, fontSize: 13 }}>{t.enter}</div>
        )}

        <div style={h2}>{t.delivery}</div>
        <VehicleCard lang={lang} tons={hasAny ? tons : 0} />
      </div>
    </TwoPager>
  );
}
