'use client';

import { useEffect, useState } from 'react';

const CLUSTERS = [
  { id: 'NH_8A', label: '8A National Highway, Morbi' },
  { id: 'JETPAR_ROAD', label: 'Jetpar Road, Morbi' },
  { id: 'LAKHDHIRPUR_ROAD', label: 'Lakhdhirpur Road, Morbi' },
  { id: 'RAFALESHWAR', label: 'Rafaleshwar, Morbi' },
  { id: 'THANGADH', label: 'Thangadh (Sanitary Hub)' },
  { id: 'OTHER', label: 'Other Ceramic Cluster' }
];

const ZONES = [
  { id: 'HALL', label: 'Hall / Living Room' },
  { id: 'WASHROOM', label: 'Washroom & Toilet' },
  { id: 'KITCHEN', label: 'Kitchen' },
  { id: 'STAIRCASE', label: 'Staircase (Step & Riser)' },
  { id: 'PARKING', label: 'Parking & Outdoor' },
  { id: 'ELEVATION', label: 'Exterior Elevation' }
];

const FINISHES = [
  'Glossy', 'High-Glossy', 'Carving', 'Matt', 'Sugar / Satin',
  'Rustic / Punch', 'Colour / Highlighter', 'Wooden', '3D Elevation', 'Full-Body Vitrified'
];

const SANITARY_TYPES = [
  { id: 'ONE_PIECE_CLOSET', label: 'One-Piece Closet' },
  { id: 'WALL_HUNG', label: 'Wall Hung Closet' },
  { id: 'WASH_BASIN_TABLE', label: 'Wash Basin (Table Top)' },
  { id: 'WASH_BASIN_PEDESTAL', label: 'Wash Basin (Pedestal)' },
  { id: 'URINAL', label: 'Urinal' },
  { id: 'CISTERN', label: 'Cistern' }
];

const inp = { width: '100%', padding: 11, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4 };

