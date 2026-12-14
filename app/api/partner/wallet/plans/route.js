import { db, authUser, json } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const RATES = {
  bike: { shift: 15, day: 25, month: 499 },
  auto: { shift: 22, day: 39, month: 799 },
  cab: { shift: 39, day: 69, month: 1199 },
  eeco: { month: 999 },
  chhota_hathi: { month: 1199 },
  bolero: { month: 1699 },
  medium_truck: { month: 2199 },
  heavy_truck: { month: 2999 },
  container: { month: 3499 }
};

function activeShiftWindow() {
  const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
  const h = ist.getUTCHours();
  if (h >= 8 && h < 12) return { code: '8-12', label: '8:00 AM – 12:00 PM', open: true };
  if (h >= 12 && h < 16) return { code: '12-16', label: '12:00 PM – 4:00 PM', open: true };
  if (h >= 16 && h < 19) return { code: '16-19', label: '4:00 PM – 7:00 PM', open: true };
  if (h >= 19 && h < 23) return { code: '19-23', label: '7:00 PM – 11:00 PM', open: true };
  return { code: 'closed', label: 'Shifts: 8–12, 12–4, 4–7, 7–11', open: false };
}

export async function GET(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);

  const { data: d } = await db.from('drivers').select('id,vehicle_type,wallet_paise,plan_mode').eq('id', user.id).maybeSingle();
  if (!d) return json({ error: 'Profile not found.' }, 404);

  const { data: cur } = await db.from('partner_passes')
    .select('id,kind,starts_at,ends_at')
    .eq('driver_id', d.id)
    .gt('ends_at', new Date().toISOString())
    .order('ends_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const veh = RATES[d.vehicle_type] ? d.vehicle_type : 'bike';
  const r = RATES[veh];
  const shift = activeShiftWindow();
  const hasPass = !!cur;

  const mk = (kind, baseInr, locked) => {
    const feeInr = Number((baseInr * 0.024).toFixed(2));
    return { kind, baseInr, feeInr, totalInr: Number((baseInr + feeInr).toFixed(2)), locked };
  };

  const plans = [];
  if (r.shift) plans.push(mk('shift', r.shift, hasPass || !shift.open));
  if (r.day) plans.push(mk('day', r.day, hasPass));
  if (r.month) plans.push(mk('month', r.month, hasPass));

  return json({
    vehicle: veh,
    walletInr: Math.round((Number(d.wallet_paise) || 0) / 100),
    current: cur || null,
    shift,
    plans
  });
}
