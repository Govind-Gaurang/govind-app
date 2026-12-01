'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function VendorReg({ cfg, cats, onDone, onMsg }) {
  const [f, setF] = useState({ name: '', cat: '', sub: 'Buy New', extra: [], gender: 'Male', lic: '', gst: '', phone: '', pin: '', area: '', scope: 'pincode', aadhaar: '', pan: '', utr: '', ref: '' });
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('ref');
    if (r) setF((p) => ({ ...p, ref: r.toUpperCase() }));
  }, []);

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };
  const isCer = /ceramic|tiles|sanitary|industries|marble/i.test(f.cat);
  const isBank = /bank|mitra|aeps|csp|finance|loan/i.test(f.cat);
  const baseFee = isCer ? Number(cfg.ceramic_fee || 9999) : isBank ? 999 : Number(cfg.shop_fee || 499);
  const fee = baseFee + f.extra.length * Number(cfg.extra_cat_fee || 199);
  const needLic = isBank || /doctor|clinic|medical|pharmacy|lab|lawyer|ca|food|restaurant|cab|taxi/i.test(f.cat);

  async function save(e) {
    e.preventDefault();
    const lic = f.lic.trim().toUpperCase(), gst = f.gst.trim().toUpperCase();
    if (lic && (await supabase.from('shops').select('id').eq('license_no', lic).maybeSingle()).data) return onMsg('❌ Bank ID / License already exists!');
    if (gst && (await supabase.from('shops').select('id').eq('gst_no', gst).maybeSingle()).data) return onMsg('❌ GST already exists!');
    const { data, error } = await supabase.from('shops').insert([{ shop_name_en: f.name, shop_name_gu: f.name, category_name: f.cat, sub_type: f.sub, extra_categories: f.extra.join(', '), gender: f.gender, license_no: lic || null, gst_no: gst || null, delivery_scope: f.scope, whatsapp_number: f.phone, pincode: f.pin, area_text: f.area, aadhaar_no: f.aadhaar, pan_no: f.pan, reg_fee: fee, payment_utr: f.utr, ref_code: f.ref.trim().toUpperCase() || null, status: 'pending' }]).select().single();
    if (error) onMsg(error.message); else onDone(data, f.phone);
  }

  return (
    <form onSubmit={save}>
      {f.ref && <p style={{ background: '#DCFCE7', color: '#166534', padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}>🤝 Partner Referral Code Applied: {f.ref}</p>}
      <input placeholder={isBank ? 'Bank & Agent Name *' : 'Shop / Factory / Parlour Name *'} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required style={inp} />
      <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} required style={inp}><option value="">-- Category (Shop ₹499 | Bank ₹999 | Ceramic ₹9999) * --</option>{cats.map((c) => <option key={c.id} value={c.name_en}>{c.icon} {c.name_en}</option>)}</select>
      <select value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })} style={inp}><option value="Buy New">🆕 Buy New / New Account</option><option value="Repairing">🛠️ Repairing / Cash-AEPS</option><option value="Parts">⚙️ Parts / Loan</option><option value="Rental">🔄 Rental</option></select>
      <select onChange={(e) => e.target.value && !f.extra.includes(e.target.value) && setF({ ...f, extra: [...f.extra, e.target.value] })} style={inp}><option value="">+ Extra Category (+₹{cfg.extra_cat_fee})</option>{cats.map((c) => <option key={c.id} value={c.name_en}>{c.name_en}</option>)}</select>
      {needLic && <input placeholder={isBank ? 'Official Bank Employee ID / BC Code *' : 'Unique License No *'} value={f.lic} onChange={(e) => setF({ ...f, lic: e.target.value })} required style={inp} />}
      <input placeholder="15-Digit GSTIN (Optional)" value={f.gst} onChange={(e) => setF({ ...f, gst: e.target.value })} style={inp} />
      <input type="tel" placeholder="10-Digit Mobile / WhatsApp *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
      <input placeholder="6-Digit Pincode *" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} required style={inp} />
      <input placeholder="Area, City *" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} required style={inp} />
      <input placeholder="12-Digit Aadhaar *" value={f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: e.target.value })} required style={inp} />
      <input placeholder="10-Digit PAN *" value={f.pan} onChange={(e) => setF({ ...f, pan: e.target.value })} required style={inp} />
      <input placeholder="Referral / Head Code (Optional, e.g. PGVCL01)" value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} style={inp} />
      <p style={{ background: '#FEF9C3', padding: 8, borderRadius: 8, fontSize: 12 }}><b>Plan Fee: ₹{fee}</b> • UPI: <b>{cfg.upi_id}</b></p>
      <input placeholder="Payment UTR / Ref No *" value={f.utr} onChange={(e) => setF({ ...f, utr: e.target.value })} required style={inp} />
      <button type="submit" style={{ width: '100%', padding: 11, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Submit Registration</button>
    </form>
  );
}
