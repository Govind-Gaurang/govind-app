'use client';

import { useEffect, useState } from 'react';
import { C, CLUSTERS, ZONES } from '../../../lib/tiles/theme';
import PdfImporter from './PdfImporter';
import ProductForm from './ProductForm';
import RackBuilder from './RackBuilder';

const inp = { width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 13.5, boxSizing: 'border-box', marginTop: 4 };
const btn = { width: '100%', padding: 13, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer' };

export default function PartnerPortalPage() {
  const [phone, setPhone] = useState('');
  const [factory, setFactory] = useState(null);
  const [products, setProducts] = useState([]);
  const [racks, setRacks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('pdf');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('FACTORY');
  const [focus, setFocus] = useState('BOTH');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('govind_partner_phone') || '';
    if (saved) {
      setPhone(saved);
      loadFactory(saved);
    }
  }, []);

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
      setProducts(d.products || []);
      setRacks(d.racks || []);
      setOrders(d.orders || []);
    } catch {
      setMsg('Could not load factory profile.');
    } finally {
      setBusy(false);
    }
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
          gstin: gstin.trim()
        })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Registration failed');
      setFactory(d.factory);
      localStorage.setItem('govind_partner_phone', clean);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main style={{ maxWidth: 520, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red, letterSpacing: 0.6 }}>MORBI CERAMIC PARTNER PORTAL</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 900 }}>Factory &amp; Showroom Upload</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>Buyer View →</a>
      </div>

      {!factory ? (
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, border: `1px solid ${C.line}` }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>1. Login or Register Morbi Unit</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input type="tel" inputMode="numeric" placeholder="Owner 10-digit Mobile *" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inp, marginTop: 0 }} />
            <button type="button" onClick={() => loadFactory(phone)} disabled={busy} style={{ padding: '0 16px', borderRadius: 10, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, whiteSpace: 'nowrap' }}>
              {busy ? '...' : 'Check'}
            </button>
          </div>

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
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 16, color: '#FACC15' }}>{factory.business_name}</b>
              <span style={{ padding: '3px 9px', borderRadius: 99, fontSize: 10.5, fontWeight: 800, background: factory.verify_status === 'VERIFIED' ? C.green : '#334155', color: '#fff' }}>
                {factory.verify_status}
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.address} • {products.length} Designs Live</p>
          </div>

          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {[['pdf', 'PDF Importer'], ['upload', 'Single Upload'], ['racks', `3D Racks (${racks.length})`], ['orders', `Orders (${orders.length})`]].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setTab(k)}
                style={{ flex: 1, padding: '10px 4px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 11.5, background: tab === k ? C.red : '#fff', color: tab === k ? '#fff' : C.ink }}>
                {l}
              </button>
            ))}
          </div>

          {tab === 'pdf' && <PdfImporter factoryId={factory.id} />}
          {tab === 'upload' && <ProductForm factory={factory} zones={ZONES} onSaved={() => loadFactory(phone)} />}
          {tab === 'racks' && <RackBuilder factory={factory} products={products} racks={racks} onSaved={() => loadFactory(phone)} />}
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
