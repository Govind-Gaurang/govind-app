'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { jitsiUrl } from '../LiveVideoHelpModal';
import PdfImporter from './PdfImporter';

const CLUSTERS = [
  { id: 'NH_8A', label: '8A National Highway, Morbi' },
  { id: 'JETPAR_ROAD', label: 'Jetpar Road, Morbi' },
  { id: 'LAKHDHIRPUR_ROAD', label: 'Lakhdhirpur Road, Morbi' },
  { id: 'RAFALESHWAR', label: 'Rafaleshwar, Morbi' },
  { id: 'THANGADH', label: 'Thangadh Sanitaryware Hub' },
];

const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 13.5, boxSizing: 'border-box', marginTop: 4 };
const btn = { width: '100%', padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer' };

export default function PartnerPortalPage() {
  const [phone, setPhone] = useState('');
  const [factory, setFactory] = useState(null);
  const [allFactories, setAllFactories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tab, setTab] = useState('pdf');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [savingId, setSavingId] = useState('');

  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('FACTORY');
  const [focus, setFocus] = useState('BOTH');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');

  useEffect(() => {
    supabase.from('tile_factories').select('id,business_name,name,owner_phone,address,verify_status').order('business_name').limit(200)
      .then(({ data }) => { if (Array.isArray(data)) setAllFactories(data); });
    const saved = localStorage.getItem('govind_partner_phone') || '';
    if (saved) {
      setPhone(saved);
      loadFactory(saved);
    }
  }, []);

  async function loadExtras(fac) {
    if (!fac?.id) return;
    const [pRes, lRes] = await Promise.all([
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100),
    ]);
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = Array.isArray(p.tile_skus) && p.tile_skus[0] ? p.tile_skus[0] : {};
        return {
          ...p,
          _skuId: sku.id || null,
          _rate: sku.price_per_box_inr || sku.price_inr || 650,
          _stock: sku.stock_boxes !== undefined && sku.stock_boxes !== null ? sku.stock_boxes : 500,
          _shade: p.grade || 'S1',
        };
      }));
    }
    if (Array.isArray(lRes.data)) setLeads(lRes.data);
  }
  async function loadFactory(ph) {
    const clean = String(ph).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(`/api/tiles/partner/factory?phone=${clean}`);
      const d = await r.json();
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(d.factory || null);
      setOrders(d.orders || []);
      if (d.factory) await loadExtras(d.factory);
    } catch {
      setMsg('Could not load factory profile.');
    } finally {
      setBusy(false);
    }
  }

  async function selectExistingFactory(fac) {
    if (!fac) return;
    setFactory(fac);
    setBusy(true);
    await loadExtras(fac);
    setBusy(false);
  }

  async function registerFactory(e) {
    e.preventDefault();
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !bizName.trim() || !address.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/tiles/partner/factory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner_phone: clean,
          business_name: bizName.trim(),
          kind,
          category_focus: focus,
          cluster,
          address: address.trim(),
          gstin: gstin.trim(),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Registration failed');
      setFactory(d.factory);
      localStorage.setItem('govind_partner_phone', clean);
      await loadExtras(d.factory);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function reUpdateTile(p) {
    setSavingId(p.id);
    try {
      const inr = Number(p._rate) || 0;
      const usd = Number((inr / 84.5).toFixed(2));
      const stock = Number(p._stock) || 0;
      await supabase.from('tile_products').update({ grade: p._shade || 'S1' }).eq('id', p.id);
      if (p._skuId) {
        await supabase.from('tile_skus').update({ price_per_box_inr: inr, price_inr: inr, price_usd: usd, stock_boxes: stock }).eq('id', p._skuId);
      } else {
        await supabase.from('tile_skus').insert({ product_id: p.id, sku_code: `${p.design_code}-${p._shade || 'S1'}`, price_per_box_inr: inr, price_inr: inr, price_usd: usd, stock_boxes: stock });
      }
      setMsg(`Updated ${p.design_code}: ₹${inr}/box, Shade ${p._shade}, Stock ${stock} boxes.`);
      setTimeout(() => setMsg(''), 4000);
    } catch {
      setMsg('Update failed. Please try again.');
    }
    setSavingId('');
  }

  const liveCalls = leads.filter((l) => l.action_type === 'live_call_request' && Date.now() - new Date(l.updated_at).getTime() < 30 * 60 * 1000);
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red, letterSpacing: 0.6 }}>MORBI CERAMIC PARTNER PORTAL</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 18.5, fontWeight: 900 }}>Factory &amp; Showroom Studio</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>3D Showroom →</a>
      </div>

      {!factory ? (
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, border: `1px solid ${C.line}` }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 15.5 }}>1. Login or Register Morbi Unit</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="tel" inputMode="numeric" placeholder="Owner 10-digit Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inp, marginTop: 0 }} />
            <button type="button" onClick={() => loadFactory(phone)} disabled={busy} style={{ padding: '0 16px', borderRadius: 10, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, whiteSpace: 'nowrap' }}>
              {busy ? '...' : 'Login'}
            </button>
          </div>

          {allFactories.length > 0 && (
            <div style={{ marginBottom: 14, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px dashed #94a3b8' }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>Quick Select Factory (Concierge / Admin Upload):</div>
              <select style={{ ...inp, marginTop: 0 }} defaultValue="" onChange={(e) => { const f = allFactories.find((x) => String(x.id) === e.target.value); if (f) selectExistingFactory(f); }}>
                <option value="" disabled>Choose Morbi Factory / Showroom...</option>
                {allFactories.map((f) => <option key={f.id} value={f.id}>{f.business_name || f.name}</option>)}
              </select>
            </div>
          )}

          <form onSubmit={registerFactory} style={{ display: 'grid', gap: 10 }}>
            <input required placeholder="Factory / Showroom Name *" value={bizName} onChange={(e) => setBizName(e.target.value)} style={inp} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <select value={kind} onChange={(e) => setKind(e.target.value)} style={inp}>
                <option value="FACTORY">Manufacturing Factory</option>
                <option value="SHOWROOM">Display Showroom</option>
              </select>
              <select value={focus} onChange={(e) => setFocus(e.target.value)} style={inp}>
                <option value="BOTH">Tiles + Sanitaryware</option>
                <option value="TILES">Tiles Only</option>
                <option value="SANITARYWARE">Sanitaryware Only</option>
              </select>
            </div>
            <select value={cluster} onChange={(e) => setCluster(e.target.value)} style={inp}>
              {CLUSTERS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <input required placeholder="Full Morbi Road / Plot Address *" value={address} onChange={(e) => setAddress(e.target.value)} style={inp} />
            <input placeholder="GSTIN (Optional)" value={gstin} onChange={(e) => setGstin(e.target.value)} style={inp} />
            {msg && <p style={{ margin: 0, color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p>}
            <button type="submit" disabled={busy} style={btn}>{busy ? 'Saving…' : 'Register Morbi Factory / Showroom'}</button>
          </form>
        </div>
      ) : (
        <>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <b style={{ fontSize: 15.5, color: '#FACC15' }}>{factory.business_name || factory.name}</b>
              <button type="button" onClick={() => setFactory(null)} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #64748b', background: 'none', color: '#cbd5e1', fontSize: 11 }}>Switch Unit</button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.address} • {products.length} Designs Live</p>
          </div>

          {liveCalls.length > 0 && (
            <div style={{ padding: 10, marginBottom: 10, background: '#fee2e2', border: '1.5px solid #ef4444', borderRadius: 12 }}>
              <div style={{ color: '#b91c1c', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>Live Video Call Waiting ({liveCalls.length})</div>
              {liveCalls.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, fontSize: 12.5 }}>
                  <span>{c.buyer_name || 'Buyer'} inspecting {c.design_code || 'tiles'}</span>
                  <a href={jitsiUrl(factory.id, c.session_id)} target="_blank" rel="noreferrer" style={{ padding: '6px 10px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 800, textDecoration: 'none' }}>Join Call</a>
                </div>
              ))}
            </div>
          )}

          {msg && <div style={{ padding: 10, marginBottom: 10, background: '#dcfce7', border: '1px solid #16a34a', borderRadius: 10, color: '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 5, marginBottom: 12 }}>
            {[['pdf', 'PDF Upload'], ['catalog', `Rates (${products.length})`], ['leads', `Leads (${leads.length})`], ['orders', `Orders (${orders.length})`]].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setTab(k)}
                style={{ padding: '9px 4px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 11.5, background: tab === k ? C.red : '#fff', color: tab === k ? '#fff' : C.ink }}>
                {l}
              </button>
            ))}
          </div>

          {tab === 'pdf' && <PdfImporter factoryId={factory.id} onPublished={() => loadExtras(factory)} />}
          {tab === 'catalog' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {products.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No designs uploaded yet. Use PDF Upload tab.</p> : products.map((p) => {
                const img = Array.isArray(p.tile_media) && p.tile_media[0] ? (p.tile_media[0].image_url || p.tile_media[0].url) : '';
                return (
                  <div key={p.id} style={{ background: '#fff', borderRadius: 12, padding: 10, border: `1px solid ${C.line}`, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ width: 58, height: 58, borderRadius: 8, background: '#e2e8f0', backgroundImage: img ? `url(${img})` : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>{p.design_code} <span style={{ color: C.sub, fontWeight: 600 }}>({p.size_code} • {p.finish})</span></div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5, marginTop: 6 }}>
                        <div><span style={{ fontSize: 10, color: C.sub }}>Rate ₹</span><input style={{ ...inp, padding: 6, marginTop: 1 }} type="number" value={p._rate} onChange={(e) => setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, _rate: e.target.value } : x)))} /></div>
                        <div><span style={{ fontSize: 10, color: C.sub }}>Stock Box</span><input style={{ ...inp, padding: 6, marginTop: 1 }} type="number" value={p._stock} onChange={(e) => setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, _stock: e.target.value } : x)))} /></div>
                        <div><span style={{ fontSize: 10, color: C.sub }}>Shade</span><input style={{ ...inp, padding: 6, marginTop: 1 }} value={p._shade} onChange={(e) => setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, _shade: e.target.value } : x)))} /></div>
                      </div>
                    </div>
                    <button type="button" disabled={savingId === p.id} onClick={() => reUpdateTile(p)} style={{ padding: '10px 10px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 11.5 }}>
                      {savingId === p.id ? '...' : 'Update'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'leads' && (
            <div style={{ display: 'grid', gap: 8 }}>
              {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No dealer/buyer views recorded yet.</p> : leads.map((l) => (
                <div key={l.id} style={{ background: '#fff', borderRadius: 12, padding: 12, border: `1px solid ${C.line}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <b>{l.buyer_name || 'Dealer / Buyer'}</b>
                    <span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span>
                  </div>
                  <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                    Tile: {l.design_code || l.product_name || '-'} ({l.size_key || '-'} mm) {l.calculated_boxes ? `• ${l.calculated_boxes} Boxes` : ''}
                  </div>
                  {l.buyer_phone && (
                    <a href={`tel:+91${String(l.buyer_phone).slice(-10)}`} style={{ display: 'inline-block', marginTop: 6, padding: '6px 10px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>
                      Call Buyer ({l.buyer_phone})
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No direct factory orders yet.</p> : orders.map((o) => (
                <div key={o.id} style={{ background: '#fff', borderRadius: 14, padding: 14, border: `1px solid ${C.line}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <b>{o.buyer_name} ({o.buyer_type})</b>
                    <span style={{ color: C.green, fontWeight: 900 }}>₹{Number(o.total_inr).toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: 12.5 }}>{o.boxes} Boxes • {o.total_tonnes} Ton • {o.drop_address}</p>
                  <a href={`tel:+91${o.buyer_phone}`} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>
                    Call Buyer (+91 {o.buyer_phone})
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
