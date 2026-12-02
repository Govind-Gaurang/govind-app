'use client';
import { useState } from 'react';

export default function ExamDeskModal({ open, onClose, onFindCafe }) {
  const [exam, setExam] = useState('Police Constable / PSI');
  const [mode, setMode] = useState('Online WhatsApp Form Filling (₹99)');
  const [sizedUrl, setSizedUrl] = useState('');

  if (!open) return null;

  function resizeImg(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 200;
      c.height = 230;
      c.getContext('2d').drawImage(img, 0, 0, 200, 230);
      setSizedUrl(c.toDataURL('image/jpeg', 0.65));
    };
    img.src = URL.createObjectURL(f);
  }

  const waMsg = encodeURIComponent(`Govt Exam Form Help:\nExam: ${exam}\nService: ${mode}`);

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', zIndex: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, background: '#fff', border: '2.5px solid #4F46E5', borderRadius: 18, padding: 14, fontSize: 12, maxHeight: '90vh', overflowY: 'auto' }}>
        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}>
          <b style={{ fontSize: 15, color: '#312E81' }}>🎓 GOVT EXAM &amp; CYBER CAFE DESK</b>
          <span onClick={onClose} style={{ background: '#E2E8F0', padding: '2px 8px', borderRadius: 8, fontWeight: 'bold' }}>✕</span>
        </p>
        <div style={{ background: '#EEF2FF', padding: 10, borderRadius: 12, marginBottom: 10 }}>
          <b>📝 Book Expert Form Filling (Zero Rejection):</b>
          <select value={exam} onChange={(e) => setExam(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, margin: '6px 0' }}>
            <option>Police Constable / PSI (OJAS)</option>
            <option>GPSC / GSSSB Clerk / Talati</option>
            <option>TAT / TET / Vidyasahayak</option>
            <option>SSC / Railway / IBPS Bank</option>
            <option>College Admission / Scholarship / PAN / Passport</option>
          </select>
          <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, marginBottom: 8 }}>
            <option>Online WhatsApp Form Filling (₹99)</option>
            <option>Home Visit Agent + Biometric (₹199)</option>
            <option>Admit Card + Result Print Delivery (₹49)</option>
          </select>
          <a href={'https://wa.me' + waMsg} target="_blank" style={{ display: 'block', padding: 9, background: '#4F46E5', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold', marginBottom: 6 }}>📲 Send Docs &amp; Book Form Expert →</a>
          <span onClick={() => { onClose(); if (onFindCafe) onFindCafe('Cyber Cafe'); }} style={{ display: 'block', padding: 8, background: '#16A34A', color: '#fff', borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>🔍 Find Nearby Cyber Cafe in My Pincode</span>
        </div>
        <div style={{ background: '#FEF9C3', border: '1px solid #EAB308', padding: 10, borderRadius: 12 }}>
          <b>🖼️ FREE Auto Photo/Sign Resizer (OJAS 20KB-50KB):</b>
          <input type="file" accept="image/*" onChange={resizeImg} style={{ display: 'block', marginTop: 6, fontSize: 11 }} />
          {sizedUrl ? (
            <p style={{ margin: '8px 0 0', textAlign: 'center' }}>
              <img src={sizedUrl} alt="Resized" style={{ width: 70, height: 80, border: '1px solid #111', borderRadius: 6 }} /><br />
              <a href={sizedUrl} download="ojas-photo-30kb.jpg" style={{ display: 'inline-block', marginTop: 4, padding: '5px 10px', background: '#111', color: '#FACC15', borderRadius: 6, textDecoration: 'none', fontWeight: 'bold', fontSize: 11 }}>⬇️ Download Ready Photo (Under 50KB)</a>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
