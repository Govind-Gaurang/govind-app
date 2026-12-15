'use client';

import { useState } from 'react';
import { PICKUP_MSG } from './hooks';
import { isFav } from './storage';
import AddressConfirm from '../../components/AddressConfirm';

function GoogleMicIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
      <path fill="#34A853" d="M11 18.92V22h2v-3.08c3.39-.49 6-3.39 6-6.92h-2c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92z" />
      <path fill="#FBBC05" d="M7 12H5c0 1.76.65 3.37 1.72 4.61l1.42-1.42C7.43 14.34 7 13.22 7 12z" />
      <path fill="#EA4335" d="M17 12c0 1.22-.43 2.34-1.14 3.19l1.42 1.42C18.35 15.37 19 13.76 19 12h-2z" />
    </svg>
  );
}

export function PlaceRow({ place, sub, onPick, fav, onFav }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
      <button type="button" onClick={() => onPick(place)} style={{ flex: 1, textAlign: 'left', padding: '11px 4px', border: 0, background: 'none', minWidth: 0 }}>
        <b style={{ fontSize: 14, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{place.name}</b>
        <small style={{ color: '#64748B' }}>{sub ?? place.area}</small>
      </button>
      {onFav && (
        <button type="button" aria-pressed={!!fav} aria-label={fav ? 'Remove from saved' : 'Save place'} onClick={() => onFav(place)} style={{ border: 0, background: 'none', fontSize: 18, padding: 8 }}>{fav ? '❤️' : '🤍'}</button>
      )}
    </div>
  );
}

export function NearbyList({ nearby, recents, onPick, onFav }) {
  if (nearby.loading) return <div style={{ height: 120, borderRadius: 12, background: '#E2E8F0' }} aria-label="Loading nearby places" />;
  if (nearby.error) return <p style={{ fontSize: 13, color: '#B91C1C' }}>{nearby.error}</p>;
  if (!nearby.places.length) return <p style={{ fontSize: 13, color: '#64748B' }}>No landmarks found near you yet.</p>;
  return nearby.places.map((p) => (
    <PlaceRow key={`${p.name}-${p.lat}`} place={p} sub={`${p.type} • ${p.km} km`} onPick={onPick} fav={isFav(recents, p)} onFav={onFav} />
  ));
}

const h3 = { fontSize: 13, color: '#475569', margin: '16px 0 4px', fontWeight: 700 };

export default function HomeStep({ pickup, onLocate, onManualPickup, onOpenSearch, onMic, voiceOk, recents, nearby, onPick, onFav }) {
  const [editHouse, setEditHouse] = useState(false);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ width: 12, height: 12, borderRadius: 99, background: '#16A34A', flex: '0 0 12px' }} />
        <div style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600 }}>
          <small style={{ color: '#15803D', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>Your pickup location</span>
            {pickup.pos?.accuracy && <span style={{ background: '#DCFCE7', padding: '1px 6px', borderRadius: 6, fontSize: 10, fontWeight: 800 }}>±{pickup.pos.accuracy}m</span>}
          </small>
          {pickup.state === 'ok' ? pickup.text : PICKUP_MSG[pickup.state]}
        </div>
        <button type="button" onClick={() => setEditHouse((v) => !v)} style={{ padding: '7px 10px', borderRadius: 9, border: '1.5px solid #0F172A', background: '#FEFCE8', color: '#0F172A', fontWeight: 800, fontSize: 11 }}>
          🏠 {editHouse ? 'Close' : 'House No.'}
        </button>
        <button type="button" onClick={onLocate} style={{ padding: '8px 11px', borderRadius: 10, border: 0, background: '#16A34A', color: '#fff', fontWeight: 800, fontSize: 12 }}>GPS</button>
      </div>

      {editHouse && pickup.address && (
        <div style={{ marginBottom: 12 }}>
          <AddressConfirm
            key={pickup.address.formatted || 'addr'}
            pos={pickup.pos}
            address={pickup.address}
            onConfirm={(p) => {
              if (p.house) {
                try { localStorage.setItem('govind_saved_house', p.house); } catch {}
              }
              onManualPickup?.(p.lat || pickup.lat, p.lon || pickup.lon, p.address);
              setEditHouse(false);
            }}
          />
        </div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={onOpenSearch} style={{ flex: 1, textAlign: 'left', padding: '15px 14px', borderRadius: 14, border: '1.5px solid #0F172A', background: '#fff', fontSize: 16, fontWeight: 700 }}>🔍 Where are you going?</button>
        {voiceOk && (
          <button type="button" onClick={onMic} aria-label="Voice search" style={{ width: 52, borderRadius: 14, border: '1.5px solid #CBD5E1', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <GoogleMicIcon />
          </button>
        )}
      </div>

      {recents.length > 0 && (
        <section>
          <h3 style={h3}>Recent rides</h3>
          {recents.slice(0, 4).map((r) => <PlaceRow key={`${r.name}-${r.lat}`} place={r} onPick={onPick} fav={r.fav} onFav={onFav} />)}
        </section>
      )}

      <section>
        <h3 style={h3}>Near you</h3>
        <NearbyList nearby={nearby} recents={recents} onPick={onPick} onFav={onFav} />
      </section>
    </div>
  );
}
