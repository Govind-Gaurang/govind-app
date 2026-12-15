'use client';

import { useMemo, useState } from 'react';

const box = { width: '100%', boxSizing: 'border-box', padding: '12px', border: '1.5px solid #CBD5E1', borderRadius: 10, fontSize: 16 };
const lab = { display: 'block', fontSize: 12, color: '#64748B', margin: '10px 0 4px' };

export default function AddressConfirm({ pos, address, onConfirm, onAdjustPin }) {
  const options = useMemo(() => (address && address.candidates && address.candidates.length ? address.candidates : []), [address]);
  const [choice, setChoice] = useState(0);
  const picked = options[choice] || {};
  const [house, setHouse] = useState(() => (address && address.house) || '');
  const [landmark, setLandmark] = useState(() => (address && address.landmark ? `Near ${address.landmark}` : ''));

  const street = picked.street || (address && address.street) || '';
  const area = picked.area || (address && address.area) || '';
  const parts = [house.trim(), street, area, address && address.village, address && address.district, address && address.pincode].filter(Boolean);
  const dedup = parts.filter((p, i) => parts.indexOf(p) === i);
  const full = dedup.join(', ');
  const weak = pos && pos.quality !== 'excellent';

  return (
    <section style={{ padding: 14, border: '1px solid #E2E8F0', borderRadius: 14, background: '#fff' }}>
      <b style={{ fontSize: 15 }}>Confirm your pickup</b>
      <p style={{ margin: '6px 0 0', fontSize: 13, color: pos && pos.quality === 'poor' ? '#B45309' : '#475569' }}>
        {pos ? `GPS accuracy about ±${pos.accuracy} m. ` : ''}
        {weak ? 'Drag the pin to your gate, or type your house number below.' : 'Add your house or flat number so the captain finds you.'}
      </p>
      {options.length > 1 && (
        <div role="radiogroup" aria-label="Nearby addresses" style={{ marginTop: 8 }}>
          {options.map((o, i) => (
            <label key={o.formatted} style={{ display: 'flex', gap: 8, padding: '6px 0', fontSize: 14 }}>
              <input type="radio" name="addr" checked={choice === i} onChange={() => setChoice(i)} />
              <span>{o.formatted}</span>
            </label>
          ))}
        </div>
      )}
      <label style={lab} htmlFor="gv-house">House / flat / plot number</label>
      <input id="gv-house" value={house} onChange={(e) => setHouse(e.target.value)} placeholder="e.g. D/94" style={box} autoComplete="off" />
      <label style={lab} htmlFor="gv-landmark">Landmark (optional)</label>
      <input id="gv-landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Near Rupali Society" style={box} autoComplete="off" />
      <p style={{ fontSize: 13, margin: '10px 0', color: '#0F172A' }}>{full || 'Address not found. Drag the pin or search your area.'}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        {onAdjustPin && <button type="button" onClick={onAdjustPin} style={{ flex: 1, padding: 12, borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#fff', fontWeight: 700 }}>Adjust pin</button>}
        <button type="button" disabled={!full} onClick={() => onConfirm({ lat: pos && pos.lat, lon: pos && pos.lon, accuracy: pos && pos.accuracy, house: house.trim(), landmark: landmark.trim(), address: full })} style={{ flex: 2, padding: 12, borderRadius: 10, border: 0, background: '#0F172A', color: '#fff', fontWeight: 800, opacity: full ? 1 : 0.5 }}>Confirm pickup</button>
      </div>
    </section>
  );
}
