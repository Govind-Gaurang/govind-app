import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const ORDERS_TABLE = 'tile_orders';
const FROM_TAG = '[FROM TILES/CIVIL APP]';
const FAC_COLS = 'id,name,business_name,owner_phone,address,lat,lon';
const RIDE_COLS = 'id,status,vehicle,km,created_at,driver_id,pickup_text,drop_text,stop_text';
const DRIVER_VISIBLE = ['accepted', 'arrived', 'started'];

const fail = (error, status = 400) => NextResponse.json({ error }, { status });
const tenDigits = (v) => String(v || '').replace(/\D/g, '').slice(-10);
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const num = (v, max) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
};

export async function POST(request) {
  const b = await request.json().catch(() => null);
  if (!b) return fail('Invalid request.');

  const phone = tenDigits(b.buyerPhone);
  const name = clean(b.buyerName, 80);
  const factoryId = clean(b.factoryId, 64);
  const boxes = Math.round(num(b.boxes, 100000));
  if (phone.length !== 10 || !name) return fail('Enter your name and a valid 10-digit mobile number.');
  if (!factoryId) return fail('Factory is missing.');
  if (boxes < 1) return fail('Enter the number of boxes.');

  const fr = await db.from('tile_factories').select(FAC_COLS).eq('id', factoryId).maybeSingle();
  if (fr.error || !fr.data) return fail('Factory not found.', 404);
  const fac = fr.data;
  const factoryName = fac.business_name || fac.name || clean(b.factoryName, 120) || 'Factory';

  const row = {
    factory_id: fac.id,
    factory_name: factoryName,
    buyer_name: name,
    buyer_phone: phone,
    buyer_type: 'BUYER',
    design_code: clean(b.designCode, 80),
    boxes,
    total_tonnes: Math.round(num(b.totalTonnes, 1000) * 100) / 100,
    total_inr: Math.round(num(b.totalInr, 1000000000)),
    drop_address: clean(b.dropAddress, 300) || 'Buyer live GPS location (set while booking the truck)',
    status: 'CONFIRMED'
  };

  const since = new Date(Date.now() - 120000).toISOString();
  const dup = await db.from(ORDERS_TABLE).select('id').eq('buyer_phone', phone).eq('factory_id', fac.id).eq('design_code', row.design_code).eq('boxes', boxes).gte('created_at', since).limit(1);
  let order = !dup.error && Array.isArray(dup.data) && dup.data[0] ? dup.data[0] : null;

  if (!order) {
    let ins = await db.from(ORDERS_TABLE).insert(row).select('id').single();
    if (ins.error) {
      const rest = { ...row };
      delete rest.buyer_type;
      ins = await db.from(ORDERS_TABLE).insert(rest).select('id').single();
    }
    if (ins.error || !ins.data) return fail('Could not save the order. Please try again.', 500);
    order = ins.data;
  }

  return NextResponse.json({
    order: { id: order.id },
    factory: { id: fac.id, name: factoryName, address: fac.address || '', lat: fac.lat == null ? '' : fac.lat, lon: fac.lon == null ? '' : fac.lon }
  }, { status: 201 });
}
export async function GET(request) {
  const phone = tenDigits(new URL(request.url).searchParams.get('phone'));
  if (phone.length !== 10) return fail('A valid 10-digit mobile number is required.');
  const variants = [phone, '91' + phone, '+91' + phone];

  let r = await db.from(ORDERS_TABLE).select('*').in('buyer_phone', variants).order('created_at', { ascending: false }).limit(15);
  if (r.error) r = await db.from(ORDERS_TABLE).select('*').in('buyer_phone', variants).limit(15);
  if (r.error) return fail('Could not load orders.', 500);
  const orders = Array.isArray(r.data) ? r.data : [];

  const facMap = {};
  const ids = Array.from(new Set(orders.map((o) => o.factory_id).filter((x) => x !== null && x !== undefined)));
  if (ids.length) {
    const f = await db.from('tile_factories').select(FAC_COLS).in('id', ids);
    (Array.isArray(f.data) ? f.data : []).forEach((x) => { facMap[String(x.id)] = x; });
  }

  const tagged = await Promise.all(orders.map((o) =>
    db.from('rides').select(RIDE_COLS).like('stop_text', '%[ORDER ' + o.id + ']%').order('created_at', { ascending: false }).limit(5)
  ));

  const since = new Date(Date.now() - 20 * 86400000).toISOString();
  const loose = await db.from('rides').select(RIDE_COLS)
    .like('stop_text', FROM_TAG + '%')
    .like('stop_text', '%(' + phone + ')%')
    .gte('created_at', since)
    .order('created_at', { ascending: true })
    .limit(30);
  const loosePool = (Array.isArray(loose.data) ? loose.data : []).filter((x) => String(x.stop_text || '').indexOf('[ORDER ') < 0);
  const used = {};

  const rideFor = (o, i) => {
    const list = Array.isArray(tagged[i] && tagged[i].data) ? tagged[i].data : [];
    const live = list.find((x) => x.status !== 'cancelled') || null;
    if (live) return live;
    const t0 = new Date(o.created_at || 0).getTime() - 10 * 60000;
    const hit = loosePool.find((x) => !used[x.id] && x.status !== 'cancelled' && new Date(x.created_at).getTime() >= t0);
    if (hit) { used[hit.id] = true; return hit; }
    return null;
  };

  const rides = orders.map((o, i) => rideFor(o, i));
  const driverIds = Array.from(new Set(rides.filter((x) => x && x.driver_id && DRIVER_VISIBLE.indexOf(x.status) >= 0).map((x) => x.driver_id)));
  const drvMap = {};
  if (driverIds.length) {
    const d = await db.from('drivers').select('id,full_name,phone,vehicle_number').in('id', driverIds);
    (Array.isArray(d.data) ? d.data : []).forEach((x) => { drvMap[String(x.id)] = x; });
  }

  const out = orders.map((o, i) => {
    const fac = facMap[String(o.factory_id)] || {};
    const ride = rides[i];
    let rideOut = null;
    if (ride) {
      const d = ride.driver_id && DRIVER_VISIBLE.indexOf(ride.status) >= 0 ? drvMap[String(ride.driver_id)] : null;
      rideOut = {
        id: ride.id,
        status: ride.status,
        vehicle: ride.vehicle,
        km: Number(ride.km) || 0,
        created_at: ride.created_at,
        pickup_text: ride.pickup_text || '',
        drop_text: ride.drop_text || '',
        driver: d ? { name: d.full_name || 'Govind Captain', phone: tenDigits(d.phone), vehicleNo: d.vehicle_number || '' } : null
      };
    }
    return {
      id: o.id,
      created_at: o.created_at,
      status: o.status || 'CONFIRMED',
      factory_id: o.factory_id,
      factory_name: o.factory_name || fac.business_name || fac.name || '',
      design_code: o.design_code || '',
      boxes: Number(o.boxes) || 0,
      total_tonnes: Number(o.total_tonnes) || 0,
      total_inr: Number(o.total_inr) || 0,
      drop_address: o.drop_address || '',
      factory: {
        name: fac.business_name || fac.name || o.factory_name || '',
        phone: tenDigits(fac.owner_phone),
        address: fac.address || '',
        lat: fac.lat == null ? '' : fac.lat,
        lon: fac.lon == null ? '' : fac.lon
      },
      ride: rideOut
    };
  });

  return NextResponse.json({ orders: out });
}
