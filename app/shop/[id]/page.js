'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

export default function ShopPublicPage({ params }) {
  const shopId = params.id;
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orderItem, setOrderItem] = useState(null);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddr, setCustAddr] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (shopId) loadShopData();
  }, [shopId]);

  async function loadShopData() {
    const { data: s } = await supabase.from('shops').select('*').eq('id', shopId).single();
    const { data: it } = await supabase.from('listings').select('*').eq('shop_id', shopId);
    const { data: rv } = await supabase.from('reviews').select('*').eq('shop_id', shopId).order('created_at', { ascending: false });
    if (s) setShop(s);
    if (it) setItems(it);
    if (rv) setReviews(rv);
  }

  async function placeOrder(e) {
    e.preventDefault();
    const { error } = await supabase.from('orders').insert([{
      shop_id: shopId,
      customer_name: custName,
      customer_phone: custPhone,
      customer_address: custAddr,
      item_title: orderItem.title_en,
      price: orderItem.price,
      status: 'Pending'
    }]);
    if (error) setMsg(error.message);
    else {
      setMsg('✅ Order Placed Successfully! Vendor will assign a Delivery Boy soon.');
      setOrderItem(null);
      setCustName('');
      setCustPhone('');
      setCustAddr('');
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    const { error } = await supabase.from('reviews').insert([{
      shop_id: shopId,
      customer_name: custName || 'Customer',
      rating: Number(rating),
      comment
    }]);
    if (!error) {
      setComment('');
      setMsg('⭐ Thank you for your review!');
      loadShopData();
    }
  }

  if (!shop) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading Shop...</div>;

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', padding: '16px', paddingBottom: '50px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#B45309', fontWeight: 'bold' }}>← All Shops</a>
        <a href="tel:9327335649" style={{ backgroundColor: '#16A34A', color: 'white', padding: '6px 12px', borderRadius: '20px', textDecoration: 'none', fontSize: '12px', fontWeight: 'bold' }}>
          📞 Help: 9327335649
        </a>
      </div>

      <div style={{ backgroundColor: 'white', padding: '18px', borderRadius: '16px', marginBottom: '16px', border: '1px solid #FDE68A' }}>
        <h1 style={{ margin: '0 0 6px 0', fontSize: '20px', color: '#78350F' }}>🏪 {shop.shop_name_en}</h1>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#4B5563' }}>📞 Vendor Contact: {shop.whatsapp_number}</p>
        <a href={`https://wa.me{shop.whatsapp_number}`} target="_blank" style={{ display: 'inline-block', backgroundColor: '#25D366', color: 'white', padding: '8px 14px', borderRadius: '10px', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>
          💬 Chat on WhatsApp
        </a>
      </div>

      {msg && <p style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '12px', borderRadius: '10px', fontWeight: 'bold' }}>{msg}</p>}

      {orderItem && (
        <form onSubmit={placeOrder} style={{ backgroundColor: '#FEF3C7', padding: '16px', borderRadius: '16px', marginBottom: '16px', border: '2px solid #F59E0B' }}>
          <h3 style={{ marginTop: 0 }}>🛒 Order: {orderItem.title_en} (₹{orderItem.price})</h3>
          <input type="text" placeholder="Your Full Name" value={custName} onChange={(e) => setCustName(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <input type="tel" placeholder="Your Mobile Number" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <input type="text" placeholder="Full Delivery Address" value={custAddr} onChange={(e) => setCustAddr(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#D97706', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Confirm Order (COD)</button>
            <button type="button" onClick={() => setOrderItem(null)} style={{ padding: '10px', backgroundColor: '#9CA3AF', color: 'white', border: 'none', borderRadius: '8px' }}>Cancel</button>
          </div>
        </form>
      )}

      <h2 style={{ fontSize: '17px', color: '#78350F' }}>🛍️ Products & Services ({items.length})</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        {items.map((item) => (
          <div key={item.id} style={{ backgroundColor: 'white', padding: '14px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '15px' }}>{item.title_en}</div>
              <div style={{ color: '#16A34A', fontWeight: 'bold', marginTop: '4px' }}>₹{item.price}</div>
            </div>
            <button onClick={() => setOrderItem(item)} style={{ backgroundColor: '#D97706', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '10px', fontWeight: 'bold' }}>
              Order Now
            </button>
          </div>
        ))}
      </div>

      <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px' }}>
        <h3 style={{ marginTop: 0 }}>⭐ Customer Reviews ({reviews.length})</h3>
        <form onSubmit={submitReview} style={{ marginBottom: '16px' }}>
          <input type="text" placeholder="Your Name" value={custName} onChange={(e) => setCustName(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <select value={rating} onChange={(e) => setRating(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB' }}>
            <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
            <option value="4">⭐⭐⭐⭐ (4 - Good)</option>
            <option value="3">⭐⭐⭐ (3 - Average)</option>
            <option value="2">⭐⭐ (2 - Poor)</option>
            <option value="1">⭐ (1 - Bad)</option>
          </select>
          <input type="text" placeholder="Write your review..." value={comment} onChange={(e) => setComment(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#1F2937', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Submit Review</button>
        </form>

        {reviews.map((r) => (
          <div key={r.id} style={{ padding: '8px 0', borderTop: '1px solid #F3F4F6' }}>
            <strong>{r.customer_name}</strong> {'⭐'.repeat(r.rating)}
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#4B5563' }}>{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
