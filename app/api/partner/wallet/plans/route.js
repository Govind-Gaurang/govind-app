import { db, json } from '../../../../../lib/partner/server';
import { requireDriver } from '../../../../../lib/partner/session';
import { KINDS, priceBreakdown } from '../../../../../lib/partner/razorpay';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireDriver(request);
  if (auth.res) return auth.res;
  const d = auth.driver;
  const veh = d.vehicle_type || 'bike';

  const { data: passes } = await db
    .from('partner_passes')
    .select('kind,starts_at,ends_at')
    .eq('driver_id', d.id)
    .gt('ends_at', new Date().toISOString())
    .order('ends_at', { ascending: false });

  const activeList = passes || [];
  const hasDay = activeList.some((p) => p.kind === 'day');
  const hasMonth = activeList.some((p) => p.kind === 'month');
  const current = activeList[0] || null;

  const plans = KINDS.map((kind) => {
    const p = priceBreakdown(veh, kind);
    let lockReason = null;
    if (hasMonth) lockReason = 'MONTH_ACTIVE';
    else if (kind !== 'month' && hasDay) lockReason = 'DAY_ACTIVE';
    return { ...p, locked: !!lockReason, lockReason };
  });

  return json({
    vehicle: veh,
    walletInr: Math.round((Number(d.wallet_paise) || 0) / 100),
    planMode: d.plan_mode,
    current,
    plans
  });
}
