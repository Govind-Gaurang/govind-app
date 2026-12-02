'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function VendorReg({ cfg, cats, onDone, onMsg }) {
  const [f, setF] = useState({ name: '', cat: '', sub: 'Buy New', extra: [], gender: 'Male', lic: '', gst: '', phone: '', pin: '', area: '', aadhaar: '', pan: '', utr: '', ref: '', photo: '' });
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('ref');
    if (r) setF((p) => ({ ...p, ref: r.toUpperCase() }));
  }, []);

  function pickPhoto(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setF((p) => ({ ...p, photo: String(reader.result || '') }));
    reader.readAsDataURL(file);
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const isCer = /ceramic|tiles|sanitary|industries|marble/i.test(f.cat);
  const isBank = /bank|mitra|aeps|csp|finance|loan/i.test(f.cat);
  const isFuel = /petrol|diesel|fuel|pump|cng/i.test(f.cat);
  const fee = (isCer ? Number(cfg.ceramic_fee || 9999) : isFuel ? 1999 : isBank ? 999 : Number(cfg.shop_fee || 499)) + f.extra.length * Number(cfg.extra_cat_fee || 199);
  const needLic = isBank || isFuel || /doctor|clinic|medical|pharmacy|lab|lawyer|ca|food|restaurant|cab|taxi|electrician|plumber/i.test(f.cat);
  const upiId = cfg.upi_id || 'paytm.s4p7cwf@pty';
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('GOVIND.SHOP')}&am=${fee}&cu=INR&tn=${encodeURIComponent('GOVIND.SHOP Fee')}`;
  const qrImg = `https://qrserver.com{encodeURIComponent(upiLink)}`;

  async function save(e) {
    e.preventDefault();
    if (needLic && !f.photo) return onMsg('❌ Please upload Live Agent/Manager Photo for verification!');
    const lic = f.lic.trim().toUpperCase(), gst = f.gst.trim().toUpperCase();
    if (lic && (await supabase.from('shops').select('id').eq('license_no', lic).maybeSingle()).data) return onMsg('❌ License / PESO / Bank ID already exists!');
    if (gst && (await supabase.from('shops').select('id').eq('gst_no', gst).maybeSingle()).data) return onMsg('❌ GST already exists!');
    const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + f.pin.slice(-3);
    const { data, error } = await supabase.from('shops').insert([{ shop_name_en: f.name, shop_name_gu: f.name, slug, category_name: f.cat, sub_type: f.sub, extra_categories: f.extra.join(', '), gender: f.gender, license_no: lic || null, gst_no: gst || null, whatsapp_number: f.phone, pincode: f.pin, area_text: f.area, aadhaar_no: f.aadhaar, pan_no: f.pan, reg_fee: fee, payment_utr: f.utr, ref_code: f.ref.trim().toUpperCase() || null, agent_photo: f.photo || null, status: 'pending' }]).select().single();
    if (error) onMsg(error.message); else onDone(data, f.phone);
  }

  return (
    <form onSubmit={save}>
      {f.ref ? <p style={{ background: '#DCFCE7', color: '#166534', padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>🤝 Head Code: {f.ref}</p> : null}
      <input placeholder={isFuel ? 'Petrol Pump Name (e.g. Shreeji IOCL Pump) *' : isBank ? 'Bank & Agent Name *' : 'Shop / Doctor / Parlour Name *'} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required style={inp} />
      <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} required style={inp}><option value="">-- Category (Shop ₹499 | Bank ₹999 | Pump ₹1999 | Ceramic ₹9999) * --</option>{cats.map((c) => <option key={c.id} value={c.name_en}>{c.icon} {c.name_en}</option>)}</select>
      {needLic ? (
        <div style={{ background: '#EFF6FF', border: '1.5px solid #2563EB', padding: 9, borderRadius: 8, marginBottom: 7 }}>
          <b style={{ fontSize: 11, color: '#1E3A8A', display: 'block', marginBottom: 4 }}>📸 Live Manager / Agent Photo (Mandatory) *</b>
          <input type="file" accept="image/*" capture="user" onChange={pickPhoto} required style={{ fontSize: 12 }} />
          {f.photo ? <img src={f.photo} alt="Agent" style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', marginTop: 6, border: '2px solid #16A34A' }} /> : null}
        </div>
      ) : null}
      {needLic ? <input placeholder={isFuel ? 'PESO / Oil Company Dealer License No *' : 'Official License / Bank ID *'} value={f.lic} onChange={(e) => setF({ ...f, lic: e.target.value })} required style={inp} /> : null}
      <input placeholder="15-Digit GSTIN (Optional)" value={f.gst} onChange={(e) => setF({ ...f, gst: e.target.value })} style={inp} />
      <input type="tel" placeholder="10-Digit Mobile / WhatsApp *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
      <input placeholder="6-Digit Pincode *" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} required style={inp} />
      <input placeholder="Area, City *" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} required style={inp} />
      <input placeholder="12-Digit Aadhaar *" value={f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: e.target.value })} required style={inp} />
      <input placeholder="10-Digit PAN *" value={f.pan} onChange={(e) => setF({ ...f, pan: e.target.value })} required style={inp} />
      <input placeholder="Head Referral Code (Optional)" value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} style={inp} />
      <div style={{ background: '#FEF9C3', border: '1.5px solid #EAB308', padding: 10, borderRadius: 10, marginBottom: 8, fontSize: 12, textAlign: 'center' }}>
        <b>GOVIND.SHOP • Plan Fee: ₹{fee}</b><br />
        <img src={qrImg} alt="GOVIND.SHOP QR" style={{ width: 140, height: 140, margin: '8px auto', display: 'block', borderRadius: 8, border: '2px solid #002970' }} />
        <small>UPI: <b>{upiId}</b></small>
        <a href={upiLink} style={{ display: 'block', marginTop: 6, padding: 9, background: '#002970', color: '#fff', borderRadius: 8, textAlign: 'center', textDecoration: 'none', fontWeight: 'bold' }}>📲 Pay ₹{fee} to GOVIND.SHOP →</a>
      </div>
      <input placeholder="Enter 12-Digit Paytm / UPI UTR No *" value={f.utr} onChange={(e) => setF({ ...f, utr: e.target.value })} required style={inp} />
      <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit KYC &amp; Registration</button>
    </form>
  );
}
