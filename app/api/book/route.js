export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const MARKER = process.env.TRAVELPAYOUTS_MARKER || '817703';
const CUELINKS_CID = process.env.CUELINKS_CID || '340629';
const PRICES_API = SCHEME + 'api.' + 'travelpayouts.com' + '/aviasales/v3/prices_for_dates';
const AVIASALES = SCHEME + 'www.' + 'aviasales.com';
const CUELINKS = SCHEME + 'linksredirect.' + 'com';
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
const slug = (s) => cleanPlace(s).toLowerCase().replace(/\s+/g, '-');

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

function bus(b) {
  const from = cleanPlace(b.from);
  const to = cleanPlace(b.to);
  const date = String(b.date || '');
  if (from.length < 2 || to.length < 2) return reply({ error: 'Choose both places.' }, 422);
  if (slug(from) === slug(to)) return reply({ error: 'From and To must be different.' }, 422);
  if (!validDate(date) || date < todayIST()) return reply({ error: 'Choose a valid date.' }, 422);

  const [y, m, d] = date.split('-');
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1];
  const redbus = new URL(`/bus-tickets/${slug(from)}-to-${slug(to)}`, SCHEME + 'www.' + 'redbus.in');
  redbus.searchParams.set('fromCityName', from);
  redbus.searchParams.set('toCityName', to);
  redbus.searchParams.set('onward', `${d}-${mon}-${y}`);
  const abhibus = new URL('/', SCHEME + 'www.' + 'abhibus.com');

  return reply({
    mode: 'BUS', from, to, date,
    links: [
      { label: 'Search on RedBus', url: cuelinks(redbus.toString()) },
      { label: 'Search on AbhiBus', url: cuelinks(abhibus.toString()) }
    ],
    note: 'The operator site opens in a new tab. The date is passed to RedBus; on AbhiBus pick the route and date again.'
  });
}

function hotel(b) {
  const city = cleanPlace(b.city);
  const checkIn = String(b.checkIn || '');
  const checkOut = String(b.checkOut || '');
  const guests = Math.min(9, Math.max(1, Math.floor(Number(b.guests) || 1)));
  if (city.length < 2) return reply({ error: 'Choose a city.' }, 422);
  if (!validDate(checkIn) || !validDate(checkOut)) return reply({ error: 'Choose valid dates.' }, 422);
  if (checkIn < todayIST()) return reply({ error: 'Check-in date is in the past.' }, 422);
  const nights = daysBetween(checkIn, checkOut);
  if (nights < 1 || nights > 30) return reply({ error: 'Check-out must be 1 to 30 nights after check-in.' }, 422);

  const target = new URL('/searchresults.html', SCHEME + 'www.' + 'booking.com');
  target.searchParams.set('ss', city);
  target.searchParams.set('checkin', checkIn);
  target.searchParams.set('checkout', checkOut);
  target.searchParams.set('group_adults', String(guests));
  target.searchParams.set('no_rooms', '1');
  target.searchParams.set('selected_currency', 'INR');

  const template = process.env.HOTEL_REDIRECT_TEMPLATE;
  const url = template && template.includes('{url}') ? template.replace('{url}', encodeURIComponent(target.toString())) : cuelinks(target.toString());
  return reply({ mode: 'HOTEL', city, checkIn, checkOut, guests, nights, links: [{ label: 'See hotels in ' + city, url }], note: 'Hotels open on Booking.com in a new tab.' });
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
