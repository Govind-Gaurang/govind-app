'use client';
import { useState, useEffect, useCallback } from 'react';

export const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee' }, { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' }, { code: 'GBP', name: 'British Pound' },
  { code: 'AED', name: 'UAE Dirham' }, { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'QAR', name: 'Qatari Riyal' }, { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'OMR', name: 'Omani Rial' }, { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' }, { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'MYR', name: 'Malaysian Ringgit' }, { code: 'THB', name: 'Thai Baht' },
  { code: 'IDR', name: 'Indonesian Rupiah' }, { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'BDT', name: 'Bangladeshi Taka' }, { code: 'LKR', name: 'Sri Lankan Rupee' },
  { code: 'NPR', name: 'Nepalese Rupee' }, { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'ZAR', name: 'South African Rand' }, { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'NGN', name: 'Nigerian Naira' }, { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'EGP', name: 'Egyptian Pound' }, { code: 'TRY', name: 'Turkish Lira' },
  { code: 'BRL', name: 'Brazilian Real' }, { code: 'MXN', name: 'Mexican Peso' },
  { code: 'JPY', name: 'Japanese Yen' }, { code: 'CNY', name: 'Chinese Yuan' },
];

export const FALLBACK_RATES = {
  USD: 1, INR: 85, EUR: 0.92, GBP: 0.78, AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: 0.31,
  OMR: 0.385, AUD: 1.52, CAD: 1.37, SGD: 1.33, MYR: 4.4, THB: 34, IDR: 16000, VND: 25000,
  BDT: 120, LKR: 300, NPR: 136, PKR: 280, ZAR: 18, KES: 129, NGN: 1500, GHS: 15,
  EGP: 49, TRY: 36, BRL: 5.6, MXN: 20, JPY: 150, CNY: 7.2,
};

const KEY = 'morbi_cur';
const RKEY = 'morbi_rates';

function defaultCode() {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) return saved;
    const lang = String(navigator.language || '').toLowerCase();
    if (lang.indexOf('in') >= 0 || lang.indexOf('gu') === 0 || lang.indexOf('hi') === 0) return 'INR';
    return 'USD';
  } catch (e) { return 'INR'; }
}

export function useCurrency() {
  const [code, setCodeState] = useState('INR');
  const [rates, setRates] = useState(FALLBACK_RATES);
  const [live, setLive] = useState(false);

  useEffect(() => {
    setCodeState(defaultCode());
    const onCur = () => { try { setCodeState(window.localStorage.getItem(KEY) || 'INR'); } catch (e) {} };
    window.addEventListener('morbi-cur', onCur);
    let dead = false;
    try {
      const cached = JSON.parse(window.localStorage.getItem(RKEY) || 'null');
      if (cached && cached.rates && Date.now() - cached.t < 12 * 3600 * 1000) {
        setRates({ ...FALLBACK_RATES, ...cached.rates }); setLive(true);
        return () => { window.removeEventListener('morbi-cur', onCur); };
      }
    } catch (e) {}
    fetch('https://er-api.com')
      .then((r) => r.json())
      .then((j) => {
        if (dead || !j || !j.rates) return;
        setRates({ ...FALLBACK_RATES, ...j.rates }); setLive(true);
        try { window.localStorage.setItem(RKEY, JSON.stringify({ t: Date.now(), rates: j.rates })); } catch (e) {}
      })
      .catch(() => {});
    return () => { dead = true; window.removeEventListener('morbi-cur', onCur); };
  }, []);

  const setCode = useCallback((c) => {
    setCodeState(c);
    try { window.localStorage.setItem(KEY, c); window.dispatchEvent(new Event('morbi-cur')); } catch (e) {}
  }, []);

  return { code, setCode, rates, live };
}

export function priceInCurrency(info, code, rates) {
  if (!info) return null;
  const r = rates || FALLBACK_RATES;
  const inr = Number(info.inr) || 0;
  const usd = Number(info.usd) || 0;
  if (code === 'USD' && usd > 0) return usd;
  if (code === 'INR' && inr > 0) return inr;
  if (inr > 0 && r.INR && r[code]) return (inr / r.INR) * r[code];
  if (usd > 0 && r[code]) return usd * r[code];
  return null;
}

export function formatMoney(amount, code) {
  if (amount === null || amount === undefined || !isFinite(amount)) return '';
  const big = ['INR', 'JPY', 'IDR', 'VND', 'NGN', 'KES', 'PKR', 'BDT', 'LKR', 'NPR'].indexOf(code) >= 0;
  try {
    return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency', currency: code, maximumFractionDigits: big ? 0 : 2,
    }).format(amount);
  } catch (e) { return code + ' ' + Math.round(amount); }
}
