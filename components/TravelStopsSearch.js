'use client';
import { useState } from 'react';

const STOPS = [
  'Ahmedabad - Geeta Mandir Bus Stand (Gujarat)',
  'Ahmedabad - Paldi / Nehrunagar (Gujarat)',
  'Ahmedabad Airport (AMD) - Gujarat',
  'Mumbai - Dadar / Borivali Bus Stop (Maharashtra)',
  'Mumbai Airport (BOM) - Maharashtra',
  'Bhavnagar - ST Central Bus Stand (Gujarat)',
  'Bhavnagar - Nari Chokdi / Kaliyabid (Gujarat)',
  'Surat - Kamrej / Adajan Bus Stop (Gujarat)',
  'Rajkot - Gondal Chokdi / Green Land (Gujarat)',
  'Vadodara - Central Bus Depot (Gujarat)',
  'Delhi - Kashmiri Gate / Airport (DEL)',
  'Kolkata / Calcutta (CCU) - West Bengal',
  'Dubai (DXB) - UAE',
  'London Heathrow (LHR) - UK'
];

export default function TravelStopsSearch({ mode, from, setFrom, to, setTo }) {
  const [focus, setFocus] = useState('');
  const [list, setList] = useState([]);

  async function onType(val, field) {
    if (field === 'from') setFrom(val); else setTo(val);
    setFocus(field);
    const q = val.trim().toLowerCase().replace('ahem', 'ahmedabad').replace('kalkata', 'kolkata');
    if (q.length < 2) return setList([]);
    const local = STOPS.filter((s) => s.toLowerCase().includes(q));
    setList(local);
    try {
      const res = await (await fetch('https://komoot.io' + encodeURIComponent(q) + '&limit=5')).json();
      const apiNames = (res.features || []).map((f) => [f.properties.name, f.properties.city, f.properties.state].filter(Boolean).join(', '));
      setList([...new Set([...local, ...apiNames])].slice(0, 7));
    } catch {}
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: mode === 'HOTEL' ? '1fr' : '1fr 1fr', gap: 6 }}>
        <input placeholder={mode === 'HOTEL' ? 'City / Area (Mumbai, Ahmedabad...) *' : 'From (Mum, Ahm, Bhav...) *'} value={from} onChange={(e) => onType(e.target.value, 'from')} style={inp} />
        {mode !== 'HOTEL' && <input placeholder="To (Geeta Mandir, Airport...) *" value={to} onChange={(e) => onType(e.target.value, 'to')} style={inp} />}
      </div>
      {list.length > 0 && (
        <div style={{ background: '#F8FAFC', border: '1.5px solid #2563EB', borderRadius: 9, marginBottom: 7, maxHeight: 145, overflowY: 'auto' }}>
          {list.map((s) => (
            <div key={s} onClick={() => { if (focus === 'from') setFrom(s); else setTo(s); setList([]); }} style={{ padding: '7px 9px', borderBottom: '1px solid #E2E8F0', fontSize: 11, cursor: 'pointer', fontWeight: 'bold' }}>📍 {s}</div>
          ))}
        </div>
      )}
    </>
  );
}
