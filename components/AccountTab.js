'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ProfileBox } from './AuthBox';

export default function AccountTab({ userPhone, prof, setProf, orders, reload, onLogin }) {
  const [edit, setEdit] = useState(false);
  return (
    <div>
      <div style={{ background: '#fff', padding: 14, borderRadius: 14, marginBottom: 10, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong>Hey, {prof.full_name || userPhone || 'Guest'}</strong>
          <div style={{ fontSize: 12, color: '#666' }}>📍 {prof.address || 'No address'} • 💰 Wallet: ₹{Number(prof.wallet_balance || 0).toFixed(2)}</div>
        </div>
        {userPhone ? <button onClick={() => setEdit(!edit)} style={{ background: '#FEF9C3', border: 'none', padding: '6px 10px', borderRadius: 12, fontWeight: 'bold', fontSize: 12 }}>Edit</button> : <button onClick={onLogin} style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 12, fontSize: 12 }}>Login</button>}
      </div>
      {edit && userPhone && <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEdit(false); reload(); }} />}
      <div style={{ background: '#fff', padding: 12, borderRadius: 14 }}>
        <strong>📦 Order History ({orders.length})</strong>
        {orders.map((o) => (
          <div key={o.id} style={{ marginTop: 8, padding: 8, background: '#F8FAFC', borderRadius: 8, fontSize: 12 }}>
            <strong>{o.item_title}</strong> • ₹{o.price} • {o.status} • PIN: <b>{o.delivery_pin}</b>
            {o.delivery_boy_phone && <div>🛵 {o.delivery_boy_name} (<a href={`tel:${o.delivery_boy_phone}`}>📞 Call</a>)</div>}
            {o.status === 'Order Placed' && <button onClick={async () => { await supabase.from('orders').update({ status: 'Cancelled' }).eq('id', o.id); reload(); }} style={{ marginTop: 4, background: '#FEE2E2', color: '#DC2626', border: 'none', padding: '3px 8px', borderRadius: 6, fontSize: 11 }}>❌ Cancel</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
