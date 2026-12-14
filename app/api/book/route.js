import { BUS_OPERATORS } from '../../../lib/travel/data';
import { abhiCities } from '../../../lib/travel/bus';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const MARKER = process.env.TRAVELPAYOUTS_MARKER || '817703';
const CUELINKS_CID = process.env.CUELINKS_CID || '340629';
const PRICES_API = SCHEME + 'api.' + 'travelpayouts.com' + '/aviasales/v3/prices_for_dates';
const AVIASALES = SCHEME + 'www.' + 'aviasales.com';
const CUELINKS = SCHEME + 'linksredirect.' + 'com';
const ABHIBUS = SCHEME + 'www.' + 'abhibus.com';
const MMT = SCHEME + 'www.' + 'makemytrip.com';
const CLEARTRIP = SCHEME + 'www.' + 'cleartrip.com';
const hits = new Map();

const AIRLINES = { '6E': 'IndiGo', AI: 'Air India', IX: 'Air India Express', SG: 'SpiceJet', QP: 'Akasa Air', UK: 'Vistara', EK: 'Emirates', BA: 'British Airways', EY: 'Etihad', QR: 'Qatar Airways', SQ: 'Singapore Airlines' };

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function throttled(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 30;
}

const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

function daysBetween(a, b) {
  const p = (s) => Date.UTC(...s.split('-').map((v, i) => (i === 1 ? Number(v) - 1 : Number(v))));
  return Math.round((p(b) - p(a)) / 86400000);
}

const cleanPlace = (s) => String(s || '').replace(/[^\p{L}\p{N}\s.\-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const ddmmyyyy = (iso) => iso.split('-').reverse().join('-');

function cuelinks(target) {
  const u = new URL(CUELINKS);
  u.searchParams.set('cid', CUELINKS_CID);
  u.searchParams.set('source', 'linkkit');
  u.searchParams.set('url', target);
  return u.toString();
}

function aviasalesSearchUrl(origin, destination, date, pax) {
  const [, mm, dd] = date.split('-');
  const u = new URL(`/search/${origin}${dd}${mm}${destination}${pax}`, AVIASALES);
  u.searchParams.set('marker', MARKER);
  return u.toString();
}
async function flights(b) {
  const origin = String(b.origin || '').toUpperCase();
  const destination = String(b.destination || '').toUpperCase();
  const date = String(b.date || '');
  const pax = Math.min(9, Math.max(1, Math.floor(Number(b.pax) || 1)));
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination)) return reply({ error: 'Choose both airports from the list.' }, 422);
  if (origin === destination) return reply({ error: 'From and To airports must be different.' }, 422);
  if (!validDate(date)) return reply({ error: 'Choose a valid date.' }, 422);
  const today = todayIST();
  if (date < today) return reply({ error: 'The date is in the past.' }, 422);
  if (daysBetween(today, date) > 360) return reply({ error: 'Flights can be searched up to 360 days ahead.' }, 422);

  const searchUrl = aviasalesSearchUrl(origin, destination, date, pax);
  const base = { mode: 'FLIGHT', origin, destination, date, pax, searchUrl };

  const token = process.env.TRAVELPAYOUTS_TOKEN;
  if (!token) return reply({ ...base, status: 'unavailable', offers: [], message: 'Live fare lookup is not available right now. Check live airlines on Aviasales.' });

  const url = new URL(PRICES_API);
  url.searchParams.set('origin', origin);
  url.searchParams.set('destination', destination);
  url.searchParams.set('departure_at', date);
  url.searchParams.set('one_way', 'true');
  url.searchParams.set('currency', 'inr');
  url.searchParams.set('sorting', 'price');
  url.searchParams.set('unique', 'false');
  url.searchParams.set('limit', '10');
  url.searchParams.set('page', '1');
  url.searchParams.set('token', token);

  let body;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!res.ok) return reply({ ...base, status: 'unavailable', offers: [], message: 'Live fare lookup is not available right now. Check live airlines on Aviasales.' });
    body = await res.json();
  } catch {
    return reply({ ...base, status: 'unavailable', offers: [], message: 'Live fare lookup is not available right now. Check live airlines on Aviasales.' });
  }

  const rows = Array.isArray(body?.data) ? body.data : [];
  const offers = rows
    .filter((r) => typeof r.departure_at === 'string' && String(r.departure_at).slice(0, 10) === date && Number(r.price) > 0)
    .map((r) => {
      let link = null;
      if (typeof r.link === 'string' && r.link.startsWith('/')) {
        const l = new URL(r.link, AVIASALES);
        l.searchParams.set('marker', MARKER);
        link = l.toString();
      }
      return {
        price: Math.round(Number(r.price)),
        currency: String(body.currency || 'inr').toUpperCase(),
        airline: AIRLINES[r.airline] || r.airline || '',
        flightNumber: r.flight_number ? `${r.airline || ''}${r.flight_number}` : '',
        departTime: String(r.departure_at).slice(11, 16),
        transfers: Number(r.transfers ?? r.number_of_changes ?? 0),
        durationMin: Number(r.duration_to ?? r.duration ?? 0) || null,
        link: link || searchUrl
      };
    })
    .sort((a, b) => a.price - b.price)
    .slice(0, 6);

  if (offers.length === 0) {
    return reply({
      ...base,
      status: 'none',
      offers: [],
      message: 'Sorry, no flights found on this exact date.',
      detail: 'Fares shown here come from recent searches, so a flight may still operate. Check live airlines on Aviasales.'
    });
  }
  return reply({ ...base, status: 'ok', offers, message: `${offers.length} fares found from recent searches. Final price and seats are confirmed on Aviasales.` });
}
async function verifiedCity(p) {
  const id = String(p?.id ?? p?.abhiId ?? '');
  const city = cleanPlace(p?.city);
  if (!/^\d{1,7}$/.test(id) || city.length < 2) return null;
  const rows = await abhiCities(city).catch(() => []);
  return rows.find((r) => r.id === id) || null;
}

