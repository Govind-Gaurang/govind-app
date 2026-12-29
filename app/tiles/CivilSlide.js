'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD, CLUSTER_LABELS } from './lib';
import { waLink } from './itemUtils';
import { getBuyer, trackActivity } from './track';

const GOVIND_WA = process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || '';
const NL = String.fromCharCode(10);

const L = {
  en: { title: 'Govind Civil Store', sub: 'Daily building material rates', rates: "Today's rates", ask: 'Ask for rate', out: 'Out of stock', updated: 'Updated', wa: 'WhatsApp', call: 'Call', shops: 'Registered shops', soon: 'New shops are joining', partner: 'Become a Partner', loading: 'Loading...', fail: 'Could not load rates.', retry: 'Retry', noRates: 'Rates will appear here soon.', per: 'per' },
  gu: { title: 'ગોવિંદ સિવિલ સ્ટોર', sub: 'રોજના બાંધકામ સામગ્રીના ભાવ', rates: 'આજના ભાવ', ask: 'ભાવ માટે પૂછો', out: 'સ્ટોકમાં નથી', updated: 'અપડેટ', wa: 'વોટ્સએપ', call: 'ફોન', shops: 'નોંધાયેલી દુકાનો', soon: 'નવી દુકાનો જોડાઈ રહી છે', partner: 'Partner બનો', loading: 'લોડ થાય છે...', fail: 'ભાવ લોડ થઈ શક્યા નથી.', retry: 'ફરી પ્રયત્ન', noRates: 'ભાવ ટૂંક સમયમાં અહીં દેખાશે.', per: 'પ્રતિ' },
  hi: { title: 'गोविंद सिविल स्टोर', sub: 'रोज़ के निर्माण सामग्री के भाव', rates: 'आज के भाव', ask: 'भाव पूछें', out: 'स्टॉक में नहीं', updated: 'अपडेट', wa: 'व्हाट्सऐप', call: 'कॉल', shops: 'पंजीकृत दुकानें', soon: 'नई दुकानें जुड़ रही हैं', partner: 'Partner बनें', loading: 'लोड हो रहा है...', fail: 'भाव लोड नहीं हो सके।', retry: 'फिर कोशिश करें', noRates: 'भाव जल्द यहाँ दिखेंगे।', per: 'प्रति' },
};

const card = { background: '#fff', borderRadius: 14, padding: 12, border: '1px solid #e5e5ea', marginBottom: 10 };
const btnA = { display: 'inline-block', padding: '9px 14px', minHeight: 38, boxSizing: 'border-box', borderRadius: 10, background: '#14110c', color: GOLD, fontSize: 13, fontWeight: 800, textDecoration: 'none', border: 0, cursor: 'pointer' };

function phone10(p) {
  const d = String(p || '').replace(/\D/g, '').slice(-10);
  return d.length === 10 ? d : '';
}

