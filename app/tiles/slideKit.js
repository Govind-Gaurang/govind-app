'use client';
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, CLUSTER_LABELS } from './lib';
import { waLink } from './itemUtils';
import { getBuyer, trackActivity } from './track';

export const NL = String.fromCharCode(10);
export const GOVIND_WA = process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || '';
export const G = GOLD;
export const arr = (x) => (Array.isArray(x) ? x : []);
export const num = (v) => { const n = Number(v); return isFinite(n) && n > 0 ? n : 0; };
export const phone10 = (p) => { const d = String(p || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d : ''; };
export const LOCALE = { en: 'en-IN', gu: 'gu-IN', hi: 'hi-IN' };
export const waHref = (text) => (GOVIND_WA ? waLink(GOVIND_WA, text) : '');
export function buyerLine() {
  const b = getBuyer();
  return b && b.name ? 'Name: ' + b.name : '';
}

export const card = { background: '#fff', borderRadius: 14, padding: 12, border: '1px solid #e5e5ea', marginBottom: 10 };
export const darkCard = { background: '#14110c', color: '#fff', borderRadius: 14, padding: 12, border: '1px solid ' + GOLD, marginBottom: 10 };
export const btnDark = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '9px 14px', minHeight: 40, boxSizing: 'border-box', borderRadius: 10, background: '#14110c', color: GOLD, fontSize: 13.5, fontWeight: 800, textDecoration: 'none', border: 0, cursor: 'pointer' };
export const btnGold = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 14px', minHeight: 42, boxSizing: 'border-box', borderRadius: 10, background: GOLD, color: '#111', fontSize: 14, fontWeight: 900, textDecoration: 'none', border: 0, cursor: 'pointer' };
export const inp = { width: '100%', boxSizing: 'border-box', padding: 10, minHeight: 42, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, background: '#fff', color: '#111' };
export const lbl = { fontSize: 12.5, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 4 };
export const h2 = { fontSize: 14.5, fontWeight: 800, margin: '8px 2px 8px', color: '#111' };
export const chip = (on) => ({ padding: '8px 12px', minHeight: 38, borderRadius: 18, border: '1.5px solid ' + (on ? '#14110c' : '#CBD5E1'), background: on ? '#14110c' : '#fff', color: on ? GOLD : '#111', fontSize: 13, fontWeight: 800, cursor: 'pointer' });

