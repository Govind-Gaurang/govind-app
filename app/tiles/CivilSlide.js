'use client';
import React, { useState } from 'react';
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
    title: 'Govind Civil Store', sub: 'Tap any material card below or swipe left for live shops',
    my3d: 'My 3D House', search: 'Search cement, sand, steel, pipes, electrical...',
    selected: 'Selected Material', qty: 'Quantity needed', askWa: 'Order / Ask Rate on WhatsApp',
    boqTitle: 'Full House Civil BOQ Calculator', boqSub: 'Auto-calculate all civil items from built-up area',
    area: 'Built-up area (sq ft)', usePlan: 'Use my house plan area', planNone: 'No rooms in your house plan yet.',
    note: 'Thumb-rule estimate for an RCC-frame house. Final quantities depend on your engineer drawing.',
    send: 'Send Full BOQ on WhatsApp', enter: 'Enter built-up area above to see full material quantities.',
    delivery: 'Delivery and Truck Booking', shopsTitle: 'Govind Civil Store & Live Shops',
    shopsSub: 'Today live rates and verified civil material dealers near you',
  },
  gu: {
    title: 'ગોવિંદ સિવિલ સ્ટોર', sub: 'નીચે કોઈ પણ કાર્ડ પર ટચ કરો અથવા લાઇવ દુકાનો જોવા ડાબે સ્વાઇપ કરો',
    my3d: 'મારું 3D ઘર', search: 'સિમેન્ટ, રેતી, સળિયા, પાઇપ, ઇલેક્ટ્રિક શોધો...',
    selected: 'પસંદ કરેલ સામાન', qty: 'જરૂરી જથ્થો', askWa: 'વોટ્સએપ પર ઓર્ડર / ભાવ પૂછો',
    boqTitle: 'આખા ઘરનું સિવિલ BOQ કેલ્ક્યુલેટર', boqSub: 'બિલ્ટ-અપ એરિયા પરથી બધા સામાનનો અંદાજ',
    area: 'બિલ્ટ-અપ એરિયા (ચો.ફૂટ)', usePlan: 'મારા ઘરના પ્લાનનો એરિયા વાપરો', planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.',
    note: 'આ RCC ફ્રેમ ઘર માટે અંદાજિત ગણતરી છે. અંતિમ જથ્થો તમારા ઇજનેરના નકશા પ્રમાણે રહેશે.',
    send: 'પૂરો BOQ વોટ્સએપ પર મોકલો', enter: 'બધા સામાનનો જથ્થો જોવા માટે ઉપર એરિયા ભરો.',
    delivery: 'ડિલિવરી અને ટ્રક બુકિંગ', shopsTitle: 'ગોવિંદ સિવિલ સ્ટોર અને લાઇવ દુકાનો',
    shopsSub: 'આજના લાઇવ ભાવ અને નજીકની ચકાસાયેલી સિવિલ દુકાનો',
  },
  hi: {
    title: 'गोविंद सिविल स्टोर', sub: 'नीचे किसी भी कार्ड पर टच करें या लाइव दुकानों के लिए बाएँ स्वाइप करें',
    my3d: 'मेरा 3D घर', search: 'सीमेंट, रेत, सरिया, पाइप, इलेक्ट्रिकल खोजें...',
    selected: 'चयनित सामग्री', qty: 'आवश्यक मात्रा', askWa: 'व्हाट्सऐप पर ऑर्डर / भाव पूछें',
    boqTitle: 'पूरे घर का सिविल BOQ कैलकुलेटर', boqSub: 'बिल्ट-अप एरिया से सभी सामग्री का अनुमान',
    area: 'बिल्ट-अप एरिया (वर्ग फुट)', usePlan: 'मेरे घर के प्लान का एरिया लें', planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।',
    note: 'यह RCC फ्रेम घर के लिए मोटा अनुमान है। अंतिम मात्रा आपके इंजीनियर के नक्शे पर निर्भर करेगी।',
    send: 'पूरा BOQ व्हाट्सऐप पर भेजें', enter: 'सभी सामग्री की मात्रा देखने के लिए ऊपर एरिया भरें।',
    delivery: 'डिलीवरी और ट्रक बुकिंग', shopsTitle: 'गोविंद सिविल स्टोर और लाइव दुकानें',
    shopsSub: 'आज के लाइव भाव और नज़दीकी सत्यापित सिविल दुकानें',
  },
};
export default function CivilSlide({ lang, slide, onSlide, active }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { rooms } = useHousePlan();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState('cement');
  const [itemQty, setItemQty] = useState('50');
  const [area, setArea] = useState('');
  const [planMsg, setPlanMsg] = useState('');

  const nameOf = (it) => (lang === 'gu' ? it.gu : lang === 'hi' ? it.hi : it.en);
  const unitOf = (it) => (lang === 'gu' ? it.uGu : lang === 'hi' ? it.uHi : it.uEn);

  const gridItems = arr(ITEMS)
    .filter((it) => {
      if (!q.trim()) return true;
      const s = q.trim().toLowerCase();
      return (it.en + ' ' + it.gu + ' ' + it.hi).toLowerCase().indexOf(s) >= 0;
    })
    .map((it) => ({ key: it.key, icon: it.icon, label: nameOf(it) }));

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


