'use client';

import { useEffect, useMemo, useState } from 'react';

const inp = { width: '100%', padding: 11, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box' };

export default function AdminZonesPage() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newTaluka, setNewTaluka] = useState('');
  const [busyId, setBusyId] = useState('');
  const [msg, setMsg] = useState('');

  async function loadZones() {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/zones', { cache: 'no-store' });
      const d = await r.json();
      setZones(d.zones || []);
    } catch {}
    finally { setLoading(false); }
  }

  useEffect(() => { loadZones(); }, []);

  async function toggleZone(z, field) {
    setBusyId(z.id);
    const nextVal = !z[field];
    setZones((prev) => prev.map((item) => (item.id === z.id ? { ...item, [field]: nextVal } : item)));
    try {
      await fetch('/api/admin/zones', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: z.id, [field]: nextVal })
      });
    } catch {
      loadZones();
    } finally {
      setBusyId('');
    }
  }

  async function toggleDistrict(district, nextVal) {
    setBusyId(district);
    setZones((prev) => prev.map((item) => (item.district === district ? { ...item, is_active: nextVal } : item)));
    try {
      await fetch('/api/admin/zones', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ district, is_active: nextVal })
      });
    } catch {
      loadZones();
    } finally {
      setBusyId('');
    }
  }

  async function addNewZone(e) {
    e.preventDefault();
    if (!newDistrict.trim() || !newTaluka.trim()) return;
    setBusyId('new');
    setMsg('');
    try {
      const r = await fetch('/api/admin/zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ district: newDistrict.trim(), taluka: newTaluka.trim(), is_active: true, allow_heavy_truck: true })
      });
      if (r.ok) {
        setNewTaluka('');
        setMsg(`✅ ${newTaluka.trim()} (${newDistrict.trim()}) added & turned ON!`);
        await loadZones();
      }
    } finally {
      setBusyId('');
    }
  }
  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? zones.filter((z) => z.district.toLowerCase().includes(q) || z.taluka.toLowerCase().includes(q))
      : zones;
    const map = new Map();
    for (const z of filtered) {
      const arr = map.get(z.district) || [];
      arr.push(z);
      map.set(z.district, arr);
    }
    return Array.from(map.entries());
  }, [zones, search]);

  return (
    <div style={{ minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ background: '#0F172A', color: '#fff', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontSize: 16, color: '#FACC15' }}>GOVIND SERVICE ZONES (ADMIN)</b>
          <div style={{ fontSize: 11.5, color: '#94A3B8' }}>District &amp; Taluka Live ON / OFF Switchboard</div>
        </div>
        <a href="/rider" style={{ padding: '7px 12px', borderRadius: 99, background: '#1E293B', color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>Rider App →</a>
      </header>

      <main style={{ maxWidth: 680, margin: '0 auto', padding: 14 }}>
        <form onSubmit={addNewZone} style={{ background: '#fff', padding: 14, borderRadius: 16, border: '1px solid #E2E8F0', marginBottom: 14 }}>
          <b style={{ fontSize: 13.5, display: 'block', marginBottom: 8 }}>+ Add New District / Taluka / Village</b>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input required placeholder="District (e.g. Jamnagar)" value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} style={inp} />
            <input required placeholder="Taluka / Town (e.g. Jamjodhpur)" value={newTaluka} onChange={(e) => setNewTaluka(e.target.value)} style={inp} />
          </div>
          <button type="submit" disabled={busyId === 'new'}
            style={{ marginTop: 8, width: '100%', padding: 11, borderRadius: 10, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 13.5 }}>
            {busyId === 'new' ? 'Adding…' : 'Add & Enable Service'}
          </button>
          {msg && <p style={{ color: '#15803D', fontSize: 12.5, fontWeight: 700, margin: '6px 0 0' }}>{msg}</p>}
        </form>

        <input placeholder="🔍 Search District or Taluka (e.g. Jamjodhpur, Morbi, Bhavnagar)…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, marginBottom: 12, background: '#fff' }} />

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748B', padding: 24 }}>Loading Gujarat Service Zones…</p>
        ) : grouped.map(([district, list]) => {
          const allOn = list.every((z) => z.is_active);
          return (
            <section key={district} style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 14, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid #F1F5F9' }}>
                <b style={{ fontSize: 16 }}>📍 {district} District ({list.filter((z) => z.is_active).length}/{list.length} ON)</b>
                <button type="button" disabled={busyId === district} onClick={() => toggleDistrict(district, !allOn)}
                  style={{ padding: '6px 12px', borderRadius: 99, border: 0, background: allOn ? '#FEE2E2' : '#DCFCE7', color: allOn ? '#B91C1C' : '#15803D', fontWeight: 800, fontSize: 11.5 }}>
                  {allOn ? 'Turn All OFF' : 'Turn All ON'}
                </button>
              </div>

              <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                {list.map((z) => (
                  <div key={z.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 12, background: z.is_active ? '#F0FDF4' : '#F8FAFC', border: '1px solid ' + (z.is_active ? '#BBF7D0' : '#E2E8F0') }}>
                    <div>
                      <b style={{ fontSize: 14 }}>{z.taluka}</b>
                      <div style={{ fontSize: 11, color: '#64748B' }}>
                        {z.is_active ? '🟢 Local Rides & Parcel ON' : '🔴 Local Rides OFF (Coming Soon)'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button type="button" disabled={busyId === z.id} onClick={() => toggleZone(z, 'allow_heavy_truck')}
                        style={{ padding: '6px 9px', borderRadius: 8, border: '1px solid #CBD5E1', background: z.allow_heavy_truck ? '#FEF3C7' : '#fff', color: z.allow_heavy_truck ? '#92400E' : '#94A3B8', fontWeight: 800, fontSize: 11 }}>
                        🚛 {z.allow_heavy_truck ? 'Truck ON' : 'Truck OFF'}
                      </button>
                      <button type="button" disabled={busyId === z.id} onClick={() => toggleZone(z, 'is_active')}
                        style={{ padding: '7px 14px', borderRadius: 99, border: 0, background: z.is_active ? '#16A34A' : '#CBD5E1', color: z.is_active ? '#fff' : '#334155', fontWeight: 900, fontSize: 12, minWidth: 62 }}>
                        {z.is_active ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
