import { requireDriver } from '../../../../../lib/partner/session';
import { json } from '../../../../../lib/partner/server';
import { getPlanForVehicle, createRazorpayOrder } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const b = await request.json().catch(() => null);
  const kind = String(b?.kind || '');
  const plan = getPlanForVehicle(auth.driver.vehicle_type, kind);
  if (!plan) return json({ error: 'Select a valid plan (day, month, or topup100).' }, 422);

  try {
    const order = await createRazorpayOrder({
      amountPaise: plan.paise,
      receipt: `cap_${kind}_${Date.now()}`,
      notes: { driverId: auth.driver.id, kind, vehicle: auth.driver.vehicle_type || 'bike' }
    });
    return json({ order, plan });
  } catch (e) {
    return json({ error: e?.message || 'Payment setup error.' }, 502);
  }
}
