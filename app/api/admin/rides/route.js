import { db, json } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const OWNER_PIN = process.env.ADMIN_PIN || '1234';
function checkAdmin(request) {
  const pin = request.headers.get('x-admin-pin') || '';
  return pin === OWNER_PIN;
}

const VEHICLE_IDS = ['BIKE', 'AUTO', 'CAB', 'CAB_PREMIUM', 'PARCEL', 'EECO', 'CHHOTA_HATHI', 'BOLERO', 'TRUCK', 'MEDIUM_TRUCK', 'HEAVY_TRUCK', 'CONTAINER'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FROM_TAG = '[FROM TILES/CIVIL APP]';
const IST_MS = 330 * 60 * 1000;

export async function GET(request) {
  if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
  const view = new URL(request.url).searchParams.get('view') || 'all';
  const dayStart = new Date(Math.floor((Date.now() + IST_MS) / 86400000) * 86400000 - IST_MS).toISOString();

  const [stats, tilesTotal, tilesToday, recent] = await Promise.all([
    db.rpc('admin_ride_stats', { p_today: dayStart }),
    db.from('rides').select('id', { count: 'exact', head: true }).like('stop_text', FROM_TAG + '%'),
    db.from('rides').select('id', { count: 'exact', head: true }).like('stop_text', FROM_TAG + '%').gte('created_at', dayStart),
    db.from('rides')
      .select('id,created_at,status,vehicle,km,fare_paise,wallet_used_paise,tip_paise,pay_mode,pickup_text,drop_text,stop_text,city,state_name')
      .order('created_at', { ascending: false })
      .limit(40)
  ]);
  if (stats.error) return json({ error: stats.error.message + ' (Run the Step C SQL first.)' }, 500);

  const rides = (Array.isArray(recent.data) ? recent.data : []).map((r) => ({
    id: r.id,
    created_at: r.created_at,
    status: r.status,
    vehicle: String(r.vehicle || '').toUpperCase(),
    km: Number(r.km) || 0,
    fare_inr: Math.round((Number(r.fare_paise || 0) + Number(r.wallet_used_paise || 0) + Number(r.tip_paise || 0)) / 100),
    pay_mode: r.pay_mode,
    pickup_text: r.pickup_text || '',
    drop_text: r.drop_text || '',
    stop_text: r.stop_text || '',
    city: r.city || '',
    state_name: r.state_name || '',
    from_tiles: String(r.stop_text || '').indexOf(FROM_TAG) === 0
  }));

  const out = {
    stats: stats.data || {},
    tiles: { today: tilesToday.count || 0, total: tilesTotal.count || 0 },
    recent: rides,
    since: dayStart
  };

  if (view !== 'live') {
    const z = await db.from('service_zones').select('*')
      .order('state_name', { ascending: true })
      .order('district', { ascending: true })
      .order('taluka', { ascending: true })
      .range(0, 999);
    if (z.error) return json({ error: z.error.message + ' (Run the Step C SQL first.)' }, 500);
    out.zones = Array.isArray(z.data) ? z.data : [];
  }
  return json(out);
}

export async function POST(request) {
  if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
  const b = await request.json().catch(() => null);
  if (!b || b.action !== 'save_zone') return json({ error: 'Invalid request.' }, 400);

  const id = String(b.id || '');
  if (!UUID_RE.test(id)) return json({ error: 'Invalid zone id.' }, 400);

  const patch = {};
  if (typeof b.is_active === 'boolean') patch.is_active = b.is_active;
  if (typeof b.allow_heavy_truck === 'boolean') patch.allow_heavy_truck = b.allow_heavy_truck;
  if (Array.isArray(b.disabled_vehicles)) {
    patch.disabled_vehicles = Array.from(new Set(b.disabled_vehicles.map((v) => String(v).toUpperCase()).filter((v) => VEHICLE_IDS.indexOf(v) >= 0)));
  }
  if (Object.keys(patch).length === 0) return json({ error: 'Nothing to update.' }, 400);
  patch.updated_at = new Date().toISOString();

  const { data, error } = await db.from('service_zones').update(patch).eq('id', id).select('*').single();
  if (error) return json({ error: error.message }, error.code === 'PGRST116' ? 404 : 500);
  return json({ ok: true, row: data });
}
