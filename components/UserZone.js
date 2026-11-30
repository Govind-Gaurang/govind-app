'use client';
import { useState } from 'react';
import { ProfileBox } from './AuthBox';

export default function UserZone({ tab, userPhone, prof, setProf, orders, reload, onLogin, onHome }) {
  const [edit, setEdit] = useState(false);
  if (tab === 'cart') {
    return (
      <p style={{ margin: 12, background: '#fff', padding: 18, borderRadius: 12, textAlign: 'center' }}>
        🛒 Your Cart is empty. <button onClick={onHome} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 8 }}>Browse</button>
      </p>
    );
  }
  return (
    <section style={{ padding: 12 }}>
      <p style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
        <b>{prof.full_name || userPhone || 'Guest'}</b> • ₹{Number(prof.wallet_balance || 0).toFixed(2)}{' '}
        {userPhone ? <button onClick={() => setEdit(!edit)}>Edit</button> : <button onClick={onLogin}>Login</button>}
      </p>
      {edit && userPhone && <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEdit(false); reload(); }} />}
      {orders.map((o) => (
        <p key={o.id} style={{ background: '#fff', padding: 8, borderRadius: 8, fontSize: 12 }}>{o.item_title} • ₹{o.price} • {o.status}</p>
      ))}
    </section>
  );
}
