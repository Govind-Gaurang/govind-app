'use client';
import React, { useRef, useState } from 'react';
import { useHousePlan, areaFor } from './housePlanStore';
import { trackActivity } from './track';
import {
  NL, card, darkCard, btnGold, btnDark, inp, lbl, h2, chip, G, arr, num, buyerLine, waHref,
  K, TwoPager, RateBoard, ShopList, VehicleCard, SearchInput, ProductGrid,
} from './slideKit';

const CAT_ITEMS = [
  { key: 'int', icon: 'paint', en: 'Interior Emulsion', gu: 'ઇન્ટિરિયર ઇમલ્શન', hi: 'इंटीरियर इमल्शन' },
  { key: 'ext', icon: 'shield', en: 'Exterior Weatherproof', gu: 'એક્સટિરિયર વેધરપ્રૂફ', hi: 'एक्सटीरियर वेदरप्रूफ' },
  { key: 'putty', icon: 'brush', en: 'Wall Putty & Plaster', gu: 'વોલ પુટ્ટી અને પ્લાસ્ટર', hi: 'वॉल पुट्टी और प्लास्टर' },
  { key: 'primer', icon: 'paint', en: 'Primer & White Cement', gu: 'પ્રાઇમર અને વ્હાઇટ સિમેન્ટ', hi: 'प्राइमर और व्हाइट सीमेंट' },
  { key: 'enamel', icon: 'brush', en: 'Wood & Metal Enamel', gu: 'વુડ અને મેટલ ઇનેમલ', hi: 'वुड और मेटल इनेमल' },
  { key: 'waterproof', icon: 'shield', en: 'Waterproofing / Damp Proof', gu: 'વોટરપ્રૂફિંગ / ડેમ્પ પ્રૂફ', hi: 'वॉटरप्रूफिंग / डैम्प प्रूफ' },
  { key: 'panel', icon: 'panel', en: 'Wall Panel & False Ceiling', gu: 'વોલ પેનલ અને ફોલ્સ સીલિંગ', hi: 'वॉल पैनल और फॉल सीलिंग' },
  { key: 'shades', icon: 'swatch', en: 'Shade Card (12+ Colours)', gu: 'શેડ કાર્ડ (12+ રંગો)', hi: 'शेड कार्ड (12+ रंग)' },
];

const BRANDS = [
  { id: 'asian', name: 'Asian Paints', paint: true },
  { id: 'berger', name: 'Berger', paint: true },
  { id: 'nerolac', name: 'Nerolac', paint: true },
  { id: 'dulux', name: 'Dulux', paint: true },
  { id: 'opus', name: 'Birla Opus', paint: true },
  { id: 'bwhite', name: 'Birla White', paint: false },
  { id: 'jk', name: 'JK Putty', paint: false },
];

const SHADES = [
  { id: 'white', hex: '#FFFFFF', en: 'White' }, { id: 'ivory', hex: '#F6F0DC', en: 'Ivory' },
  { id: 'cream', hex: '#F2E6C8', en: 'Cream' }, { id: 'beige', hex: '#E3D2B0', en: 'Beige' },
  { id: 'sand', hex: '#D8C3A0', en: 'Sand' }, { id: 'sky', hex: '#CFE5F2', en: 'Sky Blue' },
  { id: 'mint', hex: '#D3EAD9', en: 'Mint' }, { id: 'sage', hex: '#B7C7A8', en: 'Sage Green' },
  { id: 'peach', hex: '#F7D9C4', en: 'Peach' }, { id: 'rose', hex: '#EFC9CC', en: 'Rose' },
  { id: 'grey', hex: '#CFCFD3', en: 'Light Grey' }, { id: 'char', hex: '#5B5F66', en: 'Charcoal' },
];

const EN_TYPES = { int: 'Interior Emulsion', ext: 'Exterior Weatherproof Paint', putty: 'Wall Putty and Plaster', primer: 'Primer & White Cement', enamel: 'Wood & Metal Enamel', waterproof: 'Waterproofing Coating', panel: 'Wall Panel & False Ceiling', shades: 'Shade Card Consultation' };
const PUTTY_SQFT_PER_KG = 14;
const PRIMER_SQFT_PER_L = 120;
const INT_SQFT_PER_L_2COAT = 70;
const EXT_SQFT_PER_L_2COAT = 60;
const KG_PER_L = 1.3;

