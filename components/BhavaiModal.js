'use client';
import { useState } from 'react';
import InstantQrPay from './InstantQrPay';

export default function BhavaiModal({ title, cfg, onClose }) {
  const [advDate, setAdvDate] = useState('');
  const [pay, setPay] = useState('');
  const [paidDates, setPaidDates] = useState([]);
  const [pass, setPass] = useState(false);

  const ok = pass || (advDate && paidDates.includes(advDate));
  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#090D16', color: '#fff', zIndex: 140, overflowY: 'auto', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ background: '#5B21B6', padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #FACC15' }}>
        <span onClick={onClose} style={{ background: '#FACC15', color: '#111', padding: '5px 10px', borderRadius: 8, fontWeight: 'bold' }}>← Back</span>
        <b style={{ fontSize: 13.5, color: '#FEF08A' }}>🎭 GOVIND KI BHAVAI LIVE</b>
        <span style={{ fontSize: 10, background: '#DC2626', padding: '3px 7px', borderRadius: 6, fontWeight: 'bold' }}>⏰ {cfg.bhavai_time || '08:00 PM'}</span>
      </header>
      <div style={{ padding: 12, fontSize: 12 }}>
        <div style={{ background: '#1E1B4B', border: '1.5px solid #FACC15', borderRadius: 12, padding: 12, textAlign: 'center', marginBottom: 9 }}>
          <b style={{ fontSize: 14, color: '#FACC15', display: 'block' }}>{title}</b>
          <small style={{ color: '#CBD5E1' }}>Live Show Time: <b>{cfg.bhavai_time || '08:00 PM IST'}</b></small>
          <div style={{ background: '#000', borderRadius: 10, padding: 14, marginTop: 8, border: '1px solid #7C3AED' }}>
            {ok ? (
              <>
                <span style={{ background: '#16A34A', padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>✅ TICKET ACTIVE</span><br />
                <b style={{ color: '#FEF08A', display: 'block', marginTop: 6 }}>📺 LIVE STAGE STREAM ({advDate || 'Monthly Pass'})</b>
                {cfg.bhavai_live_url ? <a href={cfg.bhavai_live_url} target="_blank" style={{ display: 'inline-block', marginTop: 7, padding: '8px 14px', background: '#DC2626', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 'bold' }}>▶️ Watch Live Show →</a> : <small style={{ color: '#94A3B8', display: 'block', marginTop: 5 }}>Goes live automatically at {cfg.bhavai_time || '08:00 PM'}!</small>}
              </>
            ) : (
              <><span style={{ fontSize: 24 }}>🔒</span><br /><b>Book Advance Date (₹10) or Monthly Pass (₹149)</b><br /><small style={{ color: '#94A3B8' }}>Unlocks automatically on your booked show date &amp; time!</small></>
            )}
          </div>
        </div>
        <div style={{ background: '#fff', color: '#111', borderRadius: 12, padding: 11 }}>
          <b style={{ color: '#5B21B6', display: 'block', marginBottom: 5 }}>📅 Select Show Date for Advance Booking:</b>
          <input type="date" value={advDate} onChange={(e) => setAdvDate(e.target.value)} style={inp} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
            <button onClick={() => setPay('ticket')} style={{ padding: 9, background: '#111', color: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>🎟️ Book Date (₹10)</button>
            <button onClick={() => setPay('pass')} style={{ padding: 9, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 10.5 }}>👑 Monthly Pass (₹149)</button>
          </div>
          {pay === 'ticket' ? <InstantQrPay amount={10} title={`Bhavai (${advDate || 'Today'})`} onPaid={() => { setPaidDates([...paidDates, advDate || 'today']); setPay(''); }} /> : null}
          {pay === 'pass' ? <InstantQrPay amount={149} title="Bhavai Monthly Pass" onPaid={() => { setPass(true); setPay(''); }} /> : null}
        </div>
      </div>
    </div>
  );
}
