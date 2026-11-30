'use client';
export default function SideDrawer({ open, onClose, title, items }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 250, background: '#fff', height: '100%', padding: 16, boxShadow: '2px 0 12px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E5E7EB', paddingBottom: 10, marginBottom: 12 }}>
          <strong style={{ fontSize: 16 }}>🎲 {title}</strong>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 18 }}>✕</button>
        </div>
        {items.map((it, idx) => (
          it.href ? (
            <a key={idx} href={it.href} style={{ display: 'block', padding: '10px 8px', color: '#1F2937', textDecoration: 'none', fontWeight: 'bold', fontSize: 13, borderRadius: 8 }}>{it.icon} {it.label}</a>
          ) : (
            <button key={idx} onClick={() => { it.onClick(); onClose(); }} style={{ width: '100%', textAlign: 'left', padding: '10px 8px', background: 'none', border: 'none', color: '#1F2937', fontWeight: 'bold', fontSize: 13, borderRadius: 8 }}>{it.icon} {it.label}</button>
          )
        ))}
      </div>
    </div>
  );
}
