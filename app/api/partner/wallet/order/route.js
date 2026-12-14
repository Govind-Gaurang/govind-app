import { randomUUID } from 'crypto';
import { db, authUser, json } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const RZP_ORDERS_API = SCHEME + 'api.' + 'razorpay.com' + '/v1/orders';

const RATES = {
  bike: { shift: 1500, day: 2500, month: 49900 },
  auto: { shift: 2200, day: 3900, month: 79900 },
  cab: { shift: 3900, day: 6900, month: 119900 },
  eeco: { month: 99900 },
  chhota_hathi: { month: 119900 },
  bolero: { month: 169900 },
  medium_truck: { month: 219900 },
  heavy_truck: { month: 299900 },
  container: { month: 349900 }
};

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);

  const b = await request.json().catch(() => ({}));
  const kind = String(b.kind || '');
  if (!['shift', 'day', 'month'].includes(kind)) {
    return json({ error: 'Please select a valid SaaS Pass.' }, 400);
  }

  const { data: d } = await db.from('drivers').select('id,vehicle_type').eq('id', user.id).maybeSingle();
  if (!d) return json({ error: 'Profile not found.' }, 404);

  const veh = RATES[d.vehicle_type] ? d.vehicle_type : 'bike';
  const basePaise = RATES[veh]?.[kind];
  if (!basePaise) {
    return json({ error: 'Only 30-Day Monthly SaaS Pass is available for commercial goods & truck vehicles.' }, 400);
  }

  const feePaise = Math.round(basePaise * 0.024);
  const totalPaise = basePaise + feePaise;

  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !keySecret) return json({ error: 'Payment gateway not configured yet.' }, 503);

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const rzpRes = await fetch(RZP_ORDERS_API, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: totalPaise, currency: 'INR', receipt: `gv_${kind}_${Date.now()}` })
  });
  const rzp = await rzpRes.json();
  if (!rzpRes.ok || !rzp.id) return json({ error: rzp?.error?.description || 'Could not create order.' }, 502);

  await db.from('rzp_orders').insert({
    id: randomUUID(),
    order_id: rzp.id,
    driver_id: d.id,
    kind,
    base_paise: basePaise,
    fee_paise: feePaise,
    total_paise: totalPaise,
    status: 'created'
  });

  return json({ orderId: rzp.id, amount: totalPaise, keyId, kind });
}
