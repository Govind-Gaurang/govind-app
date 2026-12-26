'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { G, arr, waLink } from './itemUtils';
import { jitsiUrl } from './LiveVideoHelpModal';

const ACTION_LABEL = {
  select: 'Selected tile', pull_out: 'Pulled out tile', bookmatch: 'Tried bookmatch', room_test: 'Tested in room',
  calc_boxes: 'Calculated boxes', ask_ai: 'Asked AI', enquiry: 'Sent enquiry', whatsapp_order: 'Ordered on WhatsApp',
  add_to_house: 'Added tile to house plan', lock_tile: 'Locked / confirmed a tile', shortlist: 'Shortlisted a sample', live_help_open: 'Opened live help', live_call_request: 'LIVE CALL REQUEST',
};
const HOT = ['whatsapp_order', 'enquiry', 'live_call_request', 'lock_tile'];

function ago(t) {
  const s = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 1000));
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.round(s / 60) + ' min ago';
  if (s < 86400) return Math.round(s / 3600) + ' h ago';
  return Math.round(s / 86400) + ' d ago';
}

export default function AdminBuyerTracker() {
  const [rows, setRows] = useState([]);
  const [enq, setEnq] = useState([]);
  const [view, setView] = useState('activity');
  const [filter, setFilter] = useState('all');
  const [err, setErr] = useState('');
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    try {
      const a = await supabase.from('tile_buyer_activity').select('*').order('updated_at', { ascending: false }).limit(300);
      const e = await supabase.from('tile_enquiries').select('*').order('created_at', { ascending: false }).limit(300);
      if (a.error || e.error) setErr((a.error && a.error.message) || (e.error && e.error.message) || '');
      else setErr('');
      setRows(arr(a.data)); setEnq(arr(e.data));
    } catch (x) { setErr('Could not load leads.'); }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(() => { load(); tick((n) => n + 1); }, 15000);
    let ch = null;
    try {
      ch = supabase.channel('tiles-leads')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tile_buyer_activity' }, load)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tile_enquiries' }, load)
        .subscribe();
    } catch (x) {}
    return () => { clearInterval(iv); try { if (ch) supabase.removeChannel(ch); } catch (x) {} };
  }, [load]);

  const shown = useMemo(() => arr(rows).filter((r) => {
    if (filter === 'hot') return HOT.indexOf(r.action_type) >= 0 || Number(r.calculated_boxes) >= 100;
    if (filter === 'named') return !!r.buyer_phone;
    return true;
  }), [rows, filter]);

  async function setStatus(id, status) {
    try { await supabase.from('tile_enquiries').update({ status }).eq('id', id); load(); } catch (x) {}
  }

  const liveRows = arr(rows).filter((r) => r.action_type === 'live_call_request' && Date.now() - new Date(r.updated_at).getTime() < 30 * 60 * 1000);

  const chip = (on) => ({ padding: '9px 12px', minHeight: 40, fontSize: 13, borderRadius: 18, border: '1px solid ' + G, background: on ? G : '#111', color: on ? '#000' : G });
  const btnA = { display: 'inline-block', padding: '10px 12px', minHeight: 20, fontSize: 13, fontWeight: 700, borderRadius: 8, textDecoration: 'none', textAlign: 'center' };

  function quoteText(r) {
    return 'Namaste ' + (r.buyer_name || '') + ', this is the Morbi Tiles by Govind sales team. About your interest in ' + (r.design_code || r.product_name || 'our tile') + (r.size_key ? ' (' + r.size_key + ' mm)' : '') + ' from ' + (r.factory_name || 'the factory') + (r.calculated_boxes ? ' for ' + r.calculated_boxes + ' boxes' : '') + ': we can share the live factory rate and arrange dispatch. When is a good time to talk?';
  }
  return (
    <div style={{ background: '#0d0d0d', color: '#fff', padding: 12, borderRadius: 12, border: '1px solid #2a2a2a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
        <strong style={{ color: G, fontSize: 17 }}>Live Buyer Intent</strong>
        <button onClick={load} style={{ ...chip(false) }}>Refresh</button>
      </div>
      {arr(liveRows).length > 0 ? (
        <div style={{ padding: 10, marginBottom: 10, background: '#3a0f0f', border: '1px solid #ff5a5a', borderRadius: 10 }}>
          <div style={{ color: '#ff9a9a', fontWeight: 700, marginBottom: 6 }}>Live video calls waiting ({liveRows.length})</div>
          {arr(liveRows).map((r) => (
            <div key={'live' + r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 0', borderTop: '1px solid #5a2020', fontSize: 13 }}>
              <span>{r.buyer_name || 'Visitor'} - {r.factory_name || 'Factory'} - {ago(r.updated_at)}</span>
              <a href={jitsiUrl(r.factory_id, r.session_id)} target="_blank" rel="noreferrer" style={{ padding: '9px 12px', background: '#ff5a5a', color: '#000', fontWeight: 700, borderRadius: 8, textDecoration: 'none', fontSize: 13 }}>Join Live Call</a>
            </div>
          ))}
        </div>
      ) : null}
      {err ? <div style={{ color: '#ff8a80', fontSize: 13, marginBottom: 8 }}>{err} (Admin must be signed in with Supabase Auth to read leads.)</div> : null}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <button style={chip(view === 'activity')} onClick={() => setView('activity')}>Activity ({arr(rows).length})</button>
        <button style={chip(view === 'enq')} onClick={() => setView('enq')}>Enquiries ({arr(enq).length})</button>
        {view === 'activity' ? (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <button style={chip(filter === 'all')} onClick={() => setFilter('all')}>All</button>
            <button style={chip(filter === 'hot')} onClick={() => setFilter('hot')}>Hot leads</button>
            <button style={chip(filter === 'named')} onClick={() => setFilter('named')}>With phone</button>
          </span>
        ) : null}
      </div>

      {view === 'activity' ? (
        <div>
          {arr(shown).length === 0 ? <div style={{ color: '#aaa', fontSize: 14 }}>No buyer activity yet.</div> : null}
          {arr(shown).map((r) => {
            const hot = HOT.indexOf(r.action_type) >= 0;
            const ph = String(r.buyer_phone || '').replace(/\D/g, '');
            return (
              <div key={r.id} style={{ padding: 10, marginBottom: 8, background: '#161616', border: '1px solid ' + (hot ? G : '#2c2c2c'), borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: 14 }}>{r.buyer_name || 'Anonymous visitor'}</strong>
                  <span style={{ fontSize: 12, color: '#999' }}>{ago(r.updated_at)}</span>
                </div>
                <div style={{ fontSize: 13, color: '#ddd', marginTop: 4 }}>
                  {r.factory_name || '-'} - {r.design_code || r.product_name || '-'} {r.size_key ? '(' + r.size_key + ' mm)' : ''} {r.finish ? '- ' + r.finish : ''}
                </div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  <span style={{ color: hot ? G : '#9ad' }}>{ACTION_LABEL[r.action_type] || r.action_type}</span>
                  {r.calculated_boxes ? ' - ' + r.calculated_boxes + ' boxes' : ''}
                  {r.room_type ? ' - ' + r.room_type : ''}{r.room_area_sqft ? ' ' + r.room_area_sqft + ' sq.ft' : ''}
                </div>
                <div style={{ fontSize: 12, marginTop: 4, color: hot ? '#6fdc8c' : '#999' }}>
                  {hot ? 'Intent: placed enquiry or order' : 'Intent: browsing, can still leave without ordering'}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {r.action_type === 'live_call_request' ? <a href={jitsiUrl(r.factory_id, r.session_id)} target="_blank" rel="noreferrer" style={{ ...btnA, background: '#ff5a5a', color: '#000' }}>Join Live Call</a> : null}
                  {ph ? <a href={'tel:+' + (ph.length === 10 ? '91' + ph : ph)} style={{ ...btnA, background: G, color: '#000' }}>Call Buyer</a> : <span style={{ fontSize: 12, color: '#777' }}>Phone not shared yet</span>}
                  {ph ? <a href={waLink(ph, quoteText(r))} target="_blank" rel="noreferrer" style={{ ...btnA, background: '#25D366', color: '#000' }}>Send WhatsApp Quote</a> : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          {arr(enq).length === 0 ? <div style={{ color: '#aaa', fontSize: 14 }}>No enquiries yet.</div> : null}
          {arr(enq).map((r) => {
            const ph = String(r.buyer_phone || '').replace(/\D/g, '');
            return (
              <div key={r.id} style={{ padding: 10, marginBottom: 8, background: '#161616', border: '1px solid #2c2c2c', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: 14 }}>{r.buyer_name} - {r.buyer_city}</strong>
                  <span style={{ fontSize: 12, color: '#999' }}>{ago(r.created_at)}</span>
                </div>
                <div style={{ fontSize: 13, color: '#ddd', marginTop: 4 }}>{r.factory_name} - {r.design_code} {r.size_key ? '(' + r.size_key + ' mm)' : ''} - {r.boxes} boxes</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select value={r.status || 'new'} onChange={(e) => setStatus(r.id, e.target.value)} style={{ padding: 9, fontSize: 14, background: '#111', color: G, border: '1px solid ' + G, borderRadius: 8 }}>
                    <option value="new">new</option><option value="contacted">contacted</option><option value="quoted">quoted</option><option value="won">won</option><option value="lost">lost</option>
                  </select>
                  {ph ? <a href={'tel:+' + (ph.length === 10 ? '91' + ph : ph)} style={{ ...btnA, background: G, color: '#000' }}>Call Buyer</a> : null}
                  {ph ? <a href={waLink(ph, quoteText(r))} target="_blank" rel="noreferrer" style={{ ...btnA, background: '#25D366', color: '#000' }}>Send WhatsApp Quote</a> : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
