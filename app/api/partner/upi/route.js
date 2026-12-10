import { db, authUser, json } from '../../../../lib/partner/server';
import { RX } from '../../../../lib/partner/validators';

export const dynamic = 'force-dynamic';

const SCHEME = 'https:' + '//';
const VPA_URL = SCHEME + 'https://razorpay.com' + '/v1/payments/validate/vpa';

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const b = await request.json().catch(() => null);
  const upi = String(b?.upi || '').trim().toLowerCase();
  if (!RX.upi.test(upi)) return json({ error: 'Enter a valid UPI ID, like name@okaxis.' }, 422);

  const { data: cur } = await db.from('drivers').select('id').eq('id', user.id).maybeSingle();
  if (!cur) return json({ error: 'Complete your profile first.' }, 409);

  let name = null;
  if (process.env.RAZORPAY_VPA_CHECK === 'on' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    try {
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const res = await fetch(VPA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
        body: JSON.stringify({ vpa: upi }),
        cache: 'no-store'
      });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d) return json({ error: 'UPI check is unavailable right now. Please try again.' }, 503);
      if (d.success !== true) return json({ error: 'This UPI ID is not valid.' }, 422);
      name = d.customer_name || null;
    } catch {
      return json({ error: 'UPI check is unavailable right now. Please try again.' }, 503);
    }
  }

  await db.from('drivers').update({ upi_id: upi, upi_name: name, upi_verified: true }).eq('id', user.id);
  return json({ ok: true, upi, name });
}
