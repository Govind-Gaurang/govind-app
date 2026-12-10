const SCHEME = 'https:' + '//';

export function pickUrl(envValue, fallback, needPath) {
  try {
    const u = new URL(String(envValue || ''));
    if (u.protocol === 'https:' || u.protocol === 'http:') {
      if (!needPath) return u.origin;
      if (u.pathname.length > 1) return u.origin + u.pathname;
    }
  } catch {}
  return fallback;
}

export const OSRM_BASE = pickUrl(process.env.OSRM_URL, SCHEME + 'router.project-osrm.org', false);
export const OVERPASS_URL = pickUrl(process.env.OVERPASS_URL, SCHEME + 'overpass-api.de' + '/api/interpreter', true);
export const PHOTON_URL = pickUrl(process.env.PHOTON_URL, SCHEME + 'photon.komoot.io' + '/api/', true);
