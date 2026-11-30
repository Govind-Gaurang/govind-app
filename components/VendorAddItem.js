'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function VendorAddItem({ shopId, count, onAdded }) {
  const [item, setItem] = useState({ title: '', unit: '', price: '', mrp: '', img: '' });
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        const scale = Math.min(400 / img.width, 1);
        c.width = img.width * scale; c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        setItem((p) => ({ ...p, img: c.toDataURL('image/jpeg', 0.7) }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function add(e) {
    e.preventDefault();
    const title = item.unit ? `${item.title} (${item.unit})` : item.title;
    const { data, error } = await supabase.from('listings').insert([{ shop_id: shopId, title_en: title, title_gu: title, price: Number(item.price), mrp: Number(item.mrp || item.price), image_url: item.img, in_stock: true }]).select().single();
    if (!error) { setItem({ title: '', unit: '', price: '', mrp: '', img: '' }); onAdded(data); }
  }

  return (
    <form onSubmit={add} style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
      <h4 style={{ margin: '0 0 8px' }}>+ Add Menu Item / Service ({count})</h4>
      <input placeholder="Item / Service Name (e.g. Vadapav / AC Repair) *" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} required style={inp} />
      <input placeholder="Pack / Duration (e.g. 500g / 1 Plate / 45 Mins)" value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })} style={inp} />
      <input type="number" placeholder="Offer Price ₹ *" value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} required style={inp} />
      <input type="number" placeholder="MRP ₹" value={item.mrp} onChange={(e) => setItem({ ...item, mrp: e.target.value })} style={inp} />
      <label style={{ display: 'block', background: '#FEF9C3', padding: 9, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 12, marginBottom: 7 }}>📸 Select Photo from Phone Gallery<input type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} /></label>
      {item.img && <img src={item.img} alt="" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', marginBottom: 7 }} />}
      <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save Item</button>
    </form>
  );
}