export default function MorbiPartnerPage() {
  const [phone, setPhone] = useState('');
  const [factory, setFactory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('MANUFACTURER');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');

  const [group, setGroup] = useState('TILES');
  const [zone, setZone] = useState('HALL');
  const [sanType, setSanType] = useState('ONE_PIECE_CLOSET');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('govind_partner_phone') : '';
    if (saved) {
      setPhone(saved);
      checkPartner(saved);
    }
  }, []);

  async function checkPartner(rawPhone) {
    const clean = String(rawPhone || phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      setErr('Please enter a valid 10-digit mobile number.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`/api/tiles/partner?phone=${clean}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to check partner.');
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(d.factory);
      setProducts(d.products || []);
      setLoaded(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function registerFactory(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const r = await fetch('/api/tiles/partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, business_name: bizName, kind, cluster, address, gstin })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Registration failed.');
      setFactory(d.factory);
      setMsg('✅ Factory / Showroom registered! You can now upload designs.');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadProduct(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const fd = new FormData(e.currentTarget);
      fd.set('phone', phone);
      fd.set('product_group', group);
      if (group === 'TILES') fd.set('application_zone', zone);
      else fd.set('sub_type', sanType);

      const r = await fetch('/api/tiles/partner', { method: 'POST', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Upload failed.');
      setMsg('✅ Published live to MORBI TILES & SANITARYWARE showroom!');
      e.currentTarget.reset();
      await checkPartner(phone);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ background: '#0F172A', color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 99, background: '#FACC15', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900 }}>G</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: '#FACC15' }}>MORBI CERAMIC PARTNER</h1>
            <p style={{ margin: 0, fontSize: 11.5, color: '#CBD5E1' }}>by Govind • Factory &amp; Designer Portal</p>
          </div>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 99, background: '#1E293B', color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>View Showroom →</a>
      </header>

      <main style={{ maxWidth: 680, margin: '0 auto', padding: 16 }}>
        {err && <p style={{ background: '#FEF2F2', color: '#B91C1C', padding: 12, borderRadius: 12, fontSize: 13.5, fontWeight: 700 }}>{err}</p>}
        {msg && <p style={{ background: '#DCFCE7', color: '#15803D', padding: 12, borderRadius: 12, fontSize: 13.5, fontWeight: 700 }}>{msg}</p>}

        {!loaded ? (
          <div style={{ background: '#fff', padding: 20, borderRadius: 18, border: '1px solid #E2E8F0' }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>Factory / Designer Login</h2>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: '#64748B' }}>Enter your 10-digit mobile number to manage your Morbi catalog.</p>
            <input type="tel" inputMode="numeric" placeholder="10-digit Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
            <button type="button" disabled={busy} onClick={() => checkPartner(phone)}
              style={{ marginTop: 12, width: '100%', padding: 14, borderRadius: 12, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 900, fontSize: 15 }}>
              {busy ? 'Checking…' : 'Continue →'}
            </button>
          </div>
        ) : !factory ? (
          <form onSubmit={registerFactory} style={{ background: '#fff', padding: 20, borderRadius: 18, border: '1px solid #E2E8F0', display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Register Your Morbi Factory / Showroom</h2>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Factory / Showroom Name *<input required value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="e.g. Shreeji Vitrified Pvt Ltd" style={inp} /></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Business Type
                <select value={kind} onChange={(e) => setKind(e.target.value)} style={inp}>
                  <option value="MANUFACTURER">Manufacturer (Factory)</option>
                  <option value="SHOWROOM">Display Showroom</option>
                  <option value="DEALER">Authorized Dealer</option>
                </select>
              </label>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Morbi Cluster / Road
                <select value={cluster} onChange={(e) => setCluster(e.target.value)} style={inp}>
                  {CLUSTERS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </label>
            </div>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Full Factory Address *<input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Survey No, Road, Morbi - 363642" style={inp} /></label>
            <label style={{ fontSize: 13, fontWeight: 700 }}>GSTIN (Optional)<input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="24AAAAA0000A1Z5" style={inp} /></label>
            <button type="submit" disabled={busy} style={{ padding: 14, borderRadius: 12, border: 0, background: '#D97706', color: '#fff', fontWeight: 900, fontSize: 15 }}>
              {busy ? 'Saving…' : 'Complete Registration →'}
            </button>
          </form>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ background: '#fff', padding: 14, borderRadius: 16, border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b style={{ fontSize: 16 }}>🏭 {factory.business_name}</b>
                <div style={{ fontSize: 12, color: '#64748B' }}>{factory.address} • {factory.owner_phone}</div>
              </div>
              <button type="button" onClick={() => { setLoaded(false); setFactory(null); }} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 12 }}>Switch</button>
            </div>

            <form onSubmit={uploadProduct} style={{ background: '#fff', padding: 18, borderRadius: 18, border: '1px solid #E2E8F0', display: 'grid', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>+ Upload Clean &amp; Cut Design</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {['TILES', 'SANITARYWARE'].map((g) => (
                  <button key={g} type="button" onClick={() => setGroup(g)}
                    style={{ padding: 11, borderRadius: 10, border: '1.5px solid ' + (group === g ? '#0F172A' : '#CBD5E1'), background: group === g ? '#0F172A' : '#fff', color: group === g ? '#FACC15' : '#0F172A', fontWeight: 900, fontSize: 13 }}>
                    {g === 'TILES' ? '🧱 TILES' : '🚽 SANITARYWARE'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Design / Product Name *<input name="name" required placeholder="e.g. Statuario White Gold" style={inp} /></label>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Design Code<input name="design_code" placeholder="e.g. SG-204" style={inp} /></label>
              </div>

              {group === 'TILES' ? (
                <>
                  <div>
                    <b style={{ fontSize: 13 }}>Where is this tile used? (Room Zone)</b>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {ZONES.map((z) => (
                        <button key={z.id} type="button" onClick={() => setZone(z.id)}
                          style={{ padding: '7px 12px', borderRadius: 99, border: '1.5px solid ' + (zone === z.id ? '#D97706' : '#CBD5E1'), background: zone === z.id ? '#D97706' : '#fff', color: zone === z.id ? '#fff' : '#0F172A', fontWeight: 700, fontSize: 12 }}>
                          {z.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700 }}>Width *<input name="w" type="number" step="any" required placeholder="2" style={inp} /></label>
                    <label style={{ fontSize: 12.5, fontWeight: 700 }}>Height *<input name="h" type="number" step="any" required placeholder="4" style={inp} /></label>
                    <label style={{ fontSize: 12.5, fontWeight: 700 }}>Unit
                      <select name="unit" defaultValue="ft" style={inp}>
                        <option value="ft">ft (2x4, 2x2)</option>
                        <option value="in">inch (12x18, 16x16)</option>
                        <option value="mm">mm (600x1200)</option>
                      </select>
                    </label>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label style={{ fontSize: 13, fontWeight: 700 }}>Finish (Pick or Type New) *
                      <input name="finish" list="morbi-finishes" required placeholder="Glossy / Carving / Matt" style={inp} />
                      <datalist id="morbi-finishes">{FINISHES.map((f) => <option key={f} value={f} />)}</datalist>
                    </label>
                    <label style={{ fontSize: 13, fontWeight: 700 }}>Body Type
                      <select name="sub_type" style={inp}>
                        <option value="GVT">GVT (Glazed Vitrified)</option>
                        <option value="PGVT">PGVT (Polished)</option>
                        <option value="WALL_CERAMIC">Ceramic Wall Tile</option>
                        <option value="FULL_BODY">Full-Body Vitrified</option>
                        <option value="PARKING_HEAVY">Heavy Parking</option>
                      </select>
                    </label>
                  </div>
                </>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label style={{ fontSize: 13, fontWeight: 700 }}>Sanitaryware Category
                    <select value={sanType} onChange={(e) => setSanType(e.target.value)} style={inp}>
                      {SANITARY_TYPES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </label>
                  <label style={{ fontSize: 13, fontWeight: 700 }}>Color / Finish<input name="color_family" defaultValue="Star White" style={inp} /></label>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Pcs / Box *<input name="pcs_per_box" type="number" required defaultValue={group === 'TILES' ? 2 : 1} style={inp} /></label>
                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Sq.Ft / Box *<input name="sqft_per_box" type="number" step="any" required defaultValue={group === 'TILES' ? 15.5 : 1} style={inp} /></label>
                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Weight (kg/box) *<input name="kg_per_box" type="number" step="any" required placeholder="28" style={inp} /></label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Price per Box / Unit (₹) *<input name="price_per_box_inr" type="number" step="any" required placeholder="520" style={inp} /></label>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Ready Stock (Boxes) *<input name="stock_boxes" type="number" required defaultValue={500} style={inp} /></label>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Batch No.<input name="batch_no" defaultValue="B-01" style={inp} /></label>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Shade Code<input name="shade_code" defaultValue="S-01" style={inp} /></label>
              </div>

              <label style={{ fontSize: 13, fontWeight: 700 }}>
                🖼️ Upload Clean &amp; Cut Tile Faces (1 to 12 Faces — Edge-to-Edge, No Watermark) *
                <input name="faces" type="file" accept="image/jpeg,image/png,image/webp" multiple required style={{ display: 'block', marginTop: 6 }} />
              </label>

              <button type="submit" disabled={busy} style={{ padding: 15, borderRadius: 12, border: 0, background: '#15803D', color: '#fff', fontWeight: 900, fontSize: 15 }}>
                {busy ? 'Uploading to Showroom…' : '🚀 Publish Live to Showroom'}
              </button>
            </form>

            <div style={{ background: '#fff', padding: 16, borderRadius: 18, border: '1px solid #E2E8F0' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>My Listed Products ({products.length})</h3>
              {products.length === 0 ? <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>No designs uploaded yet.</p> : products.map((p) => {
                const s = p.skus?.[0] || {};
                const img = p.media?.[0]?.image_url || '';
                return (
                  <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
                    {img && <img src={img} alt="" style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 14 }}>{p.name}</b>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{p.size_code} • {p.finish} • {s.kg_per_box} kg/box • Stock: {s.stock_boxes}</div>
                    </div>
                    <b style={{ fontSize: 14, color: '#15803D' }}>₹{s.price_per_box_inr}</b>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
