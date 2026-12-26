'use client';
import { CURRENCIES } from '../../lib/currency';
import { G, arr } from './itemUtils';

export default function CurrencySwitcher({ code, setCode, live }) {
  const list = arr(CURRENCIES);
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#ddd' }}>
      <span>Currency</span>
      <select
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-label="Currency"
        title={live ? 'Live exchange rates' : 'Approximate rates'}
        style={{ background: '#111', color: G, border: '1px solid ' + G, borderRadius: 6, padding: '6px 6px', fontSize: 13, minHeight: 34 }}
      >
        {list.map((c) => (<option key={c.code} value={c.code}>{c.code} - {c.name}</option>))}
      </select>
    </label>
  );
}