export default function CivilSlide({ lang }) {
  const t = L[lang] || L.en;
  const [rates, setRates] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let dead = false;
    (async () => {
      setLoading(true);
      setFailed(false);
      try {
        const [r, s] = await Promise.all([
          supabase.from('rate_board')
            .select('item_key,name_gu,name_en,unit,rate_inr,in_stock,note,updated_at,sort_order')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase.from('tile_factories')
            .select('id,business_name,kind,address,cluster,owner_phone,is_featured')
            .eq('is_live', true)
            .eq('verify_status', 'VERIFIED')
            .order('is_featured', { ascending: false })
            .limit(50),
        ]);
        if (dead) return;
        if (r.error) setFailed(true);
        else setRates(Array.isArray(r.data) ? r.data : []);
        setShops(!s.error && Array.isArray(s.data) ? s.data : []);
      } catch (e) {
        if (!dead) setFailed(true);
      }
      if (!dead) setLoading(false);
    })();
    return () => { dead = true; };
  }, [tick]);

  const buyer = getBuyer();
  const who = buyer && buyer.name ? NL + 'Name: ' + buyer.name : '';

  const latest = (Array.isArray(rates) ? rates : []).reduce((m, r) => {
    const x = r && r.updated_at ? new Date(r.updated_at).getTime() : 0;
    return x > m ? x : m;
  }, 0);
  const latestTxt = latest
    ? new Date(latest).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '';
  function rateLink(r) {
    if (!GOVIND_WA) return '';
    const nm = r.name_en || r.item_key;
    const msg = 'Govind Civil Store enquiry' + NL + 'Item: ' + nm + ' (' + r.unit + ')' + who + NL + "Please confirm today's rate and delivery.";
    return waLink(GOVIND_WA, msg);
  }

  function track(r) {
    trackActivity({ id: 'govind_civil', business_name: 'Govind Civil Store' }, { name: r.name_en, design_code: r.item_key }, 'civil_enquiry');
  }

  return (
    <div style={{ padding: 12 }}>
      <div style={{ ...card, background: '#14110c', color: '#fff', borderColor: GOLD }}>
        <div style={{ fontSize: 16, fontWeight: 900, color: GOLD }}>{t.title}</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{t.sub}</div>
        {latestTxt ? <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>{t.updated}: {latestTxt}</div> : null}
      </div>

      <div style={{ fontSize: 14, fontWeight: 800, margin: '4px 2px 8px' }}>{t.rates}</div>

      {loading ? <div style={{ ...card, fontSize: 13 }}>{t.loading}</div> : null}

      {!loading && failed ? (
        <div style={card}>
          <div style={{ fontSize: 13, marginBottom: 8 }}>{t.fail}</div>
          <button type="button" style={btnA} onClick={() => setTick((n) => n + 1)}>{t.retry}</button>
        </div>
      ) : null}

      {!loading && !failed && rates.length === 0 ? <div style={{ ...card, fontSize: 13 }}>{t.noRates}</div> : null}

      {!loading && !failed && (Array.isArray(rates) ? rates : []).map((r) => {
        const name = lang === 'gu' && r.name_gu ? r.name_gu : r.name_en;
        const has = Number(r.rate_inr) > 0;
        const link = rateLink(r);
        return (
          <div key={r.item_key} style={{ ...card, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800 }}>{name}</div>
              <div style={{ fontSize: 13, marginTop: 2, color: r.in_stock ? '#111' : '#b91c1c', fontWeight: 700 }}>
                {!r.in_stock ? t.out : has ? '₹' + Number(r.rate_inr).toLocaleString('en-IN') + ' ' + t.per + ' ' + r.unit : t.ask}
              </div>
              {r.note ? <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>{r.note}</div> : null}
            </div>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer" onClick={() => track(r)} style={btnA}>{t.wa}</a>
            ) : null}
          </div>
        );
      })}

      <div style={{ fontSize: 14, fontWeight: 800, margin: '14px 2px 8px' }}>{t.shops}</div>

      {!loading && shops.length === 0 ? (
        <div style={card}>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>{t.soon}</div>
          <a href="/tiles/partner" style={btnA}>{t.partner}</a>
        </div>
      ) : null}

      {(Array.isArray(shops) ? shops : []).map((s) => {
        const ph = phone10(s.owner_phone);
        return (
          <div key={s.id} style={card}>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>{s.business_name}</div>
            <div style={{ fontSize: 12.5, color: '#555', marginTop: 2 }}>
              {(CLUSTER_LABELS[s.cluster] || s.cluster || '')}{s.address ? ' · ' + s.address : ''}
            </div>
            {ph ? (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <a href={waLink(ph, 'Hello, I found your shop on Govind Morbi Tiles. Please share your rates.' + who)} target="_blank" rel="noopener noreferrer" style={btnA}>{t.wa}</a>
                <a href={'tel:+91' + ph} style={btnA}>{t.call}</a>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