const PATHS = {
  tiles: ['M3 3h8v8H3z', 'M13 3h8v8h-8z', 'M3 13h8v8H3z', 'M13 13h8v8h-8z'],
  civil: ['M3 21h18', 'M5 21V9l7-5 7 5v12', 'M9 21v-6h6v6'],
  colour: ['M12 3C12 3 6 10 6 14a6 6 0 0 0 12 0C18 10 12 3 12 3z'],
  furniture: ['M6 3h12v18H6z', 'M15 12h.01'],
  profile: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
  house: ['M3 11l9-8 9 8', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  truck: ['M2 7h11v9H2z', 'M13 10h5l3 3v3h-8z', 'M6 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  pin: ['M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
};

export function Icon({ name, size = 22, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {arr(PATHS[name]).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

export const K = {
  en: {
    rates: "Today's rates", ask: 'Ask for rate', out: 'Out of stock', updated: 'Updated', wa: 'WhatsApp', call: 'Call', per: 'per',
    loading: 'Loading...', fail: 'Could not load data.', retry: 'Retry', noRates: 'Rates will appear here soon.',
    shops: 'Verified shops', soon: 'New shops are joining', partner: 'Become a Partner',
    errTitle: 'This section hit a problem.', errRetry: 'Reload section',
    veh: 'Suggested vehicle', ton: 'ton', trips: 'trips', loadIs: 'Estimated load', openRider: 'Open Rider and book', vehNone: 'Enter quantities to see a vehicle suggestion.',
    units: { bag: 'bag', ton: 'ton', '1000': '1000 pcs', kg: 'kg', litre: 'litre', piece: 'piece', sheet: 'sheet', sqft: 'sq ft' },
    vn: { ch: 'Chhota Hathi (Tata Ace)', bo: 'Bolero Pickup', ei: 'Eicher / Medium Truck', hv: 'Heavy Multi-Axle Truck' },
  },
  gu: {
    rates: 'આજના ભાવ', ask: 'ભાવ માટે પૂછો', out: 'સ્ટોકમાં નથી', updated: 'અપડેટ', wa: 'વોટ્સએપ', call: 'ફોન', per: 'પ્રતિ',
    loading: 'લોડ થાય છે...', fail: 'માહિતી લોડ થઈ શકી નથી.', retry: 'ફરી પ્રયત્ન કરો', noRates: 'ભાવ ટૂંક સમયમાં અહીં દેખાશે.',
    shops: 'ચકાસાયેલી દુકાનો', soon: 'નવી દુકાનો જોડાઈ રહી છે', partner: 'Partner બનો',
    errTitle: 'આ વિભાગમાં સમસ્યા આવી.', errRetry: 'વિભાગ ફરી ખોલો',
    veh: 'સૂચવેલી ગાડી', ton: 'ટન', trips: 'ફેરા', loadIs: 'અંદાજિત વજન', openRider: 'Rider ખોલો અને બુક કરો', vehNone: 'ગાડીની ભલામણ માટે જથ્થો ભરો.',
    units: { bag: 'બેગ', ton: 'ટન', '1000': '1000 નંગ', kg: 'કિલો', litre: 'લિટર', piece: 'નંગ', sheet: 'શીટ', sqft: 'ચો.ફૂટ' },
    vn: { ch: 'છોટા હાથી (ટાટા એસ)', bo: 'બોલેરો પિકઅપ', ei: 'આઇશર / મીડિયમ ટ્રક', hv: 'હેવી મલ્ટી-એક્સલ ટ્રક' },
  },
  hi: {
    rates: 'आज के भाव', ask: 'भाव पूछें', out: 'स्टॉक में नहीं', updated: 'अपडेट', wa: 'व्हाट्सऐप', call: 'कॉल', per: 'प्रति',
    loading: 'लोड हो रहा है...', fail: 'जानकारी लोड नहीं हो सकी।', retry: 'फिर कोशिश करें', noRates: 'भाव जल्द यहाँ दिखेंगे।',
    shops: 'सत्यापित दुकानें', soon: 'नई दुकानें जुड़ रही हैं', partner: 'Partner बनें',
    errTitle: 'इस भाग में समस्या आई।', errRetry: 'भाग फिर खोलें',
    veh: 'सुझाया गया वाहन', ton: 'टन', trips: 'फेरे', loadIs: 'अनुमानित वज़न', openRider: 'Rider खोलें और बुक करें', vehNone: 'वाहन सुझाव के लिए मात्रा भरें।',
    units: { bag: 'बैग', ton: 'टन', '1000': '1000 नग', kg: 'किलो', litre: 'लीटर', piece: 'नग', sheet: 'शीट', sqft: 'वर्ग फुट' },
    vn: { ch: 'छोटा हाथी (टाटा एस)', bo: 'बोलेरो पिकअप', ei: 'आइशर / मीडियम ट्रक', hv: 'हेवी मल्टी-एक्सल ट्रक' },
  },
};
export class SlideGuard extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: false, k: 0 };
  }
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch(e) {
    try { console.error('SlideGuard', e); } catch (x) {}
  }
  render() {
    const t = K[this.props.lang] || K.en;
    if (this.state.err) {
      return (
        <div style={{ ...card, margin: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>{t.errTitle}</div>
          <button type="button" style={btnDark} onClick={() => this.setState({ err: false, k: this.state.k + 1 })}>{t.errRetry}</button>
        </div>
      );
    }
    return <React.Fragment key={this.state.k}>{this.props.children}</React.Fragment>;
  }
}

export function TwoPager({ index, onIndex, active, children }) {
  const ref = useRef(null);
  const lock = useRef(0);
  const kids = React.Children.toArray(children);

  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el || el.clientWidth < 2) return;
    lock.current = Date.now();
    el.scrollTo({ left: index * el.clientWidth, behavior: 'auto' });
  }, [active]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active || el.clientWidth < 2) return;
    const cur = Math.round(el.scrollLeft / el.clientWidth);
    if (cur !== index) el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' });
  }, [index]);

  const onScroll = (e) => {
    const el = e.target;
    if (!active || el.clientWidth < 2 || Date.now() - lock.current < 400) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) onIndex(i);
  };

  return (
    <div ref={ref} onScroll={onScroll} style={{ flex: 1, minHeight: 0, display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}>
      {arr(kids).map((k, i) => (
        <section key={i} style={{ minWidth: '100%', scrollSnapAlign: 'start', overflowY: 'auto' }}>{k}</section>
      ))}
    </div>
  );
}

export function recommendVehicle(tons) {
  const t = Number(tons) || 0;
  if (t <= 0) return null;
  if (t <= 1) return { id: 'ch', lo: 0.75, hi: 1, trips: 1 };
  if (t <= 2) return { id: 'bo', lo: 1.5, hi: 2, trips: 1 };
  if (t <= 9) return { id: 'ei', lo: 4, hi: 9, trips: 1 };
  return { id: 'hv', lo: 16, hi: 42, trips: Math.max(1, Math.ceil(t / 42)) };
}

