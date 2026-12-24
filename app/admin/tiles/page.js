'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function AdminTiles() {
  const [f, setF] = useState(null);

  useEffect(() => {
    supabase.from('tile_factories').select('id, name, business_name, is_live').eq('is_featured', true).limit(1).maybeSingle()
      .then(({ data }) => setF(data));
  }, []);

  const toggle = async () => {
    if (!f) return;
    const next = !f.is_live;
    const { error } = await supabase.from('tile_factories').update({ is_live: next }).eq('id', f.id);
    if (!error) setF({ ...f, is_live: next });
    else alert(error.message);
  };

  if (!f) return <p style={{ padding: 20, fontFamily: 'system-ui' }}>Loading Govind Mega Showroom…</p>;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 20, fontFamily: 'system-ui' }}>
      <a href="/tiles" style={{ display: 'inline-block', marginBottom: 12, fontWeight: 700, textDecoration: 'none', color: '#111' }}>← Back to Morbi Tiles</a>
      <h2 style={{ margin: '0 0 12px' }}>{f.name || f.business_name}</h2>
      <button type="button" onClick={toggle}
        style={{ width: '100%', padding: '16px 24px', fontSize: 17, fontWeight: 800, border: 'none', borderRadius: 14, color: '#fff', background: f.is_live ? '#dc2626' : '#64748b', cursor: 'pointer' }}>
        {f.is_live ? '● LIVE — Tap to set CLOSED' : '● CLOSED — Tap to go LIVE'}
      </button>
    </div>
  );
}
