const SCHEME = 'https:' + '//';
const ABHI = SCHEME + 'www.' + 'abhibus.com';
const REDBUS = SCHEME + 'www.' + 'redbus.in';
const UA = process.env.GEO_USER_AGENT || 'GovindRider/1.0 (contact: support@govind.shop)';
const cache = new Map();

function recall(key) {
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return { value: hit.value };
  cache.delete(key);
  return null;
}

function remember(key, ttl, value) {
  if (cache.size > 2000) cache.clear();
  cache.set(key, { exp: Date.now() + ttl, value });
  return value;
}

export async function abhiCities(term) {
  const key = `abhi:${term.toLowerCase()}`;
  const hit = recall(key);
  if (hit) return hit.value;
  const url = new URL('/abus-autocompleter/api/v1/results', ABHI);
  url.searchParams.set('s', term);
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000), cache: 'no-store' });
  if (!res.ok) throw new Error(`abhibus_${res.status}`);
  const raw = await res.json();
  const rows = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  const out = rows
    .map((r) => ({ id: String(r.id ?? ''), city: String(r.display_text ?? '').trim(), state: String(r.state_name ?? '').trim() }))
    .filter((r) => /^\d{1,7}$/.test(r.id) && r.city);
  return remember(key, 10 * 60 * 1000, out);
}

export async function resolveAbhiCity(name, state) {
  const rows = await abhiCities(name);
  const n = name.toLowerCase();
  const s = String(state || '').toLowerCase();
  return rows.find((r) => r.city.toLowerCase() === n && (!s || r.state.toLowerCase() === s)) || rows.find((r) => r.city.toLowerCase() === n) || rows[0] || null;
}

export async function redbusIds(fromSlug, toSlug) {
  const key = `rb:${fromSlug}>${toSlug}`;
  const hit = recall(key);
  if (hit) return hit.value;
  try {
    const url = new URL(`/bus-tickets/${fromSlug}-to-${toSlug}`, REDBUS);
    const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(4000), cache: 'no-store' });
    const loc = res.headers.get('location');
    if (loc) {
      const p = new URL(loc, REDBUS).searchParams;
      const fromId = p.get('fromCityId') || '';
      const toId = p.get('toCityId') || '';
      if (/^\d+$/.test(fromId) && /^\d+$/.test(toId)) return remember(key, 24 * 3600 * 1000, { fromId, toId });
    }
  } catch {}
  return remember(key, 10 * 60 * 1000, null);
}