async function bus(b) {
  const date = String(b.date || '');
  if (!validDate(date) || date < todayIST()) return reply({ error: 'Choose a valid date.' }, 422);
  const [from, to] = await Promise.all([verifiedCity(b.from), verifiedCity(b.to)]);
  if (!from || !to) return reply({ error: 'Choose both places from the list.' }, 422);
  if (from.id === to.id) return reply({ error: 'From and To must be different.' }, 422);

  const abhi = new URL(`/bus_search/${encodeURIComponent(from.city)}/${from.id}/${encodeURIComponent(to.city)}/${to.id}/${ddmmyyyy(date)}/O`, ABHIBUS);

  const operators = BUS_OPERATORS.map((o) => ({ key: o.key, name: o.name, url: o.affiliate ? cuelinks(o.url) : o.url }));
  return reply({
    mode: 'BUS',
    from: from.city,
    to: to.city,
    date,
    links: [
      { label: 'Search buses on AbhiBus (GSRTC & Private)', url: cuelinks(abhi.toString()), prefilled: true }
    ],
    operators,
    note: 'AbhiBus opens with the route and date filled in (including GSRTC & Private buses). Operator buttons open the operator\'s own site.'
  });
}

function hotel(b) {
  const city = cleanPlace(b.city);
  const checkIn = String(b.checkIn || '');
  const checkOut = String(b.checkOut || '');
  const adults = Math.min(12, Math.max(1, Math.floor(Number(b.guests) || 1)));
  const rooms = Math.min(5, Math.max(1, Math.floor(Number(b.rooms) || 1)));
  if (city.length < 2) return reply({ error: 'Choose a city.' }, 422);
  if (!validDate(checkIn) || !validDate(checkOut)) return reply({ error: 'Choose valid dates.' }, 422);
  if (checkIn < todayIST()) return reply({ error: 'Check-in date is in the past.' }, 422);
  const nights = daysBetween(checkIn, checkOut);
  if (nights < 1 || nights > 30) return reply({ error: 'Check-out must be 1 to 30 nights after check-in.' }, 422);
  if (adults < rooms) return reply({ error: 'Rooms cannot be more than guests.' }, 422);

  const mmt = new URL('/hotels/', MMT);
  const ct = new URL('/hotels', CLEARTRIP);

  const links = [
    { label: `See ${city} hotels on MakeMyTrip`, url: cuelinks(mmt.toString()) },
    { label: `See ${city} hotels on Cleartrip`, url: cuelinks(ct.toString()) }
  ];

  return reply({
    mode: 'HOTEL',
    city,
    checkIn,
    checkOut,
    guests: adults,
    rooms,
    nights,
    links,
    note: 'Live room prices in ₹ are shown on MakeMyTrip & Cleartrip. Prices and availability can change until you book.'
  });
}

export async function POST(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return reply({ error: 'Too many searches. Please wait a minute.' }, 429);
  const b = await request.json().catch(() => null);
  if (!b) return reply({ error: 'Invalid request.' }, 400);
  const mode = String(b.mode || '').toUpperCase();
  if (mode === 'FLIGHT') return flights(b);
  if (mode === 'BUS') return bus(b);
  if (mode === 'HOTEL') return hotel(b);
  return reply({ error: 'Choose Flight, Bus or Hotel.' }, 400);
}
