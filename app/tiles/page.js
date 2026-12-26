'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { GOLD } from './lib';
import TileSearch from './TileSearch';
import ShowroomsSlide from './ShowroomsSlide';
import Showroom3D from './Showroom3D';
import { normSize } from './itemUtils';

export default function TilesHomePage() {
  const [factories, setFactories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeFactory, setActiveFactory] = useState(null);
  const [jumpDesign, setJumpDesign] = useState('');
  const [jumpSize, setJumpSize] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      supabase.from('tile_factories').select('*').order('verified', { ascending: false }).limit(2000),
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').limit(5000),
    ]).then(([fRes, pRes]) => {
      if (!alive) return;
      if (Array.isArray(fRes.data)) setFactories(fRes.data);
      if (Array.isArray(pRes.data)) setProducts(pRes.data);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const handleSearchOpen = (factory, product) => {
    if (!factory) return;
    setJumpDesign(product ? (product.design_code || '') : '');
    setJumpSize(product ? normSize(product) : '');
    setActiveFactory(factory);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0e0c09', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ padding: '14px 12px 8px', textAlign: 'center', borderBottom: '1px solid #262016' }}>
        <div style={{ fontSize: 11, letterSpacing: 1.5, color: GOLD, fontWeight: 800 }}>MORBI CERAMIC CLUSTER • 1,200+ FACTORIES</div>
        <h1 style={{ margin: '4px 0 8px', fontSize: 20, fontWeight: 900, color: '#fff' }}>Govind Live 3D Ceramic Showrooms</h1>
        <TileSearch factories={factories} products={products} onOpen={handleSearchOpen} />
      </div>

      <ShowroomsSlide
        factories={factories}
        onOpenShowroom={(fac) => {
          setJumpDesign('');
          setJumpSize('');
          setActiveFactory(fac);
        }}
      />

      {activeFactory && (
        <Showroom3D
          factory={activeFactory}
          initialDesignCode={jumpDesign}
          initialSize={jumpSize}
          onClose={() => {
            setActiveFactory(null);
            setJumpDesign('');
            setJumpSize('');
          }}
        />
      )}
    </div>
  );
}
