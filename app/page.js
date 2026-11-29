'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const [lang, setLang] = useState('gu');
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => {
    async function loadData() {
      const { data: cityData } = await supabase.from('cities').select('*').eq('is_active', true);
      const { data: catData } = await supabase.from('categories').select('*');
      if (cityData) setCities(cityData);
      if (catData) setCategories(catData);
    }
    loadData();
  }, []);

  const isGu = lang === 'gu';

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#FFFBEB', paddingBottom: '40px' }}>
      {/* ઉપરનો હેડર ભાગ */}
      <header style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottomLeftRadius: '20px', borderBottomRightRadius: '20px', boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* પીળા પાસા જેવું 3D ચિહ્ન */}
          <div style={{ width: '44px', height: '44px', background: 'linear-gradient(145deg, #FDE047, #EAB308)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '3px 3px 0px #92400E', border: '2px solid #FEF08A' }}>
            🎲
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '800', letterSpacing: '0.5px' }}>
              {isGu ? 'ગોવિંદ (Govind)' : 'Govind Platform'}
            </h1>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.9 }}>
              {isGu ? 'આપણું શહેર, આપણી દુકાન' : 'Local Shops & Trusted Services'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setLang(isGu ? 'en' : 'gu')}
          style={{ backgroundColor: 'white', color: '#B45309', border: 'none', padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
        >
          {isGu ? 'English' : 'ગુજરાતી'}
        </button>
      </header>

      <main style={{ padding: '16px' }}>
        {/* શહેર પસંદ કરો */}
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '16px', border: '1px solid #FDE68A' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#92400E', fontSize: '15px' }}>
            📍 {isGu ? 'તમારું શહેર અને વિસ્તાર પસંદ કરો:' : 'Select Your City & Area:'}
          </label>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #F59E0B', fontSize: '15px', backgroundColor: '#FFFBEB', fontWeight: '600' }}
          >
            <option value="">{isGu ? '-- બધા શહેરો (All India) --' : '-- All Cities (All India) --'}</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {isGu ? `${c.city_name_gu} - ${c.area_name_gu || ''}` : `${c.city_name_en} - ${c.area_name_en || ''}`}
              </option>
            ))}
          </select>
        </div>

        {/* મુખ્ય શ્રેણીઓ */}
        <h2 style={{ fontSize: '17px', color: '#78350F', marginBottom: '10px' }}>
          🗂️ {isGu ? 'શ્રેણીઓ (Categories)' : 'Browse Categories'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
          {categories.map((cat) => (
            <div key={cat.id} style={{ backgroundColor: 'white', padding: '14px', borderRadius: '14px', border: '1px solid #FCD34D', boxShadow: '0 2px 6px rgba(0,0,0,0.04)', textAlign: 'center' }}>
              <div style={{ fontSize: '26px', marginBottom: '6px' }}>{cat.type === 'service' ? '🛠️' : '🛍️'}</div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#1F2937' }}>
                {isGu ? cat.name_gu : cat.name_en}
              </div>
            </div>
          ))}
        </div>

        {/* વેપારી, ડિલિવરી અને સંચાલક વિભાગ */}
        <div style={{ backgroundColor: '#FEF3C7', padding: '16px', borderRadius: '16px', border: '1px dashed #F59E0B' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#92400E' }}>
            🚀 {isGu ? 'ગોવિંદ બ્રાન્ડ સાથે જોડાઓ' : 'Join Govind Network'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <a href="/vendor" style={{ display: 'block', backgroundColor: '#D97706', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px' }}>
              🏪 {isGu ? 'વેપારી લૉગિન / દુકાન બનાવો' : 'Vendor Login / Create Shop'}
            </a>
            <a href="/admin" style={{ display: 'block', backgroundColor: '#1F2937', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
              ⚙️ {isGu ? 'મુખ્ય સંચાલક (Admin Panel)' : 'Super Admin Panel'}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
