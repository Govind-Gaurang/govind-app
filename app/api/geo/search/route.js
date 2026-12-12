import { randomUUID } from 'crypto';
import { getSecret } from '../../../../lib/platform/settings';
import { PHOTON_URL } from '../../../../lib/geo/endpoints';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const OLA = SCHEME + 'api.olamaps.io' + '/places/v1';
const KEYS = { rider: 'OLA_RIDER_API_KEY', captain: 'OLA_CAPTAIN_API_KEY' };
const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';

function distKm(a, b, c, d) {
  const R = 6371;
  const p = Math.PI / 180;
  const x = Math.sin(((c - a) * p) / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin(((d - b) * p) / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

async function ola(path, params, key) {
  const qs = new URLSearchParams({ ...params, api_key: key });
  const headers = { 'X-Request-Id': randomUUID(), Accept: 'application/json' };
  const res = await fetch(`${OLA}/${path}?${qs.toString()}`, { headers, signal: AbortSignal.timeout(6000), cache: 'no-store' });
  if (!res.ok) {
    const e = new Error(`ola_http_${res.status}`);
    e.reason = `ola_http_${res.status}`;
    throw e;
  }
  return res.json();
}

function toItem(p) {
  const loc = p.geometry?.location || {};
  const lat = Number(loc.lat);
  const lon = Number(loc.lng ?? loc.lon);
  const desc = String(p.description || p.formatted_address || '').trim();
  const parts = desc.split(',').map((s) => s.trim()).filter(Boolean);
  const name = String(p.structured_formatting?.main_text || p.name || parts[0] || '').trim();
  let area = String(p.structured_formatting?.secondary_text || '').trim();
  if (!area && parts.length) area = (parts[0] === name ? parts.slice(1) : parts).slice(0, 3).join(', ');
  return {
    id: p.place_id || `${name}-${lat}`,
    name,
    label: desc || [name, area].filter(Boolean).join(', '),
    area,
    lat: Number.isFinite(lat) ? lat : null,
    lon: Number.isFinite(lon) ? lon : null,
    placeId: p.place_id || null
  };
}

async function fallbackPhoton(q, lat, lon, hasLoc, reason) {
  try {
    const u = new URL(PHOTON_URL);
    u.searchParams.set('q', q);
    u.searchParams.set('limit', '8');
    u.searchParams.set('lang', 'en');
    if (hasLoc) {
      u.searchParams.set('lat', lat.toFixed(3));
      u.searchParams.set('lon', lon.toFixed(3));
    }
    const r = await fetch(u.toString(), { headers: { 'User-Agent': UA, Accept: 'application/json' }, cache: 'no-store' });
    const d = await r.json();
    const list = Array.isArray(d.features) ? d.features : [];
    const items = list.map((f, idx) => {
      const p = f.properties || {};
      const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [];
      const parts = [p.name, p.street, p.city || p.district, p.state].filter(Boolean);
      const km = hasLoc ? Math.round(distKm(lat, lon, Number(coords[1]), Number(coords[0])) * 10) / 10 : undefined;
      return { id: String(p.osm_id || idx), name: p.name || parts[0] || q, label: parts.join(', '), area: parts.slice(1).join(', '), lat: Number(coords[1]), lon: Number(coords[0]), km };
    }).filter((x) => Number.isFinite(x.lat) && Number.isFinite(x.lon));
    return Response.json({ items, results: items, source: 'photon', reason });
  } catch {
    return Response.json({ items: [], results: [], source: 'photon', reason });
  }
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const q = (sp.get('q') || '').trim().slice(0, 80);
  if (q.length < 2) return Response.json({ items: [], results: [] });

  const role = sp.get('app') === 'captain' ? 'captain' : 'rider';
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  const hasLoc = sp.get('lat') !== null && sp.get('lon') !== null && Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 36 && lon >= 68 && lon <= 98;

  const key = (await getSecret(KEYS[role])) || (await getSecret(KEYS.rider)) || (await getSecret(KEYS.captain));
  if (!key) return fallbackPhoton(q, lat, lon, hasLoc, 'no_key');

  try {
    const loc = hasLoc ? `${lat.toFixed(4)},${lon.toFixed(4)}` : null;
    const jobs = loc
      ? [
          ola('autocomplete', { input: q, location: loc, radius: '50000', strictbounds: 'true' }, key),
          ola('textsearch', { input: q, location: loc, radius: '50000', size: '20' }, key)
        ]
      : [ola('autocomplete', { input: q }, key)];

    const done = await Promise.allSettled(jobs);
    let preds = done.flatMap((r) => (r.status === 'fulfilled' ? r.value.predictions || [] : []));

    if (!preds.length && loc) {
      const wide = await ola('autocomplete', { input: q, location: loc }, key).catch(() => null);
      preds = wide?.predictions || [];
    }
    if (!preds.length) {
      const failed = done.find((r) => r.status === 'rejected');
      return fallbackPhoton(q, lat, lon, hasLoc, failed ? failed.reason?.reason || 'ola_empty' : 'ola_empty');
    }

    const seen = new Set();
    let items = [];
    for (const p of preds) {
      const it = toItem(p);
      if (!it.name) continue;
      const k = it.placeId || `${it.name}|${it.lat}|${it.lon}`;
      if (seen.has(k)) continue;
      seen.add(k);
      items.push(it);
    }

    const missing = items.filter((i) => i.lat === null && i.placeId).slice(0, 6);
    await Promise.all(missing.map(async (i) => {
      try {
        const d = await ola('details', { place_id: i.placeId }, key);
        const l = d.result?.geometry?.location || d.geometry?.location || {};
        const la = Number(l.lat);
        const lo = Number(l.lng ?? l.lon);
        if (Number.isFinite(la) && Number.isFinite(lo)) {
          i.lat = la;
          i.lon = lo;
        }
      } catch {}
    }));

    items = items.filter((i) => i.lat !== null && i.lon !== null);
    if (!items.length) return fallbackPhoton(q, lat, lon, hasLoc, 'ola_no_coordinates');

    if (hasLoc) {
      items.forEach((i) => { i.km = Math.round(distKm(lat, lon, i.lat, i.lon) * 10) / 10; });
      items.sort((a, b) => a.km - b.km);
    }
    const top = items.slice(0, 10);
    return Response.json({ items: top, results: top, near: hasLoc, source: 'ola' });
  } catch (e) {
    return fallbackPhoton(q, lat, lon, hasLoc, e.reason || 'ola_error');
  }
}
