'use client';

import { C } from '../../lib/tiles/theme';

export default function KindToggle({ kind, setKind }) {
  const btn = (k) => ({
    flex: 1,
    padding: '10px 0',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: 0.4,
    background: kind === k ? C.red : 'transparent',
    color: kind === k ? C.white : C.sub,
    borderRadius: 10
  });

  return (
    <div style={{ display: 'flex', gap: 4, margin: '6px 12px', padding: 4, background: '#EDEDED', borderRadius: 13 }}>
      <button type="button" style={btn('tiles')} onClick={() => setKind('tiles')}>🧱 TILES</button>
      <button type="button" style={btn('sanitary')} onClick={() => setKind('sanitary')}>🚽 SANITARYWARE</button>
    </div>
  );
}
