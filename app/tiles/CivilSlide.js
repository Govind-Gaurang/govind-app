'use client';
import React, { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useHousePlan, areaFor } from './housePlanStore';
import { trackActivity } from './track';
import {
  NL, card, darkCard, btnGold, btnDark, inp, lbl, h2, G, arr, num, buyerLine, waHref,
  Icon, K, TwoPager, SlideGuard, RateBoard, ShopList, VehicleCard, SearchInput, ProductGrid,
} from './slideKit';

const WholeHouse3DModal = dynamic(() => import('./WholeHouse3DModal'), { ssr: false });

const ITEMS = [
  { key: 'cement', icon: 'cement', en: 'Cement', gu: 'સિમેન્ટ', hi: 'सीमेंट', uEn: 'bags', uGu: 'બેગ', uHi: 'बैग', rule: 0.4, kg: 50 },
  { key: 'coarse_sand', icon: 'sand', en: 'Coarse Sand', gu: 'જાડી રેતી', hi: 'मोटी रेत', uEn: 'cu ft', uGu: 'ઘન ફૂટ', uHi: 'घन फुट', rule: 1.2, kg: 45 },
  { key: 'fine_sand', icon: 'sand', en: 'Fine Sand (Plaster)', gu: 'ઝીણી રેતી (પ્લાસ્ટર)', hi: 'बारीक रेत (प्लास्टर)', uEn: 'cu ft', uGu: 'ઘન ફૂટ', uHi: 'घन फुट', rule: 0.6, kg: 45 },
  { key: 'aggregate', icon: 'grit', en: 'Stone Grit / Kapchi', gu: 'કપચી (20mm)', hi: 'गिट्टी (20mm)', uEn: 'cu ft', uGu: 'ઘન ફૂટ', uHi: 'घन फुट', rule: 1.35, kg: 45 },
  { key: 'bricks', icon: 'bricks', en: 'Bricks / AAC Blocks', gu: 'ઈંટ / AAC બ્લોક', hi: 'ईंट / AAC ब्लॉक', uEn: 'nos', uGu: 'નંગ', uHi: 'नग', rule: 8, kg: 3 },
  { key: 'steel', icon: 'steel', en: 'Steel Bars (TMT)', gu: 'TMT સળિયા', hi: 'TMT सरिया', uEn: 'kg', uGu: 'કિલો', uHi: 'किलो', rule: 4, kg: 1 },
  { key: 'metal', icon: 'metal', en: 'Structural Metal', gu: 'સ્ટ્રક્ચરલ લોખંડ', hi: 'स्ट्रक्चरल लोहा', uEn: 'kg', uGu: 'કિલો', uHi: 'किलो', rule: 0.5, kg: 1 },
  { key: 'stone_marble', icon: 'stone', en: 'Stone & Marble', gu: 'પથ્થર અને માર્બલ', hi: 'पत्थर और मार्बल', uEn: 'sq ft', uGu: 'ચો.ફૂટ', uHi: 'वर्ग फुट', rule: 0.25, kg: 6 },
  { key: 'cover_block', icon: 'block', en: 'Concrete Cover Block', gu: 'કોંક્રિટ કવર બ્લોક', hi: 'कंक्रीट कवर ब्लॉक', uEn: 'pcs', uGu: 'નંગ', uHi: 'नग', rule: 0.5, kg: 0.2 },
  { key: 'pvc_pipes', icon: 'pipe', en: 'PVC Pipes & Plumbing', gu: 'PVC પાઇપ અને પ્લમ્બિંગ', hi: 'PVC पाइप और प्लंबिंग', uEn: 'ft', uGu: 'ફૂટ', uHi: 'फुट', rule: 0.4, kg: 0.5 },
  { key: 'electrical', icon: 'electric', en: 'Electrical Items', gu: 'ઇલેક્ટ્રિકલ સામાન', hi: 'इलेक्ट्रिकल सामान', uEn: 'points', uGu: 'પોઇન્ટ', uHi: 'पॉइंट', rule: 0.08, kg: 0.5 },
  { key: 'epoxy_grouting', icon: 'epoxy', en: 'Epoxy & Grouting', gu: 'ઇપોક્સી અને ગ્રાઉટિંગ', hi: 'इपॉक्सी और ग्राउटिंग', uEn: 'kg', uGu: 'કિલો', uHi: 'किलो', rule: 0.05, kg: 1 },
  { key: 'machinery', icon: 'machine', en: 'Machinery Rental', gu: 'મશીનરી ભાડે', hi: 'मशीनरी किराया', uEn: 'days', uGu: 'દિવસ', uHi: 'दिन', rule: 0.01, kg: 0 },
  { key: 'misc_civil', icon: 'misc', en: 'Miscellaneous', gu: 'અન્ય સિવિલ સામાન', hi: 'अन्य सिविल सामान', uEn: 'lot', uGu: 'લોટ', uHi: 'लॉट', rule: 0.01, kg: 10 },
];

