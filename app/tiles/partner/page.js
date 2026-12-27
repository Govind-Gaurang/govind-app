'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { SIZES, FINISHES, SHADES, shortSize, packingFor } from '../../../lib/tiles/specs';
import { jitsiUrl } from '../LiveVideoHelpModal';
import PdfImporter from './PdfImporter';

const CLUSTERS = [
  { id: 'NH_8A', label: '8A National Highway, Morbi' },
  { id: 'JETPAR_ROAD', label: 'Jetpar Road, Morbi' },
  { id: 'LAKHDHIRPUR_ROAD', label: 'Lakhdhirpur Road, Morbi' },
  { id: 'RAFALESHWAR', label: 'Rafaleshwar, Morbi' },
  { id: 'THANGADH', label: 'Thangadh Sanitaryware Hub' },
];

const TABS = [
  ['pdf', 'PDF Importer'],
  ['catalog', 'Catalog & Rates'],
  ['leads', 'Dealer Leads & Live Video'],
  ['orders', 'Direct Orders'],
];

const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 13.5, boxSizing: 'border-box', marginTop: 4 };
const btn = { width: '100%', padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer' };
const mini = { padding: 6, marginTop: 1, width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 };
const miniLb = { fontSize: 10, color: C.sub, display: 'block' };

function matchSizeLabel(p) {
  const list = Array.isArray(SIZES) ? SIZES : [];
  if (p.size_label && list.indexOf(p.size_label) >= 0) return p.size_label;
  const code = String(p.size_code || '').trim();
  const byShort = list.find((s) => shortSize(s) === code);
  return byShort || p.size_label || code || list[0] || '';
}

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
    if (!fac || !fac.id) return;
    const [pRes, lRes] = await Promise.all([
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100),
    ]);
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = Array.isArray(p.tile_skus) && p.tile_skus[0] ? p.tile_skus[0] : {};
        const size = matchSizeLabel(p);
        const pack = packingFor(size);
        return {
          ...p,
          _skuId: sku.id || null,
          _code: p.design_code || '',
          _size: size,
          _finish: p.finish || '',
          _rate: sku.price_per_box_inr || sku.price_inr || 650,
          _stock: sku.stock_boxes !== undefined && sku.stock_boxes !== null ? sku.stock_boxes : 500,
          _shade: p.grade || 'S1',
          _pcs: sku.pcs_per_box || pack.pcs_per_box,
          _sqft: sku.sqft_per_box || pack.sqft_per_box,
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
      const r = await fetch('/api/tiles/partner/factory?phone=' + clean);
      const d = await r.json();
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(d.factory || null);
      setOrders(d.orders || []);
      if (d.factory) await loadExtras(d.factory);
    } catch (e) {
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

  const setField = (id, k, v) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const setSize = (id, size) => {
    const pack = packingFor(size);
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, _size: size, _pcs: pack.pcs_per_box, _sqft: pack.sqft_per_box } : x)));
  };

  async function reUpdateTile(p) {
    setSavingId(p.id);
    try {
      const inr = Number(p._rate) || 0;
      const usd = Number((inr / 84.5).toFixed(2));
      const stock = Number(p._stock) || 0;
      const pcs = Number(p._pcs) || 0;
      const sqft = Number(p._sqft) || 0;
      if (!(pcs > 0) || !(sqft > 0)) {
        setMsg('Pieces/Box and Sq.Ft/Box are required for ' + p.design_code + '.');
        setSavingId('');
        return;
      }
      const pr = await supabase.from('tile_products').update({
        design_code: p._code,
        size_code: shortSize(p._size),
        size_label: p._size,
        finish: p._finish,
        grade: p._shade || 'S1',
      }).eq('id', p.id);
      if (pr.error) throw pr.error;
      const skuRow = { price_per_box_inr: inr, price_inr: inr, price_usd: usd, stock_boxes: stock, pcs_per_box: pcs, sqft_per_box: sqft };
      let res;
      if (p._skuId) {
        res = await supabase.from('tile_skus').update(skuRow).eq('id', p._skuId);
        if (res.error && /pcs_per_box|sqft_per_box/i.test(String(res.error.message || ''))) {
          const slim = { ...skuRow }; delete slim.pcs_per_box; delete slim.sqft_per_box;
          res = await supabase.from('tile_skus').update(slim).eq('id', p._skuId);
        }
      } else {
        const row = { ...skuRow, product_id: p.id, sku_code: p._code + '-' + (p._shade || 'S1') };
        res = await supabase.from('tile_skus').insert(row);
        if (res.error && /pcs_per_box|sqft_per_box/i.test(String(res.error.message || ''))) {
          const slim = { ...row }; delete slim.pcs_per_box; delete slim.sqft_per_box;
          res = await supabase.from('tile_skus').insert(slim);
        }
      }
      if (res && res.error) throw res.error;
      setMsg('Updated ' + p._code + ': INR ' + inr + '/box, ' + pcs + ' pcs/box, ' + sqft + ' sq.ft/box, Shade ' + p._shade + ', Stock ' + stock + ' boxes.');
      setTimeout(() => setMsg(''), 5000);
    } catch (e) {
      setMsg('Update failed: ' + ((e && e.message) || 'please try again.'));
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
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>3D Showroom</a>
      </div>

      {!factory ? (
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, border: '1px solid ' + C.line }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 15.5 }}>1. Login or Register Morbi Unit</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="tel" inputMode="numeric" placeholder="Owner 10-digit Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inp, marginTop: 0 }} />
            <button type="button" onClick={() => loadFactory(phone)} disabled={busy} style={{ padding: '0 16px', borderRadius: 10, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, whiteSpace: 'nowrap' }}>
              {busy ? '...' : 'Login'}
            </button>
          </div>

          {allFactories.length > 0 && (
            <div style={{ marginBottom: 14, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px dashed #94a3b8' }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>Concierge Quick-Select Factory (Govind admin team uploads on behalf of any Morbi factory):</div>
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
            <button type="submit" disabled={busy} style={btn}>{busy ? 'Saving...' : 'Register Morbi Factory / Showroom'}</button>
          </form>
        </div>
      ) : (
        <>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <b style={{ fontSize: 15.5, color: '#FACC15' }}>{factory.business_name || factory.name}</b>
              <button type="button" onClick={() => setFactory(null)} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #64748b', background: 'none', color: '#cbd5e1', fontSize: 11 }}>Switch Unit</button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.address} | {products.length} Designs Live</p>
          </div>

          {liveCalls.length > 0 && (
            <div style={{ padding: 10, marginBottom: 10, background: '#fee2e2', border: '1.5px solid #ef4444', borderRadius: 12 }}>
              <div style={{ color: '#b91c1c', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>Live Video Call Waiting ({liveCalls.length})</div>
              {liveCalls.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, fontSize: 12.5, gap: 8 }}>
                  <span>{c.buyer_name || 'Buyer'} inspecting {c.design_code || 'tiles'}</span>
                  <a href={jitsiUrl(factory.id, c.session_id)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}>Join Live Video Call</a>
                </div>
              ))}
            </div>
          )}

          {msg && <div style={{ padding: 10, marginBottom: 10, background: '#dcfce7', border: '1px solid #16a34a', borderRadius: 10, color: '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
            {TABS.map((t) => {
              const k = t[0];
              const count = k === 'catalog' ? products.length : k === 'leads' ? leads.length : k === 'orders' ? orders.length : null;
              return (
                <button key={k} type="button" onClick={() => setTab(k)}
                  style={{ padding: '10px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 12, background: tab === k ? C.red : '#fff', color: tab === k ? '#fff' : C.ink }}>
                  {t[1]}{count !== null ? ' (' + count + ')' : ''}
                </button>
              );
            })}
          </div>

          {tab === 'pdf' && <PdfImporter factoryId={factory.id} onPublished={() => loadExtras(factory)} />}
          {tab === 'catalog' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>Update Rate, Ready Stock, Shade and Pieces/Box in 5 seconds. Changing a tile size does not move it to another showroom rack; use the PDF Importer to publish into a different size rack.</p>
              {products.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No designs uploaded yet. Use the PDF Importer tab.</p> : products.map((p) => {
                const img = Array.isArray(p.tile_media) && p.tile_media[0] ? (p.tile_media[0].image_url || p.tile_media[0].url) : '';
                return (
                  <div key={p.id} style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid ' + C.line }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 58, height: 58, borderRadius: 8, background: '#e2e8f0', backgroundImage: img ? 'url(' + img + ')' : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={miniLb}>Design Code</span>
                        <input style={{ ...mini, fontWeight: 800 }} value={p._code} onChange={(e) => setField(p.id, '_code', e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                      <div>
                        <span style={miniLb}>Size</span>
                        <select style={mini} value={p._size} onChange={(e) => setSize(p.id, e.target.value)}>
                          {SIZES.concat(SIZES.indexOf(p._size) < 0 && p._size ? [p._size] : []).map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <span style={miniLb}>Finish</span>
                        <select style={mini} value={p._finish} onChange={(e) => setField(p.id, '_finish', e.target.value)}>
                          {FINISHES.concat(FINISHES.indexOf(p._finish) < 0 && p._finish ? [p._finish] : []).map((f) => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                      <div><span style={miniLb}>Pieces / Box</span><input style={mini} type="number" value={p._pcs} onChange={(e) => setField(p.id, '_pcs', e.target.value)} /></div>
                      <div><span style={miniLb}>Sq.Ft / Box</span><input style={mini} type="number" step="0.01" value={p._sqft} onChange={(e) => setField(p.id, '_sqft', e.target.value)} /></div>
                      <div>
                        <span style={miniLb}>Shade</span>
                        <input style={mini} list={'shades-' + p.id} value={p._shade} onChange={(e) => setField(p.id, '_shade', e.target.value)} />
                        <datalist id={'shades-' + p.id}>{SHADES.map((s) => <option key={s} value={s} />)}</datalist>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6, alignItems: 'end' }}>
                      <div><span style={miniLb}>Rate / Box (INR)</span><input style={mini} type="number" value={p._rate} onChange={(e) => setField(p.id, '_rate', e.target.value)} /></div>
                      <div><span style={miniLb}>Ready Stock (Box)</span><input style={mini} type="number" value={p._stock} onChange={(e) => setField(p.id, '_stock', e.target.value)} /></div>
                      <button type="button" disabled={savingId === p.id} onClick={() => reUpdateTile(p)} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 12 }}>
                        {savingId === p.id ? '...' : 'Update'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'leads' && (
            <div style={{ display: 'grid', gap: 8 }}>
              {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No dealer/buyer views recorded yet.</p> : leads.map((l) => {
                const ph = String(l.buyer_phone || '').replace(/\D/g, '').slice(-10);
                const boxes = Number(l.calculated_boxes) || 0;
                return (
                  <div key={l.id} style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid ' + (l.action_type === 'live_call_request' ? '#ef4444' : C.line) }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}>
                      <b>{l.buyer_name || 'Dealer / Buyer'}</b>
                      <span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                      Tile: {l.design_code || l.product_name || '-'} ({l.size_key || '-'} mm){boxes ? ' | ' + boxes + ' Boxes (about ' + Math.round((boxes * 27) / 10) / 100 + ' Ton)' : ''}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      {l.action_type === 'live_call_request' ? (
                        <a href={jitsiUrl(factory.id, l.session_id)} target="_blank" rel="noreferrer" style={{ padding: '7px 11px', borderRadius: 8, background: '#dc2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>Join Live Video Call</a>
                      ) : null}
                      {ph ? (
                        <a href={'tel:+91' + ph} style={{ padding: '7px 11px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>Call Buyer ({ph})</a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>No direct factory orders yet.</p> : orders.map((o) => (
                <div key={o.id} style={{ background: '#fff', borderRadius: 14, padding: 14, border: '1px solid ' + C.line }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <b>{o.buyer_name} ({o.buyer_type})</b>
                    <span style={{ color: C.green, fontWeight: 900 }}>INR {Number(o.total_inr).toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: 12.5 }}>{o.boxes} Boxes | {o.total_tonnes} Ton | {o.drop_address}</p>
                  <a href={'tel:+91' + o.buyer_phone} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>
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
