import { requireDriver } from '../../../../lib/partner/session';
import { db, json } from '../../../../lib/partner/server';
import { getCustomerId } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OPEN_STATUSES = ['accepted', 'arrived', 'started'];
const MAX_BODY = 500;
const MAX_PER_RIDE = 300;

async function authorize(request, rideId, role) {
  if (!UUID_RE.test(rideId)) return { res: json({ error: 'Invalid ride.' }, 400) };
  const { data: ride } = await db.from('rides').select('id,status,customer_id,driver_id').eq('id', rideId).maybeSingle();
  if (!ride) return { res: json({ error: 'Ride not found.' }, 404) };

  if (role === 'captain') {
    const auth = await requireDriver(request);
    if (auth.res) return { res: auth.res };
    if (!ride.driver_id || String(ride.driver_id) !== String(auth.driver.id)) {
      return { res: json({ error: 'This ride is not assigned to you.' }, 403) };
    }
  } else if (String(ride.customer_id) !== getCustomerId(request)) {
    return { res: json({ error: 'This ride does not belong to you.' }, 403) };
  }
  return { ride };
}

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const rideId = String(sp.get('rideId') || '');
  const role = sp.get('as') === 'captain' ? 'captain' : 'rider';
  const a = await authorize(request, rideId, role);
  if (a.res) return a.res;

  const { data, error } = await db.from('ride_messages')
    .select('id,sender,body,created_at')
    .eq('ride_id', rideId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) return json({ error: 'Could not load messages.' }, 500);
  const messages = (Array.isArray(data) ? data : []).slice().reverse();
  return json({ messages, status: a.ride.status });
}

export async function POST(request) {
  const b = await request.json().catch(() => null);
  if (!b) return json({ error: 'Invalid request.' }, 400);
  const rideId = String(b.rideId || '');
  const role = b.sender === 'captain' ? 'captain' : b.sender === 'rider' ? 'rider' : '';
  if (!role) return json({ error: 'Invalid sender.' }, 400);

  const body = String(b.body == null ? '' : b.body).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_BODY);
  if (!body) return json({ error: 'Message is empty.' }, 400);

  const a = await authorize(request, rideId, role);
  if (a.res) return a.res;
  if (OPEN_STATUSES.indexOf(a.ride.status) < 0) return json({ error: 'Chat is closed for this ride.' }, 409);

  const cnt = await db.from('ride_messages').select('id', { count: 'exact', head: true }).eq('ride_id', rideId);
  if ((cnt.count || 0) >= MAX_PER_RIDE) return json({ error: 'Message limit reached for this ride.' }, 429);

  const last = await db.from('ride_messages').select('created_at').eq('ride_id', rideId).eq('sender', role).order('created_at', { ascending: false }).limit(1);
  const lastAt = Array.isArray(last.data) && last.data[0] ? new Date(last.data[0].created_at).getTime() : 0;
  if (Date.now() - lastAt < 600) return json({ error: 'Please wait a moment before sending again.' }, 429);

  const { data, error } = await db.from('ride_messages').insert({ ride_id: rideId, sender: role, body }).select('id,sender,body,created_at').single();
  if (error || !data) return json({ error: 'Could not send the message.' }, 500);
  return json({ message: data }, 201);
}
