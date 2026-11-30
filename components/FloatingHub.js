'use client';
export default function FloatingHub({ isCer, onCer, wallet, onEarn, onSos }) {
  const btn = { borderRadius: 16, padding: '9px 4px', fontWeight: 900, fontSize: 11, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' };
  return (
    <div style={{ position: 'fixed', bottom: 56, left: 0, right: 0, maxWidth: 480, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, padding: '6px 10px', zIndex: 45 }}>
      <button onClick={onCer} style={{ ...btn, background: isCer ? '#FACC15' : '#1E293B', color: isCer ? '#111' : '#FACC15', border: '2px solid #FACC15' }}>🧱 Ceramic & Ind.</button>
      <button onClick={onEarn} style={{ ...btn, background: '#16A34A', color: '#fff', border: '2px solid #fff' }}>🎬 Earn ₹{Number(wallet || 0).toFixed(2)}</button>
      <button onClick={onSos} style={{ ...btn, background: '#DC2626', color: '#fff', border: '2px solid #fff' }}>🚨 Emergency</button>
    </div>
  );
}
