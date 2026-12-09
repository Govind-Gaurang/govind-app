'use client';

import { PICKUP_MSG } from './hooks';
import { isFav } from './storage';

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

export default function HomeStep({ pickup, onLocate, onOpenSearch, onMic, voiceOk, recents, nearby, onPick, onFav }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ width: 12, height: 12, borderRadius: 99, background: '#16A34A', flex: '0 0 12px' }} />
        <div style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600 }}>
          <small style={{ color: '#15803D', display: 'block' }}>Your location</small>
          {pickup.state === 'ok' ? pickup.text : PICKUP_MSG[pickup.state]}
        </div>
        <button type="button" onClick={onLocate} style={{ padding: '8px 12px', borderRadius: 10, border: 0, background: '#16A34A', color: '#fff', fontWeight: 700, fontSize: 12 }}>GPS</button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={onOpenSearch} style={{ flex: 1, textAlign: 'left', padding: '15px 14px', borderRadius: 14, border: '1.5px solid #0F172A', background: '#fff', fontSize: 16, fontWeight: 700 }}>🔍 Where are you going?</button>
        {voiceOk && <button type="button" onClick={onMic} aria-label="Voice search" style={{ padding: '0 14px', borderRadius: 14, border: '1.5px solid #111', background: '#FACC15', fontWeight: 800, fontSize: 14 }}>🎤 बोलें</button>}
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
