import { randomUUID } from 'crypto';
import { getSecret } from '../../../../../lib/platform/settings';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const OLA = SCHEME + 'api.olamaps.io';
const OLA_ESCAPED = OLA.replace('//', '\\/\\/');
const KEYS = { rider: 'OLA_RIDER_API_KEY', captain: 'OLA_CAPTAIN_API_KEY' };

const text = (status, body) => new Response(body, { status, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });

export async function GET(request, { params }) {
  const keyName = KEYS[params.role] || KEYS.rider;
  const segs = Array.isArray(params.path) ? params.path : [];
  if (!segs.length || segs.some((s) => !s || s === '.' || s === '..' || /[\\/]/.test(s))) return text(400, 'Bad path');
  const rel = segs.join('/');
  if (!/^tiles\//.test(rel)) return text(403, 'Only map assets allowed');

  const key = (await getSecret(keyName)) || (await getSecret(KEYS.rider)) || (await getSecret(KEYS.captain));
  if (!key) return text(503, 'Map key missing');

  const q = new URL(request.url).searchParams;
  q.delete('api_key');
  q.set('api_key', key);
  const upstream = `${OLA}/${segs.map(encodeURIComponent).join('/')}?${q.toString()}`;

  let res;
  try {
    res = await fetch(upstream, {
      headers: { 'X-Request-Id': randomUUID(), Accept: request.headers.get('accept') || '*/*' },
      signal: AbortSignal.timeout(10000),
      cache: 'no-store'
    });
  } catch {
    return text(502, 'Map service unreachable');
  }
  if (!res.ok) return text(res.status === 404 ? 404 : 502, `Upstream ${res.status}`);

  const type = res.headers.get('content-type') || 'application/octet-stream';

  if (rel.endsWith('.json') || type.includes('json')) {
    const proto = request.headers.get('x-forwarded-proto') || 'https';
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const base = `${proto}:${'//'}${host}/api/ola-maps/${params.role || 'rider'}`;
    let body = await res.text();
    body = body.split(OLA).join(base).split(OLA_ESCAPED).join(base.replace('//', '\\/\\/'));
    body = body.split(key).join('');
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600' }
    });
  }

  return new Response(await res.arrayBuffer(), {
    status: 200,
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600, s-maxage=86400' }
  });
}
