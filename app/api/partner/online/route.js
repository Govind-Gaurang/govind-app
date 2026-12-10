import { db, authUser, json, canWork } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const b = await request.json().catch(() => null);
  if (!b) return json({ error: 'Invalid JSON body.' }, 400);

  const { data: d } = await db.from('drivers').select('*').eq('id', user.id).maybeSingle();
  if (!d) return json({ error: 'Complete your profile first.', code: 'NO_PROFILE' }, 409);

  if (b.online === false) {
    await db.from('drivers').update({ online: false }).eq('id', user.id);
    return json({ online: false });
  }

  const lat = Number(b.lat);
  const lon = Number(b.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 6 || lat > 36 || lon < 68 || lon > 98) {
    return json({ error: 'Valid GPS location is required.', code: 'NO_GPS' }, 422);
  }
  if (d.kyc_status !== 'approved') return json({ error: 'Your documents are not approved yet.', code: 'KYC' }, 403);
  if (!d.upi_verified) return json({ error: 'Add a valid UPI ID first to go online.', code: 'UPI' }, 403);
  if (!(await canWork(d))) {
    return json({ error: d.plan_mode === 'pass' ? 'Your pass has expired. Buy a pass or switch to commission mode.' : 'Wallet balance is below ₹10. Recharge ₹100+ to go online.', code: 'PLAN' }, 403);
  }

  await db.from('drivers').update({ online: true, lat, lon, last_seen: new Date().toISOString() }).eq('id', user.id);
  return json({ online: true });
}
