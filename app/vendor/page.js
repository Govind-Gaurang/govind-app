'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function VendorPage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityId, setCityId] = useState('');
  const [cities, setCities] = useState([]);
  const [shop, setShop] = useState(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [listings, setListings] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUser(data.user);
        loadShop(data.user.id);
      }
    });
    supabase.from('cities').select('*').eq('is_active', true).then(({ data }) => {
      if (data) setCities(data);
    });
  }, []);

  async function loadShop(userId) {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', userId).single();
    if (data) {
      setShop(data);
      const { data: items } = await supabase.from('listings').select('*').eq('shop_id', data.id);
      if (items) setListings(items);
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    setMsg('Please wait...');
    const res = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (res.error) setMsg(res.error.message);
    else if (res.data?.user) {
      setUser(res.data.user);
      loadShop(res.data.user.id);
      setMsg('');
    }
  }

  async function createShop(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('shops').insert([{
      owner_id: user.id,
      shop_name_en: shopName,
      shop_name_gu: shopName,
      whatsapp_number: phone,
      city_id: cityId || null,
      status: 'pending'
    }]).select().single();
    if (error) setMsg(error.message);
    else setShop(data);
  }

  async function addItem(e) {
    e.preventDefault();
    const { data, error } = await supabase.from('listings').insert([{
      shop_id: shop.id,
      title_en: itemTitle,
      title_gu: itemTitle,
      price: Number(itemPrice)
    }]).select().single();
    if (error) setMsg(error.message);
    else {
      setListings([...listings, data]);
      setItemTitle('');
      setItemPrice('');
    }
  }

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#B45309', fontWeight: 'bold' }}>← Home</a>
        <h1 style={{ margin: 0, fontSize: '18px', color: '#78350F' }}>🏪 Govind Vendor Portal</h1>
        {user && <button onClick={() => { supabase.auth.signOut(); setUser(null); }} style={{ fontSize: '12px', padding: '4px 8px' }}>Logout</button>}
      </div>

      {msg && <p style={{ backgroundColor: '#FEF3C7', padding: '10px', borderRadius: '8px', color: '#92400E', fontSize: '14px' }}>{msg}</p>}

      {!user ? (
        <form onSubmit={handleAuth} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ marginTop: 0, fontSize: '17px' }}>{isSignUp ? 'Create Vendor Account' : 'Vendor Login'}</h2>
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px', marginBottom: '14px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#D97706', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '15px' }}>
            {isSignUp ? 'Register Now' : 'Login'}
          </button>
          <p onClick={() => setIsSignUp(!isSignUp)} style={{ textAlign: 'center', color: '#B45309', marginTop: '14px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>
            {isSignUp ? 'Already have an account? Login' : 'New Vendor? Register Here'}
          </p>
        </form>
      ) : !shop ? (
        <form onSubmit={createShop} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ marginTop: 0, fontSize: '17px' }}>Setup Your Shop</h2>
          <input type="text" placeholder="Shop / Business Name" value={shopName} onChange={(e) => setShopName(e.target.value)} required style={{ width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <input type="tel" placeholder="WhatsApp Number (e.g. 9876543210)" value={phone} onChange={(e) => setPhone(e.target.value)} required style={{ width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
          <select value={cityId} onChange={(e) => setCityId(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '14px', borderRadius: '8px', border: '1px solid #D1D5DB' }}>
            <option value="">-- Select City --</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.city_name_en} - {c.area_name_en}</option>)}
          </select>
          <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#16A34A', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '15px' }}>
            Save Shop Profile
          </button>
        </form>
      ) : (
        <div>
          <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px', border: '1px solid #FDE68A' }}>
            <h2 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>{shop.shop_name_en}</h2>
            <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#4B5563' }}>Status: <strong>{shop.status.toUpperCase()}</strong></p>
            <div style={{ backgroundColor: '#FEF3C7', padding: '10px', borderRadius: '8px', fontSize: '13px', wordBreak: 'break-all' }}>
              🔗 Public Shop Link:<br />
              <strong>https://vercel.app{shop.id}</strong>
            </div>
          </div>

          <form onSubmit={addItem} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px' }}>+ Add Product / Service</h3>
            <input type="text" placeholder="Item or Service Name" value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
            <input type="number" placeholder="Price in ₹ (INR)" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} required style={{ width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', boxSizing: 'border-box' }} />
            <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#D97706', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
              Add to Shop
            </button>
          </form>

          <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px' }}>Your Listed Items ({listings.length})</h3>
            {listings.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
                <span>{item.title_en}</span>
                <strong>₹{item.price}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
