'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function FuelGoldBox({ userPhone, onSelectFuel }) {
  const [openFuel, setOpenFuel] = useState(false);
  const [fuel, setFuel] = useState('Petrol');
  const [ltr, setLtr] = useState('2 Litre');

  return (
    <div style={{ marginTop: 10 }}>
      <div onClick={() => setOpenFuel(!openFuel)} style={{ background: 'linear-gradient(135deg,#EA580C,#9A3412)', color: '#fff', padding: '13px 10px', borderRadius: 14, border: '2px solid #FACC15', textAlign: 'center' }}>
        <b style={{ fontSize: 15, display: 'block' }}>⛽ ONLINE PETROL &amp; DIESEL PUMP</b>
        <span style={{ fontSize: 10, color: '#FEF08A' }}>24×7 Emergency Road Rescue &amp; Home Fuel Delivery (PESO Certified) →</span>
      </div>
      {openFuel ? (
        <div style={{ background: '#FFF7ED', border: '1.5px solid #EA580C', borderRadius: 12, padding: 10, marginTop: 8, fontSize: 12 }}>
          <b>⛽ Select Fuel &amp; Quantity:</b>
          <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '6px 0' }}>
            <select value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ padding: 8, borderRadius: 8 }}><option value="Petrol">⛽ Petrol</option><option value="Diesel">🚛 Diesel</option><option value="CNG / EV">⚡ CNG / EV Assist</option></select>
            <select value={ltr} onChange={(e) => setLtr(e.target.value)} style={{ padding: 8, borderRadius: 8 }}><option value="1 Litre">1 Litre (Emergency)</option><option value="2 Litre">2 Litre</option><option value="5 Litre">5 Litre</option><option value="20 Litre Bulk">20 Litre (Generator/Farm)</option></select>
          </p>
          <span onClick={() => { if (onSelectFuel) onSelectFuel('Petrol'); }} style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', fontWeight: 'bold', marginBottom: 5 }}>🔍 Find Nearby Licensed Petrol Pumps</span>
          <a href={'https://wa.me' + encodeURIComponent('Emergency Fuel Order: ' + fuel + ' - ' + ltr)} target="_blank" style={{ display: 'block', padding: 8, background: '#111', color: '#FACC15', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>🚨 Instant 24×7 Road Fuel SOS ({fuel} {ltr}) →</a>
        </div>
      ) : null}
    </div>
  );
}

function DeshiDadaSvg() {
  return (
    <svg width="28" height="28" viewBox="0 0 64 64">
      <ellipse cx="30" cy="10" rx="13" ry="7" fill="#F97316" />
      <path d="M18 11 Q30 16 42 11" stroke="#FACC15" strokeWidth="2.5" fill="none" />
      <circle cx="30" cy="19" r="7.5" fill="#FDBA74" />
      <path d="M24 21 Q30 25 36 21" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M20 27 L40 27 L42 40 L18 40 Z" fill="#FFFFFF" />
      <path d="M21 40 L29 40 L28 57 L20 57 Z" fill="#F1F5F9" />
      <path d="M31 40 L39 40 L40 57 L32 57 Z" fill="#F1F5F9" />
      <line x1="48" y1="12" x2="48" y2="51" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
      <path d="M41 49 L55 49 L53 60 L43 60 Z" fill="#E2E8F0" />
    </svg>
  );
}

export function FloatingGoldOrb({ userPhone }) {
  const [open, setOpen] = useState(false);
  const [utr, setUtr] = useState('');
  const [plan, setPlan] = useState('Monthly Gold ₹999 (35 Free Deliveries)');

  const upi = 'paytm.s4p7cwf@pty';
  const amt = plan.includes('7999') ? 7999 : 999;
  const payLink = `upi://pay?pa=${upi}&pn=GOVIND.SHOP&am=${amt}&cu=INR&tn=${encodeURIComponent(plan)}`;

  async function saveGold(e) {
    e.preventDefault();
    const ph = userPhone || prompt('Enter 10-Digit Mobile Number:');
    if (!ph) return;
    await supabase.from('user_profiles').upsert({ phone: ph, area_text: plan + ' (UTR:' + utr + ')' });
    alert('👑 Congratulations! ' + plan + ' Activated!');
    setOpen(false);
    setUtr('');
  }

  return (
    <>
      <a href="/farmer" style={{ position: 'fixed', left: 12, bottom: 112, width: 62, height: 62, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, #15803D, #052E16)', border: '3px solid #FACC15', boxShadow: '0 6px 18px rgba(0,0,0,0.45), 0 0 0 2px #16A34A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 95, textDecoration: 'none' }}>
        <DeshiDadaSvg />
        <b style={{ fontSize: 8.5, color: '#FACC15', letterSpacing: 0.4, marginTop: 1 }}>FARMER</b>
      </a>
      <div onClick={() => setOpen(true)} style={{ position: 'fixed', right: 12, bottom: 112, width: 58, height: 58, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, #27272A, #09090B)', border: '3px solid #FACC15', boxShadow: '0 6px 18px rgba(0,0,0,0.45), 0 0 0 2px #B45309', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 95, cursor: 'pointer' }}>
        <span style={{ fontSize: 17, lineHeight: 1 }}>👑</span>
        <b style={{ fontSize: 9, color: '#FACC15', letterSpacing: 0.6, marginTop: 2 }}>GOLD</b>
      </div>
      {open ? (
        <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', zIndex: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={saveGold} style={{ width: '100%', maxWidth: 400, background: '#111', color: '#FACC15', border: '2.5px solid #FACC15', borderRadius: 18, padding: 16, fontSize: 12 }}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}>
              <b style={{ fontSize: 15 }}>👑 GOVIND GOLD FREE DELIVERY</b>
              <span onClick={() => setOpen(false)} style={{ background: '#27272A', color: '#fff', padding: '2px 8px', borderRadius: 8 }}>✕</span>
            </p>
            <p style={{ color: '#FEF9C3', fontSize: 11, margin: '0 0 10px' }}>Daily 1 + 5 Extra = <b>35 Free Deliveries/Mo</b> • Priority 24×7 Petrol Rescue!</p>
            <select value={plan} onChange={(e) => setPlan(e.target.value)} style={{ width: '100%', padding: 9, borderRadius: 8, marginBottom: 8, fontWeight: 'bold' }}>
              <option value="Monthly Gold ₹999 (35 Free Deliveries)">👑 Monthly Gold — ₹999 / Mo (35 Free Deliveries)</option>
              <option value="Yearly Gold ₹7999 (425 Free Deliveries)">💎 Yearly VIP Gold — ₹7,999 / Yr (425 Free Deliveries)</option>
            </select>
            <a href={payLink} style={{ display: 'block', padding: 10, background: '#FACC15', color: '#111', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 8 }}>📲 Pay ₹{amt} via Paytm ({upi}) →</a>
            <input placeholder="Enter 12-Digit Paytm UTR No *" value={utr} onChange={(e) => setUtr(e.target.value)} required style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #FACC15', marginBottom: 8, boxSizing: 'border-box' }} />
            <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Activate Gold Pass Now</button>
          </form>
        </div>
      ) : null}
    </>
  );
}
