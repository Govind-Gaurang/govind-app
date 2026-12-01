'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ProfileBox } from './AuthBox';

export default function UserZone({ tab, userPhone, prof, setProf, orders, reload, onLogin, onHome }) {
  const [edit, setEdit] = useState(false);

  async function changeAddr(o) {
    const na = prompt('Enter New Delivery Address (House, Area, City, Pincode):', o.address || '');
    if (!na || !na.trim()) return;
    await supabase.from('orders').update({ address: na.trim() }).eq('id', o.id);
    alert('✅ Delivery Address Updated Successfully!');
    reload();
  }

  async function claimRefund(o) {
    const issue = prompt('Write issue (e.g. Ordered 5kg potatoes, received 2kg):');
    if (!issue) return;
    const amt = Number(prompt('Enter refund amount ₹ (Max ₹' + o.price + '):'));
    if (!amt || amt <= 0 || amt > Number(o.price)) return alert('❌ Invalid refund amount!');
    await supabase.from('orders').update({ status: 'Refunded ₹' + amt, dispute_note: issue }).eq('id', o.id);
    const nw = Number((Number(prof.wallet_balance || 0) + amt).toFixed(2));
    await supabase.from('user_profiles').upsert({ phone: userPhone, wallet_balance: nw });
    setProf({ ...prof, wallet_balance: nw });
    alert('✅ ₹' + amt + ' Instant Refund credited to your Govind Wallet!');
    reload();
  }

  if (tab === 'cart') {
    return (
      <p style={{ margin: 12, background: '#fff', padding: 16, borderRadius: 12, textAlign: 'center' }}>
        🛒 Cart is empty.<br />
        <span onClick={onHome} style={{ display: 'inline-block', marginTop: 8, padding: '8px 14px', background: '#16A34A', color: '#fff', borderRadius: 8 }}>Explore Stores</span>
      </p>
    );
  }

  return (
    <section style={{ padding: 12 }}>
      <p style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
        <b>{prof.full_name || userPhone || 'Guest'}</b> • Wallet: <b>₹{Number(prof.wallet_balance || 0).toFixed(2)}</b>
        {userPhone ? <span onClick={() => setEdit(!edit)} style={{ float: 'right', color: '#2563EB', fontWeight: 'bold' }}>Edit</span> : <span onClick={onLogin} style={{ float: 'right', color: '#16A34A', fontWeight: 'bold' }}>Login</span>}
      </p>
      {edit && userPhone ? <ProfileBox phone={userPhone} prof={prof} setProf={setProf} onSaved={() => { setEdit(false); reload(); }} /> : null}
      <h4 style={{ margin: '10px 0 6px' }}>📦 My Orders, Address &amp; Refund ({orders.length})</h4>
      {orders.map((o) => (
        <div key={o.id} style={{ background: '#fff', padding: 10, borderRadius: 10, marginBottom: 6, fontSize: 12, border: '1px solid #E5E7EB' }}>
          <b>{o.item_title}</b> • ₹{o.price} • <b>{o.status}</b> • PIN: <b>{o.delivery_pin}</b>
          <p style={{ margin: '4px 0', color: '#334155', fontSize: 11 }}>📍 {o.address}</p>
          {o.dispute_note ? <p style={{ margin: '2px 0', color: '#DC2626', fontSize: 11 }}>Note: {o.dispute_note}</p> : null}
          <p style={{ display: 'flex', gap: 6, margin: '6px 0 0' }}>
            {o.status !== 'Delivered' && !String(o.status).startsWith('Refunded') ? (
              <span onClick={() => changeAddr(o)} style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', padding: '5px 8px', borderRadius: 6, fontSize: 11, fontWeight: 'bold' }}>📍 Change Address</span>
            ) : null}
            {!String(o.status).startsWith('Refunded') ? (
              <span onClick={() => claimRefund(o)} style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', padding: '5px 8px', borderRadius: 6, fontSize: 11, fontWeight: 'bold' }}>⚠️ Return / Missing Refund</span>
            ) : null}
          </p>
        </div>
      ))}
    </section>
  );
}
