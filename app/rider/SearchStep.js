'use client';

import { useState } from 'react';
import { STOP_FEE } from './geo';
import { PICKUP_MSG, usePlaceSearch } from './hooks';
import { PlaceRow, NearbyList } from './HomeStep';
import { isFav } from './storage';

const field = { width: '100%', boxSizing: 'border-box', padding: '10px 8px', border: 0, background: 'transparent', fontSize: 15, outline: 'none' };
const pill = { padding: '9px 14px', borderRadius: 999, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 13, fontWeight: 700 };

function dist(km) {
  if (km == null) return '';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km} km`;
}

export default function SearchStep({ pickup, onLocate, onSetManual, onClose, search, onPick, showStop, onToggleStop, stopText, onStopText, voice, recents, nearby, onFav }) {
  const [activeField, setActiveField] = useState('drop');
  const [pickupInput, setPickupInput] = useState('');
  const pickupSearch = usePlaceSearch(pickup.lat, pickup.lon);

  const isPickupMode = activeField === 'pickup';
  const activeSearch = isPickupMode ? pickupSearch : search;
  const typing = activeSearch.text.trim().length >= 2;

  function startEditPickup() {
    setActiveField('pickup');
    setPickupInput(pickup.state === 'ok' ? pickup.text : '');
    pickupSearch.setText('');
  }

  function handlePickupType(val) {
    setActiveField('pickup');
    setPickupInput(val);
    pickupSearch.setText(val);
  }

  function selectPickupPlace(p) {
    if (onSetManual) onSetManual(p.lat, p.lon);
    setActiveField('drop');
    pickupSearch.reset('');
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 50, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 10px' }}>
        <button type="button" onClick={onClose} aria-label="Back" style={{ border: 0, background: 'none', fontSize: 22, padding: 6 }}>←</button>
        <b style={{ fontSize: 17 }}>Plan your ride</b>
      </div>

      <div style={{ margin: '0 12px', border: '1px solid #E2E8F0', borderRadius: 14, padding: '6px 10px', display: 'flex', gap: 10 }}>
        <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0' }}>
          <span style={{ width: 11, height: 11, borderRadius: 99, background: '#16A34A' }} />
          <span style={{ flex: 1, width: 2, background: '#CBD5E1', margin: '3px 0' }} />
          <span style={{ width: 11, height: 11, background: '#F97316' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
            <input
              aria-label="Pickup location"
              value={isPickupMode ? pickupInput : (pickup.state === 'ok' ? pickup.text : PICKUP_MSG[pickup.state])}
              onFocus={startEditPickup}
              onChange={(e) => handlePickupType(e.target.value)}
              placeholder="Enter pickup city or landmark"
              autoComplete="off"
              style={{ ...field, fontWeight: 600, color: '#0F172A' }}
            />
            {onLocate && (
              <button type="button" onClick={() => { onLocate(); setActiveField('drop'); }} style={{ border: 0, background: '#DCFCE7', color: '#15803D', borderRadius: 8, padding: '5px 8px', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>◎ GPS</button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              aria-label="Drop location"
              autoFocus
              value={search.text}
              onFocus={() => setActiveField('drop')}
              onChange={(e) => { setActiveField('drop'); search.setText(e.target.value); }}
              placeholder="Where to? (type city or place)"
              autoComplete="off"
              style={field}
            />
            {voice.voiceOk && <button type="button" onClick={voice.startVoice} aria-label="Voice search" style={{ border: 0, background: 'none', fontSize: 18, padding: 8 }}>🎤</button>}
          </div>
        </div>
      </div>
      {voice.voiceMsg && <p style={{ fontSize: 12, color: '#475569', margin: '6px 16px 0' }}>{voice.voiceMsg}</p>}

      <div style={{ display: 'flex', gap: 8, padding: '12px', flexWrap: 'wrap' }}>
        <button type="button" onClick={onToggleStop} style={pill}>{showStop ? '− Remove stop' : `➕ Add stops (+₹${STOP_FEE})`}</button>
      </div>
      {showStop && <input aria-label="Extra stop" value={stopText} onChange={(e) => onStopText(e.target.value)} placeholder="Extra stop location" style={{ ...field, margin: '0 12px 8px', width: 'calc(100% - 24px)', border: '1px solid #CBD5E1', borderRadius: 12, padding: 12 }} />}

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 16px' }}>
        {typing ? (
          <>
            {activeSearch.busy && <p style={{ fontSize: 13, color: '#64748B' }}>Searching…</p>}
            {!activeSearch.busy && activeSearch.error && <p style={{ fontSize: 13, color: '#B91C1C' }}>{activeSearch.error}</p>}
            {!activeSearch.busy && !activeSearch.error && activeSearch.suggestions.length === 0 && <p style={{ fontSize: 13, color: '#64748B' }}>No places found. Try typing area + city name.</p>}
            {activeSearch.suggestions.map((s, i) => (
              <PlaceRow
                key={`${s.name}-${s.lat}-${i}`}
                place={s}
                sub={[dist(s.km), s.area].filter(Boolean).join(' • ')}
                onPick={isPickupMode ? selectPickupPlace : onPick}
                fav={!isPickupMode && isFav(recents, s)}
                onFav={!isPickupMode ? onFav : null}
              />
            ))}
          </>
        ) : (
          <>
            {recents.length > 0 && <h3 style={{ fontSize: 13, color: '#475569', margin: '4px 0' }}>Recent</h3>}
            {recents.slice(0, 5).map((r) => <PlaceRow key={`${r.name}-${r.lat}`} place={r} onPick={isPickupMode ? selectPickupPlace : onPick} fav={!isPickupMode && r.fav} onFav={!isPickupMode ? onFav : null} />)}
            <h3 style={{ fontSize: 13, color: '#475569', margin: '14px 0 4px' }}>Near you</h3>
            <NearbyList nearby={nearby} recents={recents} onPick={isPickupMode ? selectPickupPlace : onPick} onFav={!isPickupMode ? onFav : null} />
          </>
        )}
      </div>
    </div>
  );
}