const L = {
  en: {
    shopsTitle: 'Govind Colour Store & Live Shops', shopsSub: 'Tap Govind Colour Store for live rates or contact verified dealers below',
    openRates: 'View Govind Store Live Rates', hideRates: 'Hide Live Rates',
    title: 'Colour, Putty & Shade Card', sub: 'Tap any category card to select brand, shade & calculate litres',
    search: 'Search Asian Paints, putty, exterior, waterproofing...',
    brand: 'Select Brand', shade: 'Shade card', shadeNote: 'Screen colours are a guide. Confirm exact shade code at the shop.',
    shades: { white: 'White', ivory: 'Ivory', cream: 'Cream', beige: 'Beige', sand: 'Sand', sky: 'Sky Blue', mint: 'Mint', sage: 'Sage Green', peach: 'Peach', rose: 'Rose', grey: 'Light Grey', char: 'Charcoal' },
    send: 'Ask / Order on WhatsApp', selected: 'Your selection',
    calcTitle: 'Colour Quantity Calculator', calcSub: 'Putty, primer, interior and exterior paint',
    intA: 'Interior wall & ceiling area (sq ft)', extA: 'Exterior wall area (sq ft)', coats: 'Paint coats', usePlan: 'Use my house plan', planNone: 'No rooms in your house plan yet.',
    putty: 'Wall putty', primer: 'Primer', intP: 'Interior emulsion', extP: 'Exterior weatherproof paint',
    kg: 'kg', bags: 'bags of 20 kg', l: 'litre', enter: 'Enter area above to calculate litres & bags.',
    note: 'Coverage: putty 14 sq ft/kg (2 coats), primer 120 sq ft/L, interior 70 sq ft/L (2 coats), exterior 60 sq ft/L (2 coats).',
    delivery: 'Delivery and tempo booking', sendQ: 'Send quantities on WhatsApp',
  },
  gu: {
    shopsTitle: 'ગોવિંદ કલર સ્ટોર અને લાઇવ દુકાનો', shopsSub: 'આજના ભાવ જોવા ગોવિંદ કલર સ્ટોર પર ટચ કરો અથવા નીચેની દુકાનોનો સંપર્ક કરો',
    openRates: 'ગોવિંદ સ્ટોરના લાઇવ ભાવ જુઓ', hideRates: 'લાઇવ ભાવ બંધ કરો',
    title: 'કલર, પુટ્ટી અને શેડ કાર્ડ', sub: 'બ્રાન્ડ, શેડ પસંદ કરવા અને લિટર ગણવા કોઈ પણ કાર્ડ પર ટચ કરો',
    search: 'Asian Paints, પુટ્ટી, એક્સટિરિયર, વોટરપ્રૂફિંગ શોધો...',
    brand: 'બ્રાન્ડ પસંદ કરો', shade: 'શેડ કાર્ડ', shadeNote: 'સ્ક્રીન પરના રંગ ફક્ત માર્ગદર્શન માટે છે. દુકાન પર સાચો શેડ કોડ પસંદ કરો.',
    shades: { white: 'સફેદ', ivory: 'આઇવરી', cream: 'ક્રીમ', beige: 'બેજ', sand: 'રેતાળ', sky: 'આસમાની', mint: 'મિન્ટ', sage: 'સેજ લીલો', peach: 'પીચ', rose: 'ગુલાબી', grey: 'આછો રાખોડી', char: 'ચારકોલ' },
    send: 'વોટ્સએપ પર પૂછો / ઓર્ડર કરો', selected: 'તમારી પસંદગી',
    calcTitle: 'કલર જથ્થા કેલ્ક્યુલેટર', calcSub: 'પુટ્ટી, પ્રાઇમર, ઇન્ટિરિયર અને એક્સટિરિયર પેઇન્ટ',
    intA: 'અંદરની દીવાલ અને છતનો એરિયા (ચો.ફૂટ)', extA: 'બહારની દીવાલનો એરિયા (ચો.ફૂટ)', coats: 'પેઇન્ટના કોટ', usePlan: 'મારા ઘરનો પ્લાન વાપરો', planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.',
    putty: 'વોલ પુટ્ટી', primer: 'પ્રાઇમર', intP: 'ઇન્ટિરિયર ઇમલ્શન', extP: 'એક્સટિરિયર વેધરપ્રૂફ પેઇન્ટ',
    kg: 'કિલો', bags: '20 કિલોની બેગ', l: 'લિટર', enter: 'લિટર અને બેગ ગણવા માટે ઉપર એરિયા ભરો.',
    note: 'કવરેજ: પુટ્ટી 14 ચો.ફૂટ/કિલો (2 કોટ), પ્રાઇમર 120 ચો.ફૂટ/લિટર, ઇન્ટિરિયર 70 ચો.ફૂટ/લિટર (2 કોટ), એક્સટિરિયર 60 ચો.ફૂટ/લિટર (2 કોટ).',
    delivery: 'ડિલિવરી અને ટેમ્પો બુકિંગ', sendQ: 'જથ્થો વોટ્સએપ પર મોકલો',
  },
  hi: {
    shopsTitle: 'गोविंद कलर स्टोर और लाइव दुकानें', shopsSub: 'आज के भाव देखने के लिए गोविंद कलर स्टोर पर टच करें या नीचे दुकानों से जुड़ें',
    openRates: 'गोविंद स्टोर के लाइव भाव देखें', hideRates: 'लाइव भाव बंद करें',
    title: 'कलर, पुट्टी और शेड कार्ड', sub: 'ब्रांड, शेड चुनने और लीटर गिनने के लिए किसी भी कार्ड पर टच करें',
    search: 'Asian Paints, पुट्टी, एक्सटीरियर, वॉटरप्रूफिंग खोजें...',
    brand: 'ब्रांड चुनें', shade: 'शेड कार्ड', shadeNote: 'स्क्रीन के रंग सिर्फ़ मार्गदर्शन के लिए हैं। दुकान पर सही शेड कोड चुनें।',
    shades: { white: 'सफ़ेद', ivory: 'आइवरी', cream: 'क्रीम', beige: 'बेज', sand: 'रेतीला', sky: 'आसमानी', mint: 'मिंट', sage: 'सेज हरा', peach: 'पीच', rose: 'गुलाबी', grey: 'हल्का स्लेटी', char: 'चारकोल' },
    send: 'व्हाट्सऐप पर पूछें / ऑर्डर करें', selected: 'आपकी पसंद',
    calcTitle: 'कलर मात्रा कैलकुलेटर', calcSub: 'पुट्टी, प्राइमर, इंटीरियर और एक्सटीरियर पेंट',
    intA: 'अंदर की दीवार और छत का एरिया (वर्ग फुट)', extA: 'बाहर की दीवार का एरिया (वर्ग फुट)', coats: 'पेंट के कोट', usePlan: 'मेरे घर का प्लान लें', planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।',
    putty: 'वॉल पुट्टी', primer: 'प्राइमर', intP: 'इंटीरियर इमल्शन', extP: 'एक्सटीरियर वेदरप्रूफ पेंट',
    kg: 'किलो', bags: '20 किलो के बैग', l: 'लीटर', enter: 'लीटर और बैग देखने के लिए ऊपर एरिया भरें।',
    note: 'कवरेज: पुट्टी 14 वर्ग फुट/किलो (2 कोट), प्राइमर 120 वर्ग फुट/लीटर, इंटीरियर 70 वर्ग फुट/लीटर (2 कोट), एक्सटीरियर 60 वर्ग फुट/लीटर (2 कोट)।',
    delivery: 'डिलीवरी और टेम्पो बुकिंग', sendQ: 'मात्रा व्हाट्सऐप पर भेजें',
  },
};
function packs(litres) {
  let left = Math.ceil(litres);
  const out = [];
  arr([20, 10, 4, 1]).forEach((sz) => {
    const n = Math.floor(left / sz);
    if (n > 0) {
      out.push({ sz, n });
      left -= n * sz;
    }
  });
  return out;
}

