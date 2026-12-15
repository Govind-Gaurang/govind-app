'use client';

import { useState } from 'react';
import { STOP_FEE } from './geo';
import { PICKUP_MSG, usePlaceSearch } from './hooks';
import { PlaceRow, NearbyList } from './HomeStep';
import { isFav } from './storage';
import { PinIcon, LocateIcon, MicIcon } from '../../components/icons';
import { VOICE_LANGS } from '../../components/VoiceMic';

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={onClose} aria-label="Back" style={{ border: 0, background: 'none', fontSize: 22, padding: 6 }}>←</button>
          <b style={{ fontSize: 17 }}>Plan your ride / load</b>
        </div>
        {voice.voiceOk && voice.setLang && (
          <div style={{ display: 'flex', gap: 4 }}>
            {VOICE_LANGS.map((l) => (
              <button key={l.code} type="button" onClick={() => voice.setLang(l.code)} style={{ padding: '4px 8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11, fontWeight: 800, background: voice.lang === l.code ? '#0F172A' : '#fff', color: voice.lang === l.code ? '#FACC15' : '#0F172A' }}>{l.label}</button>
            ))}
          </div>
        )}
      </div>

      <div style={{ margin: '0 12px', border: '1.5px solid #CBD5E1', borderRadius: 14, padding: '6px 10px', display: 'flex', gap: 8 }}>
        <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0' }}>
          <PinIcon size={20} color="#16A34A" title="Pickup" />
          <span style={{ flex: 1, width: 2, background: '#CBD5E1', margin: '2px 0' }} />
          <PinIcon size={20} color="#DC2626" title="Drop" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
            <input
              aria-label="Pickup location"
              value={isPickupMode ? pickupInput : (pickup.state === 'ok' ? pickup.text : PICKUP_MSG[pickup.state])}
              onFocus={startEditPickup}
              onChange={(e) => handlePickupType(e.target.value)}
              placeholder="Enter pickup village, city or landmark"
              autoComplete="off"
              style={{ ...field, fontWeight: 600, color: '#0F172A' }}
            />
            {onLocate && (
              <button type="button" onClick={() => { onLocate(); setActiveField('drop'); }} style={{ border: 0, background: '#EFF6FF', color: '#1A73E8', borderRadius: 8, padding: '6px 8px', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
                <LocateIcon size={15} color="#1A73E8" /> GPS
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              aria-label="Drop location"
              autoFocus
              value={search.text}
              onFocus={() => setActiveField('drop')}
              onChange={(e) => { setActiveField('drop'); search.setText(e.target.value); }}
              placeholder="Where to? (village, taluka or city)"
              autoComplete="off"
              style={field}
            />
            {voice.voiceOk && (
              <button type="button" onClick={voice.startVoice} aria-label="Voice search" style={{ border: 0, background: voice.listening ? '#FCE8E6' : 'transparent', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <MicIcon size={22} color={voice.listening ? '#EA4335' : '#5F6368'} />
              </button>
            )}
          </div>
        </div>
      </div>
      {voice.voiceMsg && <p style={{ fontSize: 12, color: voice.listening ? '#EA4335' : '#475569', fontWeight: 700, margin: '6px 16px 0' }}>{voice.voiceMsg}</p>}

      <div style={{ display: 'flex', gap: 8, padding: '12px', flexWrap: 'wrap' }}>
        <button type="button" onClick={onToggleStop} style={pill}>{showStop ? '− Remove stop' : `➕ Add stops (+₹${STOP_FEE})`}</button>
      </div>
      {showStop && <input aria-label="Extra stop" value={stopText} onChange={(e) => onStopText(e.target.value)} placeholder="Extra stop location" style={{ ...field, margin: '0 12px 8px', width: 'calc(100% - 24px)', border: '1px solid #CBD5E1', borderRadius: 12, padding: 12 }} />}

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 16px' }}>
        {typing ? (
          <>
            {activeSearch.busy && <p style={{ fontSize: 13, color: '#64748B' }}>Searching…</p>}
            {!activeSearch.busy && activeSearch.error && <p style={{ fontSize: 13, color: '#B91C1C' }}>{activeSearch.error}</p>}
            {!activeSearch.busy && !activeSearch.error && activeSearch.suggestions.length === 0 && <p style={{ fontSize: 13, color: '#64748B' }}>No places found. Try typing village + taluka/district.</p>}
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
