'use client';
import { useState } from 'react';
import { G, normSize, waLink } from './itemUtils';
import { getSessionId, getBuyer, saveBuyer, trackActivity } from './track';

export default function LiveVideoHelpModal({ factory, item, onClose }) {
  const b = getBuyer();
  const [name, setName] = useState(b.name || '');
  const [phone, setPhone] = useState(b.phone || '');
  const [joined, setJoined] = useState(false);

  const facId = String((factory && factory.id) || 'morbi').replace(/[^a-zA-Z0-9]/g, '');
  const sid = String(getSessionId() || 'live').replace(/[^a-zA-Z0-9]/g, '').slice(-8);
  const roomSlug = 'GovindMorbi-' + facId + '-' + sid;
  const meetUrl = 'https://jit.si' + roomSlug;
  const facName = (factory && (factory.business_name || factory.name)) || 'Morbi Ceramic Factory';

  function startCall() {
    const ph = phone.replace(/\D/g, '');
    if (name.trim() || ph.length >= 8) {
      saveBuyer({ ...b, name: name.trim() || b.name, phone: ph || b.phone });
    }
    trackActivity(factory, item, 'live_call_request');
    setJoined(true);
  }

  function alertWhatsApp() {
    const lines = [
      'LIVE VIDEO CALL REQUEST - Morbi Tiles by Govind',
      'Factory: ' + facName,
      item ? ('Inspecting: ' + (item.design_code || item.name) + ' (' + normSize(item) + ' mm)') : '',
      name.trim() ? ('Buyer: ' + name.trim()) : '',
      phone.trim() ? ('Phone: ' + phone.trim()) : '',
      'Join Live Video Room now: ' + meetUrl,
    ].filter(Boolean).join('\n');
    try { window.open(waLink(factory && factory.whatsapp, lines), '_blank'); } catch (e) {}
  }

  const inp = { width: '100%', boxSizing: 'border-box', padding: 11, fontSize: 15, borderRadius: 8, border: '1px solid #444', background: '#111', color: '#fff', marginBottom: 8 };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(0,0,0,0.92)', color: '#fff', display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#14110c', borderBottom: '1px solid #2a2418' }}>
        <div>
          <strong style={{ color: G, fontSize: 15 }}>Live Video / Factory Guide</strong>
          <div style={{ fontSize: 11.5, color: '#bbb' }}>{facName}</div>
        </div>
        <button type="button" onClick={onClose} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #555', background: 'none', color: '#fff', fontSize: 13 }}>Close</button>
      </div>

      {!joined ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, maxWidth: 480, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          <div style={{ background: '#1a1712', border: '1px solid ' + G, borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 13.5, lineHeight: 1.5 }}>
            Connect live on video/audio with <strong>{facName}</strong> or the <strong>Govind Morbi Expert Team</strong> to inspect tile finish, check stock, and finalize your room selection.
          </div>
          <input style={inp} placeholder="Your Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
          <input style={inp} placeholder="Your Mobile Number (for quick callback)" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button type="button" onClick={startCall} style={{ width: '100%', padding: 14, borderRadius: 10, border: 0, background: G, color: '#111', fontWeight: 800, fontSize: 15, marginBottom: 10, cursor: 'pointer' }}>
            Start Live Video Room Now
          </button>
          <button type="button" onClick={alertWhatsApp} style={{ width: '100%', padding: 13, borderRadius: 10, border: 0, background: '#25D366', color: '#000', fontWeight: 800, fontSize: 14.5, cursor: 'pointer' }}>
            Send Video Call Link on WhatsApp
          </button>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: 8, padding: '8px 10px', background: '#1a1712', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#6fdc8c', flex: 1 }}>Room Live: {roomSlug}</span>
            <button type="button" onClick={alertWhatsApp} style={{ padding: '7px 12px', borderRadius: 8, border: 0, background: '#25D366', color: '#000', fontWeight: 800, fontSize: 12 }}>Invite Factory on WhatsApp</button>
          </div>
          <iframe
            src={meetUrl + '#config.prejoinPageEnabled=false&config.startWithVideoMuted=false'}
            allow="camera; microphone; fullscreen; display-capture"
            style={{ flex: 1, width: '100%', border: 'none', background: '#000' }}
            title="Live Factory Video Call"
          />
        </div>
      )}
    </div>
  );
}
