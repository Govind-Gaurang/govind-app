import { requireDriver } from '../../../../../lib/partner/session';
import { db, json } from '../../../../../lib/partner/server';
import { KINDS, priceBreakdown, rzpFetch } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const d = auth.driver;
  const b = await request.json().catch(() => null);
  const kind = String(b?.kind || '');
  if (!KINDS.includes(kind)) return json({ error: 'Select a valid plan.' }, 422);

  const veh = d.vehicle_type || 'bike';
  const plan = priceBreakdown(veh, kind);
  if (!plan) return json({ error: 'Invalid vehicle pricing.' }, 422);

  const { data: passes } = await db
    .from('partner_passes')
    .select('kind')
    .eq('driver_id', d.id)
    .gt('ends_at', new Date().toISOString());

  const hasDay = (passes || []).some((p) => p.kind === 'day');
  const hasMonth = (passes || []).some((p) => p.kind === 'month');
  if (hasMonth) return json({ error: 'Month Pass is already active.' }, 409);
  if (kind !== 'month' && hasDay) return json({ error: 'Day Pass is already active until 12:00 Midnight.' }, 409);

  try {
    const { data: order, keyId } = await rzpFetch('/orders', {
      amount: plan.totalPaise,
      currency: 'INR',
      receipt: `gc_${kind}_${Date.now()}`,
      notes: { driverId: d.id, kind, vehicle: veh }
    });

    await db.from('rzp_orders').insert({
      rzp_order_id: order.id,
      driver_id: d.id,
      kind,
      vehicle_type: veh,
      base_paise: plan.basePaise,
      fee_paise: plan.feePaise,
      total_paise: plan.totalPaise
    });

    return json({ orderId: order.id, amount: order.amount, keyId, plan });
  } catch (e) {
    return json({ error: e?.message || 'Could not start payment.' }, 502);
  }
}

export async function GET(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const orderId = new URL(request.url).searchParams.get('orderId') || '';
  if (!orderId) return json({ error: 'Missing orderId.' }, 400);

  const { data: row } = await db
    .from('rzp_orders')
    .select('*')
    .eq('rzp_order_id', orderId)
    .eq('driver_id', auth.driver.id)
    .maybeSingle();

  if (!row) return json({ error: 'Order not found.' }, 404);

  if (row.status !== 'paid') {
    try {
      const { data: list } = await rzpFetch(`/orders/${orderId}/payments`);
      const captured = (list?.items || []).find((p) => p.status === 'captured');
      if (captured) {
        await db.rpc('activate_rzp_order', {
          p_order: orderId,
          p_payment: captured.id,
          p_paid_paise: Number(captured.amount)
        });
        const { data: fresh } = await db.from('rzp_orders').select('*').eq('id', row.id).single();
        return json({ order: fresh });
      }
    } catch {}
  }

  return json({ order: row });
}