const L = {
  en: {
    shopsTitle: 'Govind Civil Store & Live Shops', shopsSub: 'Tap Govind Civil Store for live rates or contact verified dealers below',
    openRates: 'View Govind Store Live Rates', hideRates: 'Hide Live Rates',
    title: 'Civil Materials & BOQ', sub: 'Tap any material card to calculate quantity & book delivery',
    my3d: 'My 3D House', search: 'Search cement, sand, steel, pipes, electrical...',
    selected: 'Selected Material', qty: 'Quantity needed', askWa: 'Order / Ask Rate on WhatsApp',
    boqTitle: 'Full House Civil BOQ Calculator', boqSub: 'Auto-calculate all civil items from built-up area',
    area: 'Built-up area (sq ft)', usePlan: 'Use my house plan area', planNone: 'No rooms in your house plan yet.',
    note: 'Thumb-rule estimate for an RCC-frame house. Final quantities depend on your engineer drawing.',
    send: 'Send Full BOQ on WhatsApp', enter: 'Enter built-up area above to see full material quantities.',
    delivery: 'Delivery and Truck Booking',
  },
  gu: {
    shopsTitle: 'ગોવિંદ સિવિલ સ્ટોર અને લાઇવ દુકાનો', shopsSub: 'આજના ભાવ જોવા ગોવિંદ સિવિલ સ્ટોર પર ટચ કરો અથવા નીચેની દુકાનોનો સંપર્ક કરો',
    openRates: 'ગોવિંદ સ્ટોરના લાઇવ ભાવ જુઓ', hideRates: 'લાઇવ ભાવ બંધ કરો',
    title: 'સિવિલ સામાન અને BOQ', sub: 'જથ્થો ગણવા અને ગાડી બુક કરવા કોઈ પણ કાર્ડ પર ટચ કરો',
    my3d: 'મારું 3D ઘર', search: 'સિમેન્ટ, રેતી, સળિયા, પાઇપ, ઇલેક્ટ્રિક શોધો...',
    selected: 'પસંદ કરેલ સામાન', qty: 'જરૂરી જથ્થો', askWa: 'વોટ્સએપ પર ઓર્ડર / ભાવ પૂછો',
    boqTitle: 'આખા ઘરનું સિવિલ BOQ કેલ્ક્યુલેટર', boqSub: 'બિલ્ટ-અપ એરિયા પરથી બધા સામાનનો અંદાજ',
    area: 'બિલ્ટ-અપ એરિયા (ચો.ફૂટ)', usePlan: 'મારા ઘરના પ્લાનનો એરિયા વાપરો', planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.',
    note: 'આ RCC ફ્રેમ ઘર માટે અંદાજિત ગણતરી છે. અંતિમ જથ્થો તમારા ઇજનેરના નકશા પ્રમાણે રહેશે.',
    send: 'પૂરો BOQ વોટ્સએપ પર મોકલો', enter: 'બધા સામાનનો જથ્થો જોવા માટે ઉપર એરિયા ભરો.',
    delivery: 'ડિલિવરી અને ટ્રક બુકિંગ',
  },
  hi: {
    shopsTitle: 'गोविंद सिविल स्टोर और लाइव दुकानें', shopsSub: 'आज के भाव देखने के लिए गोविंद सिविल स्टोर पर टच करें या नीचे दुकानों से जुड़ें',
    openRates: 'गोविंद स्टोर के लाइव भाव देखें', hideRates: 'लाइव भाव बंद करें',
    title: 'सिविल सामग्री और BOQ', sub: 'मात्रा गिनने और गाड़ी बुक करने के लिए किसी भी कार्ड पर टच करें',
    my3d: 'मेरा 3D घर', search: 'सीमेंट, रेत, सरिया, पाइप, इलेक्ट्रिकल खोजें...',
    selected: 'चयनित सामग्री', qty: 'आवश्यक मात्रा', askWa: 'व्हाट्सऐप पर ऑर्डर / भाव पूछें',
    boqTitle: 'पूरे घर का सिविल BOQ कैलकुलेटर', boqSub: 'बिल्ट-अप एरिया से सभी सामग्री का अनुमान',
    area: 'बिल्ट-अप एरिया (वर्ग फुट)', usePlan: 'मेरे घर के प्लान का एरिया लें', planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।',
    note: 'यह RCC फ्रेम घर के लिए मोटा अनुमान है। अंतिम मात्रा आपके इंजीनियर के नक्शे पर निर्भर करेगी।',
    send: 'पूरा BOQ व्हाट्सऐप पर भेजें', enter: 'सभी सामग्री की मात्रा देखने के लिए ऊपर एरिया भरें।',
    delivery: 'डिलीवरी और ट्रक बुकिंग',
  },
};
export default function CivilSlide({ lang, slide, onSlide, active }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { rooms } = useHousePlan();
  const [open, setOpen] = useState(false);
  const [showGovind, setShowGovind] = useState(false);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState('cement');
  const [itemQty, setItemQty] = useState('50');
  const [area, setArea] = useState('');
  const [planMsg, setPlanMsg] = useState('');
  const detailRef = useRef(null);

  const nameOf = (it) => (lang === 'gu' ? it.gu : lang === 'hi' ? it.hi : it.en);
  const unitOf = (it) => (lang === 'gu' ? it.uGu : lang === 'hi' ? it.uHi : it.uEn);

  const gridItems = arr(ITEMS)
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

  const activeItem = arr(ITEMS).find((it) => it.key === picked) || ITEMS[0];
  const singleQty = Math.round(num(itemQty));
  const singleTons = Math.round(((singleQty * activeItem.kg) / 1000) * 100) / 100;

  const A = num(area);
  const boqRows = arr(ITEMS).slice(0, 6).map((it) => ({ ...it, qty: Math.ceil(A * it.rule) }));
  const boqKg = boqRows.reduce((s, r) => s + r.qty * r.kg, 0);
  const boqTons = Math.round((boqKg / 1000) * 100) / 100;

  function fillFromPlan() {
    const total = arr(rooms)
      .filter((r) => r && !r.virtual && r.roomCategory !== 'faliyu' && r.roomCategory !== 'elevation')
      .reduce((s, r) => s + areaFor('floor', r), 0);
    if (total > 0) {
      setArea(String(Math.round(total)));
      setPlanMsg('');
    } else {
      setPlanMsg(t.planNone);
    }
  }

  const singleHref = waHref([
    'Govind Civil Store enquiry',
    'Material: ' + activeItem.en,
    singleQty > 0 ? 'Quantity: ' + singleQty + ' ' + activeItem.uEn : '',
    singleTons > 0 ? 'Approx load: ' + singleTons + ' ton' : '',
    buyerLine(),
  ].filter(Boolean).join(NL));

  const boqHref = waHref(['Civil Full BOQ request', 'Built-up area: ' + A + ' sq ft']
    .concat(boqRows.map((r) => r.en + ': ' + r.qty + ' ' + r.uEn))
    .concat(['Approx load: ' + boqTons + ' ton', buyerLine()])
    .filter(Boolean).join(NL));
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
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
              <RateBoard lang={lang} category="civil" />
            </>
          ) : null}

          <div style={h2}>{k.shops}</div>
          <ShopList lang={lang} focus="CIVIL" />
        </div>

        <div style={{ padding: 12 }}>
          <button type="button" onClick={() => setOpen(true)} style={{ ...btnGold, width: '100%', padding: '12px 14px', fontSize: 15, marginBottom: 10 }}>
            <Icon name="house" size={20} />{t.my3d}
          </button>

          <div style={darkCard}>
            <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
          </div>

          <SearchInput value={q} onChange={setQ} placeholder={t.search} />
          <ProductGrid items={gridItems} activeKey={picked} onSelect={pickItem} />

          <div ref={detailRef} style={card}>
            <div style={{ fontSize: 12, color: '#64748B', fontWeight: 700 }}>{t.selected}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: '#14110c', color: G, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={activeItem.icon} size={22} color={G} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15.5, fontWeight: 900 }}>{nameOf(activeItem)}</div>
                <div style={{ fontSize: 12.5, color: '#475569' }}>{t.qty} ({unitOf(activeItem)})</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginTop: 10, alignItems: 'center' }}>
              <input type="number" inputMode="decimal" min="0" value={itemQty} onChange={(e) => setItemQty(e.target.value)} style={inp} />
              <span style={{ fontSize: 13.5, fontWeight: 800, color: '#334155', padding: '0 6px' }}>{unitOf(activeItem)}</span>
            </div>

            {singleHref ? (
              <a
                href={singleHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackActivity({ id: 'govind_civil', business_name: 'Govind Civil Store' }, { name: activeItem.en, design_code: activeItem.key }, 'civil_item')}
                style={{ ...btnDark, width: '100%', marginTop: 10 }}
              >
                {t.askWa}
              </a>
            ) : null}
          </div>

          {singleTons > 0 ? (
            <>
              <div style={h2}>{t.delivery}</div>
              <VehicleCard lang={lang} tons={singleTons} />
            </>
          ) : null}
          <div style={{ ...darkCard, marginTop: 14 }}>
            <div style={{ fontSize: 15.5, fontWeight: 900, color: G }}>{t.boqTitle}</div>
            <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>{t.boqSub}</div>
          </div>

          <div style={card}>
            <label style={lbl}>{t.area}</label>
            <input type="number" inputMode="decimal" min="0" value={area} onChange={(e) => setArea(e.target.value)} style={inp} />
            <div style={{ marginTop: 8 }}>
              <button type="button" onClick={fillFromPlan} style={btnDark}>{t.usePlan}</button>
            </div>
            {planMsg ? <div style={{ fontSize: 12.5, color: '#b91c1c', marginTop: 6 }}>{planMsg}</div> : null}
          </div>

          {A > 0 ? (
            <div style={card}>
              {boqRows.map((r) => (
                <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #eef0f3', fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>{nameOf(r)}</span>
                  <span>{r.qty.toLocaleString('en-IN')} {unitOf(r)}</span>
                </div>
              ))}
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{t.note}</div>
              {boqHref ? (
                <a
                  href={boqHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackActivity({ id: 'govind_civil', business_name: 'Govind Civil Store' }, { name: 'BOQ', design_code: 'boq' }, 'civil_boq', { area: A })}
                  style={{ ...btnDark, width: '100%', marginTop: 10 }}
                >
                  {t.send}
                </a>
              ) : null}
            </div>
          ) : (
            <div style={{ ...card, fontSize: 13 }}>{t.enter}</div>
          )}

          {A > 0 ? <VehicleCard lang={lang} tons={boqTons} /> : null}
        </div>
      </TwoPager>

      {open ? (
        <SlideGuard lang={lang}>
          <WholeHouse3DModal lang={lang} onClose={() => setOpen(false)} />
        </SlideGuard>
      ) : null}
    </div>
  );
}