export function VehicleCard({ lang, tons }) {
  const t = K[lang] || K.en;
  const v = recommendVehicle(tons);
  if (!v) return <div style={{ ...card, fontSize: 13 }}>{t.vehNone}</div>;
  return (
    <div style={card}>
      <div style={{ fontSize: 12.5, color: '#475569' }}>{t.veh}</div>
      <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 2 }}>{t.vn[v.id]}</div>
      <div style={{ fontSize: 13, marginTop: 2 }}>
        {v.lo} - {v.hi} {t.ton}{v.trips > 1 ? ' | ' + v.trips + ' ' + t.trips : ''}
      </div>
      <div style={{ fontSize: 13, margin: '2px 0 10px', color: '#475569' }}>{t.loadIs}: {Math.round(Number(tons) * 100) / 100} {t.ton}</div>
      <a href="/rider" style={btnGold}><Icon name="truck" size={18} />{t.openRider}</a>
    </div>
  );
}
export function RateBoard({ lang, category }) {
  const t = K[lang] || K.en;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let dead = false;
    (async () => {
      setLoading(true);
      setFailed(false);
      try {
        const r = await supabase.from('rate_board')
          .select('item_key,name_en,name_gu,name_hi,unit,rate_inr,in_stock,note,note_gu,note_hi,updated_at,sort_order')
          .eq('is_active', true)
          .eq('category', category)
          .order('sort_order', { ascending: true });
        if (dead) return;
        if (r.error) setFailed(true);
        else setRows(Array.isArray(r.data) ? r.data : []);
      } catch (e) {
        if (!dead) setFailed(true);
      }
      if (!dead) setLoading(false);
    })();
    return () => { dead = true; };
  }, [category, tick]);

  const nameOf = (r) => (lang === 'gu' ? (r.name_gu || r.name_en) : lang === 'hi' ? (r.name_hi || r.name_en) : r.name_en) || r.item_key;
  const noteOf = (r) => (lang === 'gu' ? r.note_gu : lang === 'hi' ? r.note_hi : r.note) || '';
  const latest = arr(rows).reduce((m, r) => {
    const x = r.updated_at ? new Date(r.updated_at).getTime() : 0;
    return x > m ? x : m;
  }, 0);
  const latestTxt = latest ? new Date(latest).toLocaleString(LOCALE[lang] || 'en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

  function link(r) {
    const text = ['Govind store enquiry', 'Item: ' + (r.name_en || r.item_key) + ' (' + r.unit + ')', buyerLine(), 'Please confirm the rate and delivery.'].filter(Boolean).join(NL);
    return waHref(text);
  }
  function track(r) {
    trackActivity({ id: 'govind_' + category, business_name: 'Govind Store' }, { name: r.name_en, design_code: r.item_key }, category + '_enquiry');
  }

  return (
    <div>
      {loading ? <div style={{ ...card, fontSize: 13 }}>{t.loading}</div> : null}
      {!loading && failed ? (
        <div style={card}>
          <div style={{ fontSize: 13, marginBottom: 8 }}>{t.fail}</div>
          <button type="button" style={btnDark} onClick={() => setTick((n) => n + 1)}>{t.retry}</button>
        </div>
      ) : null}
      {!loading && !failed && arr(rows).length === 0 ? <div style={{ ...card, fontSize: 13 }}>{t.noRates}</div> : null}
      {!loading && !failed && latestTxt ? <div style={{ fontSize: 12, color: '#64748B', margin: '0 2px 8px' }}>{t.updated}: {latestTxt}</div> : null}
      {!loading && !failed ? arr(rows).map((r) => {
        const has = Number(r.rate_inr) > 0;
        const href = link(r);
        const note = noteOf(r);
        const unit = (t.units && t.units[r.unit]) || r.unit;
        return (
          <div key={r.item_key} style={{ ...card, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800 }}>{nameOf(r)}</div>
              <div style={{ fontSize: 13.5, marginTop: 2, fontWeight: 700, color: r.in_stock ? '#111' : '#b91c1c' }}>
                {!r.in_stock ? t.out : has ? '₹' + Number(r.rate_inr).toLocaleString('en-IN') + ' ' + t.per + ' ' + unit : t.ask}
              </div>
              {note ? <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>{note}</div> : null}
            </div>
            {href ? <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => track(r)} style={btnDark}>{t.wa}</a> : null}
          </div>
        );
      }) : null}
    </div>
  );
}

export function ShopList({ lang, focus }) {
  const t = K[lang] || K.en;
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const s = await supabase.from('tile_factories')
          .select('id,business_name,address,cluster,owner_phone,is_featured')
          .eq('is_live', true)
          .eq('verify_status', 'VERIFIED')
          .eq('category_focus', focus)
          .order('is_featured', { ascending: false })
          .limit(50);
        if (!dead) setShops(!s.error && Array.isArray(s.data) ? s.data : []);
      } catch (e) {
        if (!dead) setShops([]);
      }
      if (!dead) setLoading(false);
    })();
    return () => { dead = true; };
  }, [focus]);

  return (
    <div>
      {!loading && arr(shops).length === 0 ? (
        <div style={card}>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>{t.soon}</div>
          <a href="/tiles/partner" style={btnDark}>{t.partner}</a>
        </div>
      ) : null}
      {arr(shops).map((s) => {
        const ph = phone10(s.owner_phone);
        return (
          <div key={s.id} style={card}>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>{s.business_name}</div>
            <div style={{ fontSize: 12.5, color: '#555', marginTop: 2 }}>
              {CLUSTER_LABELS[s.cluster] || s.cluster || ''}{s.address ? ' | ' + s.address : ''}
            </div>
            {ph ? (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <a href={waLink(ph, ['Hello, I found your shop on Govind.', 'Please share your rates.', buyerLine()].filter(Boolean).join(NL))} target="_blank" rel="noopener noreferrer" style={btnDark}>{t.wa}</a>
                <a href={'tel:+91' + ph} style={btnDark}>{t.call}</a>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
