'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useHousePlan, areaFor } from './housePlanStore';
import { trackActivity } from './track';
import {
  NL, card, darkCard, btnGold, btnDark, inp, lbl, h2, G, arr, num, buyerLine, waHref,
  Icon, K, TwoPager, SlideGuard, RateBoard, ShopList, VehicleCard,
} from './slideKit';

const WholeHouse3DModal = dynamic(() => import('./WholeHouse3DModal'), { ssr: false });

const KEYS = ['cement', 'steel', 'bricks', 'sand', 'aggregate'];
const RULES = { cement: 0.4, steel: 4, bricks: 8, sand: 1.8, aggregate: 1.35 };
const KG = { cement: 50, steel: 1, bricks: 3, sand: 45, aggregate: 45 };
const EN_MAT = { cement: 'Cement', steel: 'Steel (TMT)', bricks: 'Bricks', sand: 'Sand', aggregate: 'Aggregate' };
const EN_UNIT = { cement: 'bags', steel: 'kg', bricks: 'nos', sand: 'cu ft', aggregate: 'cu ft' };

const L = {
  en: {
    title: 'Govind Civil Store', sub: 'Live building material rates and verified civil shops',
    my3d: 'My 3D House', boqTitle: 'Civil Material BOQ Calculator', boqSub: 'Quick estimate from built-up area',
    area: 'Built-up area (sq ft)', usePlan: 'Use my house plan area', planNone: 'No rooms in your house plan yet.',
    mat: { cement: 'Cement', steel: 'Steel (TMT)', bricks: 'Bricks', sand: 'Sand', aggregate: 'Aggregate' },
    u: { cement: 'bags', steel: 'kg', bricks: 'nos', sand: 'cu ft', aggregate: 'cu ft' },
    note: 'Thumb-rule estimate for an RCC-frame house. Final quantities depend on your engineer drawing.',
    send: 'Send BOQ on WhatsApp', enter: 'Enter the area to see the BOQ.', delivery: 'Delivery and booking',
  },
  gu: {
    title: 'ગોવિંદ સિવિલ સ્ટોર', sub: 'બાંધકામ સામગ્રીના લાઇવ ભાવ અને ચકાસાયેલી સિવિલ દુકાનો',
    my3d: 'મારું 3D ઘર', boqTitle: 'સિવિલ મટીરીયલ BOQ કેલ્ક્યુલેટર', boqSub: 'બિલ્ટ-અપ એરિયા પરથી ઝડપી અંદાજ',
    area: 'બિલ્ટ-અપ એરિયા (ચો.ફૂટ)', usePlan: 'મારા ઘરના પ્લાનનો એરિયા વાપરો', planNone: 'તમારા ઘરના પ્લાનમાં હજી કોઈ રૂમ નથી.',
    mat: { cement: 'સિમેન્ટ', steel: 'સ્ટીલ (TMT)', bricks: 'ઈંટ', sand: 'રેતી', aggregate: 'કપચી' },
    u: { cement: 'બેગ', steel: 'કિલો', bricks: 'નંગ', sand: 'ઘન ફૂટ', aggregate: 'ઘન ફૂટ' },
    note: 'આ RCC ફ્રેમ ઘર માટે અંદાજિત ગણતરી છે. અંતિમ જથ્થો તમારા ઇજનેરના નકશા પ્રમાણે રહેશે.',
    send: 'BOQ વોટ્સએપ પર મોકલો', enter: 'BOQ જોવા માટે એરિયા ભરો.', delivery: 'ડિલિવરી અને બુકિંગ',
  },
  hi: {
    title: 'गोविंद सिविल स्टोर', sub: 'निर्माण सामग्री के लाइव भाव और सत्यापित सिविल दुकानें',
    my3d: 'मेरा 3D घर', boqTitle: 'सिविल मटेरियल BOQ कैलकुलेटर', boqSub: 'बिल्ट-अप एरिया से जल्दी अनुमान',
    area: 'बिल्ट-अप एरिया (वर्ग फुट)', usePlan: 'मेरे घर के प्लान का एरिया लें', planNone: 'आपके घर के प्लान में अभी कोई कमरा नहीं है।',
    mat: { cement: 'सीमेंट', steel: 'स्टील (TMT)', bricks: 'ईंट', sand: 'रेत', aggregate: 'गिट्टी' },
    u: { cement: 'बैग', steel: 'किलो', bricks: 'नग', sand: 'घन फुट', aggregate: 'घन फुट' },
    note: 'यह RCC फ्रेम घर के लिए मोटा अनुमान है। अंतिम मात्रा आपके इंजीनियर के नक्शे पर निर्भर करेगी।',
    send: 'BOQ व्हाट्सऐप पर भेजें', enter: 'BOQ देखने के लिए एरिया भरें।', delivery: 'डिलीवरी और बुकिंग',
  },
};

export default function CivilSlide({ lang, slide, onSlide, active }) {
  const t = L[lang] || L.en;
  const k = K[lang] || K.en;
  const { rooms } = useHousePlan();
  const [open, setOpen] = useState(false);
  const [area, setArea] = useState('');
  const [planMsg, setPlanMsg] = useState('');

  const A = num(area);
  const rows = arr(KEYS).map((key) => ({ key, qty: Math.ceil(A * RULES[key]) }));
  const kg = rows.reduce((s, r) => s + r.qty * KG[r.key], 0);
  const tons = Math.round((kg / 1000) * 100) / 100;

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

  const lines = ['Civil BOQ request', 'Built-up area: ' + A + ' sq ft']
    .concat(rows.map((r) => EN_MAT[r.key] + ': ' + r.qty + ' ' + EN_UNIT[r.key]))
    .concat(['Approx load: ' + tons + ' ton', buyerLine()])
    .filter(Boolean);
  const href = waHref(lines.join(NL));
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '10px 12px 4px' }}>
        <button type="button" onClick={() => setOpen(true)} style={{ ...btnGold, width: '100%', padding: '13px 14px', fontSize: 15.5 }}>
          <Icon name="house" size={20} />{t.my3d}
        </button>
      </div>

      <TwoPager index={slide} onIndex={onSlide} active={active}>
        <div style={{ padding: 12 }}>
          <div style={darkCard}>
            <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.title}</div>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
          </div>
          <div style={h2}>{k.rates}</div>
          <RateBoard lang={lang} category="civil" />
          <div style={h2}>{k.shops}</div>
          <ShopList lang={lang} focus="CIVIL" />
        </div>

        <div style={{ padding: 12 }}>
          <div style={darkCard}>
            <div style={{ fontSize: 16, fontWeight: 900, color: G }}>{t.boqTitle}</div>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.boqSub}</div>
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
              {rows.map((r) => (
                <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #eef0f3', fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>{t.mat[r.key]}</span>
                  <span>{r.qty.toLocaleString('en-IN')} {t.u[r.key]}</span>
                </div>
              ))}
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{t.note}</div>
            </div>
          ) : (
            <div style={{ ...card, fontSize: 13 }}>{t.enter}</div>
          )}

          <div style={h2}>{t.delivery}</div>
          <VehicleCard lang={lang} tons={tons} />

          {A > 0 && href ? (
            <a href={href} target="_blank" rel="noopener noreferrer"
              onClick={() => trackActivity({ id: 'govind_civil', business_name: 'Govind Civil Store' }, { name: 'BOQ', design_code: 'boq' }, 'civil_boq', { area: A })}
              style={{ ...btnDark, width: '100%', boxSizing: 'border-box' }}>{t.send}</a>
          ) : null}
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
