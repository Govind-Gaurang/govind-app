'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function VendorAddItem({ shopId, items, setItems, onMsg }) {
  const [item, setItem] = useState({ title: '', unit: '', price: '', mrp: '', img: '' });
  const [editP, setEditP] = useState({});
  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 8, border: '1px solid #ccc', fontSize: 13, boxSizing: 'border-box' };

  function handlePhoto(e) {
    const file = e.target.files?.;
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
    if (!error) { setItems([...items, data]); setItem({ title: '', unit: '', price: '', mrp: '', img: '' }); onMsg('✅ Item Added!'); }
  }

  return (
    <div>
      <form onSubmit={add} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 12 }}>
        <h4 style={{ margin: '0 0 8px' }}>+ Add New Item / Service</h4>
        <input placeholder="Name (e.g. Toughened Glass / AC Repair) *" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} required style={inp} />
        <input placeholder="Pack / Duration (e.g. 500g / 1 Pc)" value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })} style={inp} />
        <input type="number" placeholder="Offer Price ₹ *" value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} required style={inp} />
        <input type="number" placeholder="MRP ₹" value={item.mrp} onChange={(e) => setItem({ ...item, mrp: e.target.value })} style={inp} />
        <label style={{ display: 'block', background: '#FEF9C3', padding: 9, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 12, marginBottom: 7 }}>📸 Select Photo from Gallery<input type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} /></label>
        {item.img && <img src={item.img} alt="" style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover', marginBottom: 7 }} />}
        <button type="submit" style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Save to Menu</button>
      </form>
      <div style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
        <h4 style={{ margin: '0 0 8px' }}>📋 My Menu & Live Edit ({items.length})</h4>
        {items.map((x) => (
          <div key={x.id} style={{ padding: 8, borderBottom: '1px solid #eee', fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <strong>{x.title_en}</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={async () => { await supabase.from('listings').update({ in_stock: !x.in_stock }).eq('id', x.id); setItems(items.map((i) => (i.id === x.id ? { ...i, in_stock: !x.in_stock } : i))); }} style={{ background: x.in_stock ? '#DCFCE7' : '#FEE2E2', border: 'none', borderRadius: 6, padding: '2px 6px', fontSize: 10 }}>{x.in_stock ? '🟢 In' : '🔴 Out'}</button>
                <button onClick={async () => { await supabase.from('listings').delete().eq('id', x.id); setItems(items.filter((i) => i.id !== x.id)); }} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 6, padding: '2px 6px', fontSize: 10 }}>🗑️</button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input type="number" defaultValue={x.price} onChange={(e) => setEditP({ ...editP, [x.id]: e.target.value })} style={{ ...inp, marginBottom: 0, padding: 6, flex: 1 }} />
              <button onClick={async () => { const p = Number(editP[x.id] ?? x.price); await supabase.from('listings').update({ price: p }).eq('id', x.id); setItems(items.map((i) => (i.id === x.id ? { ...i, price: p } : i))); onMsg(`✅ Updated ₹${p}`); }} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, padding: '0 10px', fontWeight: 'bold' }}>Update ₹</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
