const KEY = 'rg_places_v1';
const round = (v) => Math.round(v * 1000) / 1000;
const same = (a, b) => a.name === b.name && round(a.lat) === round(b.lat) && round(a.lon) === round(b.lon);

export function loadPlaces() {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

function write(list) {
  const next = list.slice(0, 20);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function isFav(list, place) {
  return list.some((p) => p.fav && same(p, place));
}

export function addRecent(place) {
  const list = loadPlaces();
  const old = list.find((p) => same(p, place));
  const rest = list.filter((p) => !same(p, place));
  return write([{ name: place.name, area: place.area || '', lat: place.lat, lon: place.lon, fav: !!old?.fav, at: Date.now() }, ...rest]);
}

export function toggleFav(place) {
  const list = loadPlaces();
  const i = list.findIndex((p) => same(p, place));
  if (i === -1) return write([{ name: place.name, area: place.area || '', lat: place.lat, lon: place.lon, fav: true, at: Date.now() }, ...list]);
  list[i] = { ...list[i], fav: !list[i].fav };
  return write(list);
}
