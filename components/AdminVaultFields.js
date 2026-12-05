'use client';

export default function AdminVaultFields({ cfg, setCfg }) {
  const inp = { width: '100%', padding: 7, marginBottom: 5, borderRadius: 7, border: '1px solid #CBD5E1', fontSize: 11.5, boxSizing: 'border-box' };
  const set = (k, v) => setCfg({ ...cfg, [k]: v });

  return (
    <>
      <b style={{ color: '#065F46', display: 'block', marginBottom: 4 }}>Slide 3 Channel Formula:</b>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
        <input type="number" placeholder="Members (100000)" value={cfg.ch_members ?? 100000} onChange={(e) => set('ch_members', Number(e.target.value))} style={inp} />
        <input type="number" step="0.01" placeholder="Ad Rate ₹ (0.50)" value={cfg.ad_rate ?? 0.5} onChange={(e) => set('ad_rate', Number(e.target.value))} style={inp} />
        <input type="number" placeholder="Multiplier (3)" value={cfg.ad_mult ?? 3} onChange={(e) => set('ad_mult', Number(e.target.value))} style={inp} />
        <input type="number" step="0.01" placeholder="Reward ₹ (0.20)" value={cfg.watch_reward ?? 0.2} onChange={(e) => set('watch_reward', Number(e.target.value))} style={inp} />
      </p>

      <b style={{ color: '#5B21B6', display: 'block', margin: '5px 0 4px' }}>Live Shows &amp; Movie Streams (Slide 4, 7 &amp; 8):</b>
      <input placeholder="Slide 4: Govind Election Drama Live URL" value={cfg.election_live_url || ''} onChange={(e) => set('election_live_url', e.target.value)} style={inp} />
      <input placeholder="Slide 7: Govind Cricket Show Live URL" value={cfg.cricket_live_url || ''} onChange={(e) => set('cricket_live_url', e.target.value)} style={inp} />
      <input placeholder="Slide 7: Live Cricket Score API Key" value={cfg.cricket_score_api || ''} onChange={(e) => set('cricket_score_api', e.target.value)} style={inp} />
      <input placeholder="Slide 8: Monthly Blockbuster Movie Stream URL" value={cfg.monthly_movie_url || ''} onChange={(e) => set('monthly_movie_url', e.target.value)} style={inp} />
      <input placeholder="Slide 8: Govind Ki Bhavai Live Stream URL" value={cfg.bhavai_live_url || ''} onChange={(e) => set('bhavai_live_url', e.target.value)} style={inp} />
      <input placeholder="Slide 8: Daily Bhavai Show Time (08:00 PM IST)" value={cfg.bhavai_time || ''} onChange={(e) => set('bhavai_time', e.target.value)} style={inp} />

      <b style={{ color: '#0284C7', display: 'block', margin: '5px 0 4px' }}>Slide 6 Travel &amp; Home Hub APIs:</b>
      <p style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, margin: 0 }}>
        <input placeholder="Bus API" value={cfg.bitla_api || ''} onChange={(e) => set('bitla_api', e.target.value)} style={inp} />
        <input placeholder="Flight API" value={cfg.flight_api || ''} onChange={(e) => set('flight_api', e.target.value)} style={inp} />
        <input placeholder="Hotel API" value={cfg.hotel_api || ''} onChange={(e) => set('hotel_api', e.target.value)} style={inp} />
        <input placeholder="Cab API" value={cfg.cab_api || ''} onChange={(e) => set('cab_api', e.target.value)} style={inp} />
        <input placeholder="Bank API" value={cfg.govind_bank_api || ''} onChange={(e) => set('govind_bank_api', e.target.value)} style={inp} />
        <input placeholder="Pay API" value={cfg.govind_pay_api || ''} onChange={(e) => set('govind_pay_api', e.target.value)} style={inp} />
        <input placeholder="Stock API" value={cfg.govind_stock_api || ''} onChange={(e) => set('govind_stock_api', e.target.value)} style={inp} />
        <input placeholder="Astro API" value={cfg.govind_astro_api || ''} onChange={(e) => set('govind_astro_api', e.target.value)} style={inp} />
        <input placeholder="108 Health API" value={cfg.govind_108_api || ''} onChange={(e) => set('govind_108_api', e.target.value)} style={inp} />
        <input placeholder="Fuel & Gas API" value={cfg.govind_fuel_api || ''} onChange={(e) => set('govind_fuel_api', e.target.value)} style={inp} />
        <input placeholder="Primary PIN (1234)" value={cfg.admin_pin || ''} onChange={(e) => set('admin_pin', e.target.value)} style={inp} />
        <input type="password" placeholder="Recovery Pass" value={cfg.recovery_pass || ''} onChange={(e) => set('recovery_pass', e.target.value)} style={inp} />
      </p>
    </>
  );
}
