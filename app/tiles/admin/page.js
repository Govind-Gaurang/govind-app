'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { GOLD } from '../lib';
import AdminBuyerTracker from '../AdminBuyerTracker';

export default function MorbiTilesAdminPage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
      setLoading(false);
    });
  }, []);

  const signIn = async (e) => {
    e.preventDefault();
    setErr('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr(error.message);
    else setUser(data?.user || null);
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', background: '#0e0c09', color: '#fff', padding: 24 }}>Loading Admin...</div>;
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: '#0e0c09', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
        <form onSubmit={signIn} style={{ width: '100%', maxWidth: 380, background: '#161410', padding: 20, borderRadius: 14, border: `1px solid ${GOLD}` }}>
          <h2 style={{ margin: '0 0 12px', color: GOLD, fontSize: 18 }}>Morbi Tiles Admin Login</h2>
          <input type="email" placeholder="Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 10, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' }} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 12, marginBottom: 12, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff' }} />
          {err && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{err}</div>}
          <button type="submit" style={{ width: '100%', padding: 12, borderRadius: 8, border: 0, background: GOLD, color: '#111', fontWeight: 800, fontSize: 15 }}>Sign In to Live Leads</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e0c09', color: '#fff', padding: 12, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: 18, color: GOLD }}>Govind Morbi Ceramic • Admin Control</h1>
        <button type="button" onClick={async () => { await supabase.auth.signOut(); setUser(null); }} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #555', background: 'none', color: '#ccc' }}>Logout</button>
      </div>
      <AdminBuyerTracker />
    </div>
  );
}
