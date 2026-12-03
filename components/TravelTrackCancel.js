'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TravelTrackCancel({ mode }) {
  const [pnr, setPnr] = useState('');
  const [info, setInfo] = useState(null);

  async function checkPnr() {
    if (!pnr.trim()) return;
    const { data } = await supabase.from('travel_bookings').select('*').eq('pnr', pnr.trim().toUpperCase()).maybeSingle();
    if (!data) return alert('❌ PNR not found! Check Ticket ID.');
    setInfo(data);
  }

  async function cancelTicket() {
    if (!info) return;
    await supabase.from('travel_bookings').update({ status: 'CANCELLED (80% Refund Initiated)' }).eq('id', info.id);
    setInfo({ ...info, status: 'CANCELLED (80% Refund Initiated)' });
    alert('✅ Ticket Cancelled! Refund initiated as per policy.');
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 12, padding: 11, fontSize: 12 }}>
      <b>{mode === 'pnr' ? '📍 Live PNR Status & E-Ticket View' : '❌ Cancel Ticket & Instant Refund'}</b>
      <p style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
        <input placeholder="Enter PNR (e.g. GVND-123456)" value={pnr} onChange={(e) => setPnr(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #CBD5E1' }} />
        <button onClick={checkPnr} style={{ padding: '8px 12px', background: '#1E3A8A', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Check</button>
      </p>
      {info ? (
        <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 9, padding: 9 }}>
          <b>PNR: {info.pnr}</b> • <span style={{ color: info.status.includes('CANCEL') ? '#DC2626' : '#16A34A', fontWeight: 'bold' }}>{info.status}</span><br />
          <span>{info.service_name} ({info.route_info})</span><br />
          <small>Pax: {info.pax_name} • Seats: {info.seats_info} • Paid: ₹{info.amount}</small>
          {mode === 'cancel' && !info.status.includes('CANCEL') ? (
            <button onClick={cancelTicket} style={{ display: 'block', width: '100%', marginTop: 7, padding: 8, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>Confirm Cancellation Now →</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