export default function ColourSlide({ lang, slide, onSlide, active }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { rooms } = useHousePlan();
  const [showGovind, setShowGovind] = useState(false);
  const [q, setQ] = useState('');
  const [type, setType] = useState('int');
  const [brandId, setBrandId] = useState('asian');
  const [shadeId, setShadeId] = useState('white');
  const [intA, setIntA] = useState('');
  const [extA, setExtA] = useState('');
  const [coats, setCoats] = useState(2);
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

  const brandsFor = (x) => (x === 'putty' ? BRANDS : arr(BRANDS).filter((b) => b.paint));
  const brandList = brandsFor(type);
  const brand = arr(BRANDS).find((b) => b.id === brandId) || BRANDS[0];
  const shade = arr(SHADES).find((s) => s.id === shadeId) || SHADES[0];
  const activeCat = arr(CAT_ITEMS).find((it) => it.key === type) || CAT_ITEMS[0];
  const showShade = type === 'int' || type === 'ext' || type === 'shades' || type === 'enamel';

  function pickType(x) {
    setType(x);
    const list = brandsFor(x);
    if (!arr(list).some((b) => b.id === brandId)) setBrandId(list[0].id);
    setTimeout(() => {
      if (detailRef.current) detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  const I = num(intA);
  const E = num(extA);
  const C = Math.max(1, Math.min(3, Number(coats) || 2));
  const puttyKg = Math.ceil((I + E) / PUTTY_SQFT_PER_KG);
  const puttyBags = Math.ceil(puttyKg / 20);
  const primerL = Math.ceil((I + E) / PRIMER_SQFT_PER_L);
  const intL = Math.ceil((I / INT_SQFT_PER_L_2COAT) * (C / 2));
  const extL = Math.ceil((E / EXT_SQFT_PER_L_2COAT) * (C / 2));
  const kg = puttyKg + (primerL + intL + extL) * KG_PER_L;
  const tons = Math.round((kg / 1000) * 100) / 100;
  const hasArea = I + E > 0;
  const packText = (litres) => arr(packs(litres)).map((p) => p.n + ' x ' + p.sz + ' ' + t.l).join(', ');

  function fillFromPlan() {
    const list = arr(rooms).filter((r) => r && !r.virtual);
    const inner = list.filter((r) => r.roomCategory === 'hall' || r.roomCategory === 'bedroom' || r.roomCategory === 'kitchen');
    const intTotal = inner.reduce((s, r) => s + areaFor('wall', r, 'all') + areaFor('floor', r), 0);
    const extTotal = list.filter((r) => r.roomCategory === 'elevation').reduce((s, r) => s + areaFor('exterior_wall', r), 0);
    if (intTotal + extTotal > 0) {
      setIntA(intTotal > 0 ? String(Math.round(intTotal)) : '');
      setExtA(extTotal > 0 ? String(Math.round(extTotal)) : '');
      setPlanMsg('');
    } else {
      setPlanMsg(t.planNone);
    }
  }

  const enqHref = waHref(['Colour enquiry', 'Product: ' + EN_TYPES[type], 'Brand: ' + brand.name]
    .concat(showShade ? ['Shade family: ' + shade.en] : [])
    .concat([buyerLine()]).filter(Boolean).join(NL));

  const qHref = waHref(['Colour quantity request', 'Brand: ' + brand.name, 'Putty: ' + puttyKg + ' kg', 'Primer: ' + primerL + ' litre']
    .concat(I > 0 ? ['Interior paint: ' + intL + ' litre'] : [])
    .concat(E > 0 ? ['Exterior paint: ' + extL + ' litre'] : [])
    .concat(['Coats: ' + C, buyerLine()]).filter(Boolean).join(NL));

  const row = (label, value, extra) => (
    <div style={{ padding: '8px 0', borderBottom: '1px solid #eef0f3' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
        <span style={{ fontWeight: 700 }}>{label}</span>
        <span>{value}</span>
      </div>
      {extra ? <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{extra}</div> : null}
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
            <RateBoard lang={lang} category="colour" />
          </>
        ) : null}

        <div style={h2}>{k.shops}</div>
        <ShopList lang={lang} focus="COLOUR" />
      </div>

      <div style={{ padding: 12 }}>
        <div style={darkCard}>
          <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
        </div>

        <SearchInput value={q} onChange={setQ} placeholder={t.search} />
        <ProductGrid items={gridItems} activeKey={type} onSelect={(it) => pickType(it.key)} />

        <div ref={detailRef} style={card}>
          <div style={lbl}>{t.brand}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {arr(brandList).map((b) => (
              <button key={b.id} type="button" style={chip(brandId === b.id)} onClick={() => setBrandId(b.id)}>
                {b.name}
              </button>
            ))}
          </div>
        </div>

        {showShade ? (
          <div style={card}>
            <div style={lbl}>{t.shade}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {arr(SHADES).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShadeId(s.id)}
                  aria-label={t.shades[s.id]}
                  style={{ padding: 0, border: shadeId === s.id ? '3px solid #14110c' : '1.5px solid #CBD5E1', borderRadius: 10, background: '#fff', cursor: 'pointer', overflow: 'hidden' }}
                >
                  <div style={{ height: 38, background: s.hex }} />
                  <div style={{ fontSize: 11, fontWeight: 700, padding: '4px 2px', color: '#111' }}>{t.shades[s.id]}</div>
                </button>
              ))}
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{t.shadeNote}</div>
          </div>
        ) : null}

        <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 10 }}>
          {showShade ? <div style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid #CBD5E1', background: shade.hex, flexShrink: 0 }} /> : null}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: '#64748B' }}>{t.selected}</div>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>
              {brand.name} | {nameOf(activeCat)}{showShade ? ' | ' + t.shades[shade.id] : ''}
            </div>
          </div>
          {enqHref ? (
            <a
              href={enqHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackActivity({ id: 'govind_colour', business_name: 'Govind Colour Store' }, { name: brand.name + ' ' + EN_TYPES[type], design_code: brand.id }, 'colour_enquiry')}
              style={btnDark}
            >
              {t.send}
            </a>
          ) : null}
        </div>
        <div style={{ ...darkCard, marginTop: 14 }}>
          <div style={{ fontSize: 15.5, fontWeight: 900, color: G }}>{t.calcTitle}</div>
          <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>{t.calcSub}</div>
        </div>

        <div style={card}>
          <label style={lbl}>{t.intA}</label>
          <input type="number" inputMode="decimal" min="0" value={intA} onChange={(e) => setIntA(e.target.value)} style={inp} />
          <label style={{ ...lbl, marginTop: 10 }}>{t.extA}</label>
          <input type="number" inputMode="decimal" min="0" value={extA} onChange={(e) => setExtA(e.target.value)} style={inp} />
          <label style={{ ...lbl, marginTop: 10 }}>{t.coats}</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {arr([1, 2, 3]).map((n) => (
              <button key={n} type="button" style={chip(C === n)} onClick={() => setCoats(n)}>{n}</button>
            ))}
          </div>
          <div style={{ marginTop: 10 }}>
            <button type="button" onClick={fillFromPlan} style={btnDark}>{t.usePlan}</button>
          </div>
          {planMsg ? <div style={{ fontSize: 12.5, color: '#b91c1c', marginTop: 6 }}>{planMsg}</div> : null}
        </div>

        {hasArea ? (
          <div style={card}>
            {row(t.putty, puttyKg + ' ' + t.kg, puttyBags + ' ' + t.bags)}
            {row(t.primer, primerL + ' ' + t.l, packText(primerL))}
            {I > 0 ? row(t.intP, intL + ' ' + t.l, packText(intL)) : null}
            {E > 0 ? row(t.extP, extL + ' ' + t.l, packText(extL)) : null}
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{t.note}</div>
            {qHref ? (
              <a
                href={qHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackActivity({ id: 'govind_colour', business_name: 'Govind Colour Store' }, { name: 'Colour quantities', design_code: 'colour_calc' }, 'colour_calc', { area: I + E })}
                style={{ ...btnDark, width: '100%', marginTop: 10 }}
              >
                {t.sendQ}
              </a>
            ) : null}
          </div>
        ) : (
          <div style={{ ...card, fontSize: 13 }}>{t.enter}</div>
        )}

        <div style={h2}>{t.delivery}</div>
        <VehicleCard lang={lang} tons={hasArea ? tons : 0} />
      </div>
    </TwoPager>
  );
}

