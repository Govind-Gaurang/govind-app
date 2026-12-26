'use client';
import { useState, useRef } from 'react';
import { G, arr, waLink, normSize } from './itemUtils';
import { trackActivity, getSessionId, getBuyer } from './track';

export function jitsiRoom(factoryId, sessionId) {
  const f = String(factoryId === undefined || factoryId === null || factoryId === '' ? '0' : factoryId).replace(/[^A-Za-z0-9]/g, '');
  const s = String(sessionId || 'x').replace(/[^A-Za-z0-9]/g, '');
  return 'GovindMorbi-' + f + '-' + s;
}

export function jitsiUrl(factoryId, sessionId) {
  return 'https://jit.si' + jitsiRoom(factoryId, sessionId);
}

const GOVIND_WA = typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_GOVIND_WHATSAPP ? process.env.NEXT_PUBLIC_GOVIND_WHATSAPP : '';

export default function LiveVideoHelpModal({ factory, item, onClose }) {
  const [sid] = useState(() => getSessionId());
  const [joined, setJoined] = useState(false);
  const [sent, setSent] = useState('');
  const logged = useRef(false);
  const buyer = getBuyer();
  const url = jitsiUrl(factory && factory.id, sid);
  const factoryName = (factory && (factory.business_name || factory.name)) || 'Factory';

  function logRequest() {
    trackActivity(factory, item, 'live_call_request');
    logged.current = true;
  }

  function join() {
    logRequest();
    setJoined(true);
  }

  function message() {
    const lines = [
      'Live video help request - Morbi Tiles by Govind',
      'Factory: ' + factoryName,
      buyer && buyer.name ? 'Buyer: ' + buyer.name + (buyer.phone ? ' (' + buyer.phone + ')' : '') : 'Buyer: website visitor',
    ];
    if (item) {
      lines.push('Tile: ' + (item.design_code || item.name || '-') + ', ' + (normSize(item) || '-') + ' mm, ' + (item.finish || '-'));
    }
    lines.push('Please join the live video room now:');
    lines.push(url);
    return lines.join('\n');
  }

  function notify(kind) {
    logRequest();
    const phone = kind === 'factory' ? (factory && factory.whatsapp) : GOVIND_WA;
    try { window.open(waLink(phone, message()), '_blank'); } catch (e) {}
    setSent(kind === 'factory' ? 'Factory notified on WhatsApp.' : 'Govind expert notified on WhatsApp.');
  }

  const btn = (bg, fg) => ({ display: 'block', width: '100%', boxSizing: 'border-box', minHeight: 48, padding: 12, marginBottom: 8, background: bg, color: fg, fontWeight: 700, fontSize: 15, border: 'none', borderRadius: 10, textAlign: 'center', textDecoration: 'none' });

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 95, background: '#0d0d0d', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderBottom: '1px solid #2a2a2a' }}>
        <strong style={{ color: G, flex: 1, fontSize: 15 }}>Live Video / Factory Guide</strong>
        <button onClick={onClose} style={{ padding: '10px 14px', minHeight: 40, background: 'none', color: '#fff', border: '1px solid #555', borderRadius: 8, fontSize: 14 }}>Close</button>
      </div>

      {joined ? (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <iframe
            title="Live video room"
            src={url + '#config.prejoinPageEnabled=true&userInfo.displayName=' + encodeURIComponent((buyer && buyer.name) || 'Buyer')}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
            style={{ flex: 1, width: '100%', border: 'none', background: '#000' }}
          />
          <div style={{ padding: '8px 10px calc(10px + env(safe-area-inset-bottom, 0px))', borderTop: '1px solid #2a2a2a', background: '#101010' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => notify('factory')} style={{ ...btn('#25D366', '#000'), marginBottom: 0 }}>Notify Factory on WhatsApp</button>
              <a href={url} target="_blank" rel="noreferrer" style={{ ...btn('#111', G), marginBottom: 0, border: '1px solid ' + G }}>Open in New Tab</a>
            </div>
            {sent ? <div style={{ fontSize: 12, color: '#9fe0ae', marginTop: 6 }}>{sent}</div> : null}
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
          <div style={{ background: '#151515', border: '1px solid #2c2c2c', borderRadius: 10, padding: 12, marginBottom: 12, fontSize: 14 }}>
            <div style={{ color: G, fontWeight: 700, marginBottom: 4 }}>{factoryName}</div>
            <div style={{ color: '#ccc' }}>
              Talk to the factory team or a Govind expert on live video. You can show your site, share your screen and get guidance on tile, size and boxes while you stay in this showroom.
            </div>
            {item ? <div style={{ color: '#999', fontSize: 12, marginTop: 6 }}>Selected tile: {item.design_code || item.name} - {normSize(item)} mm - {item.finish || ''}</div> : null}
          </div>
          <button onClick={join} style={btn(G, '#000')}>Join Live Video Call</button>
          <button onClick={() => notify('factory')} style={btn('#25D366', '#000')}>Notify Factory on WhatsApp with Room Link</button>
          <button onClick={() => notify('govind')} style={btn('#111', G)}>Notify Govind Expert on WhatsApp with Room Link</button>
          <a href={url} target="_blank" rel="noreferrer" onClick={logRequest} style={{ ...btn('#111', '#ddd'), border: '1px solid #444' }}>Open Room in New Tab (best for long calls)</a>
          {sent ? <div style={{ fontSize: 13, color: '#9fe0ae', marginBottom: 8 }}>{sent} Now tap Join Live Video Call so you are in the room when they arrive.</div> : null}
          <div style={{ fontSize: 12, color: '#888' }}>
            Your request is saved as a live call alert for the factory sales team and Govind admin.
          </div>
        </div>
      )}
    </div>
  );
}
