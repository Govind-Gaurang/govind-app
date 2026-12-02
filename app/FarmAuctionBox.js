'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function FarmAuctionBox() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ name: '', phone: '', pin: '', crop: 'Cotton', qty: '', base: '' });

  useEffect(() => { load(); }, []);
  async function load() {
    const { data } = await supabase.from('farm_auctions').select('*').order('created_at', { ascending: false });
    if (data) setList(data);
  }

  async function addLot(e) {
    e.preventDefault();
    await supabase.from('farm_auctions').insert([{ farmer_name: f.name, farmer_phone: f.phone, village_pin: f.pin, crop_name: f.crop, qty_mann: Number(f.qty), base_price: Number(f.base), top_bid: Number(f.base) }]);
    setF({ name: '', phone: '', pin: '', crop: 'Cotton', qty: '', base: '' });
    alert('✅ Crop Lot Listed!');
    load();
  }

  async function placeBid(it) {
    const trader = prompt('Trader / Exporter Name & Mobile:');
    if (!trader) return;
    const amt = Number(prompt(`New Bid ₹ — Top ₹${it.top_bid}:`));
    if (!amt || amt <= Number(it.top_bid)) return alert('❌ Must be higher!');
    await supabase.from('farm_auctions').update({ top_bid: amt, top_trader: trader, bid_count: Number(it.bid_count || 0) + 1 }).eq('id', it.id);
    alert('🔨 Bid Placed: ₹' + amt);
    load();
  }

  const inp = { width: '100%', padding: 8, marginBottom: 6, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <div>
      <form onSubmit={addLot} style={{ background: '#fff', border: '1.5px solid #16A34A', padding: 10, borderRadius: 12, marginBottom: 10 }}>
        <b>👨‍🌾 List Crop for Live Trader Bidding</b>
        <input placeholder="Farmer Name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required style={{ ...inp, marginTop: 6 }} />
        <input type="tel" placeholder="Mobile *" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required style={inp} />
        <input placeholder="Crop (Cotton, Groundnut, Wheat) *" value={f.crop} onChange={(e) => setF({ ...f, crop: e.target.value })} required style={inp} />
        <input placeholder="Village & Pincode *" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} required style={inp} />
        <input type="number" placeholder="Quantity *" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} required style={inp} />
        <input type="number" placeholder="Base Price ₹ *" value={f.base} onChange={(e) => setF({ ...f, base: e.target.value })} required style={inp} />
        <button type="submit" style={{ width: '100%', padding: 9, background: '#15803D', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>📢 Start Auction</button>
      </form>
      {list.map((it) => (
        <div key={it.id} style={{ background: '#fff', border: '1.5px solid #FACC15', padding: 9, borderRadius: 10, marginBottom: 7, fontSize: 12 }}>
          <b>{it.crop_name}</b> • {it.qty_mann} Units • 📍 {it.village_pin}<br />
          🏆 Top Bid: <b>₹{it.top_bid}</b> ({it.top_trader}) • Bids: {it.bid_count}
          <span onClick={() => placeBid(it)} style={{ display: 'block', marginTop: 5, padding: 7, background: '#111', color: '#FACC15', borderRadius: 7, textAlign: 'center', fontWeight: 'bold' }}>🔨 Place Bid →</span>
        </div>
      ))}
    </div>
  );
}
