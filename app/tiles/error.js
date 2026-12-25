'use client';

export default function TilesError({ error, reset }) {
  return (
    <div style={{ padding: 20, fontFamily: 'system-ui, sans-serif', background: '#14110c', color: '#fff', minHeight: '100vh' }}>
      <h3 style={{ color: '#d4a84b', margin: '0 0 8px' }}>Showroom Debug Info</h3>
      <p style={{ fontSize: 13, background: '#262117', padding: 12, borderRadius: 10, wordBreak: 'break-word' }}>
        {String(error?.message || error || 'Unknown error')}
      </p>
      <button type="button" onClick={() => reset()} style={{ padding: '10px 18px', borderRadius: 10, border: 0, background: '#d4a84b', color: '#111', fontWeight: 800 }}>
        Try Again
      </button>
    </div>
  );
}
