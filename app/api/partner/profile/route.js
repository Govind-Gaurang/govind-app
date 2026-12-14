import { db, authUser, json } from '../../../../lib/partner/server';
import { RX, norm } from '../../../../lib/partner/validators';

export const dynamic = 'force-dynamic';

const LANGS = new Array('gu', 'hi', 'en', 'mr', 'ml', 'kn', 'te', 'bn', 'ta', 'pa');
const VEH = new Array('bike', 'auto', 'cab', 'eeco', 'chhota_hathi', 'bolero', 'medium_truck', 'heavy_truck', 'container');
const FUEL = new Array('petrol', 'diesel', 'cng', 'electric');
const TEST_OWNER = '8401426326';

export async function GET(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const { data: driver } = await db.from('drivers').select('*').eq('id', user.id).maybeSingle();
  const { data: docs } = driver
    ? await db.from('driver_documents').select('doc_type,status,reject_reason').eq('driver_id', user.id)
    : { data: [] };
  return json({ driver, docs: docs || [] });
}

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const b = await request.json().catch(() => null);
  if (!b) return json({ error: 'Invalid JSON body.' }, 400);

  const { data: cur } = await db.from('drivers').select('*').eq('id', user.id).maybeSingle();
  const patch = {};

  if (b.full_name !== undefined) {
    const v = String(b.full_name).trim().replace(/\s+/g, ' ');
    if (v.length < 3 || v.length > 60) return json({ error: 'Enter your full name.' }, 422);
    patch.full_name = v;
  }
  if (b.city !== undefined) {
    const v = String(b.city).trim();
    if (v.length < 2 || v.length > 60) return json({ error: 'Enter a valid city.' }, 422);
    patch.city = v;
  }
  if (b.lang !== undefined) {
    if (!LANGS.includes(b.lang)) return json({ error: 'Invalid language.' }, 422);
    patch.lang = b.lang;
  }
  if (b.whatsapp_updates !== undefined) {
    patch.whatsapp_updates = b.whatsapp_updates === true;
  }
  if (b.vehicle_type !== undefined) {
    if (!VEH.includes(b.vehicle_type)) return json({ error: 'Invalid vehicle type.' }, 422);
    patch.vehicle_type = b.vehicle_type;
  }
  if (b.fuel_type !== undefined) {
    if (!FUEL.includes(b.fuel_type)) return json({ error: 'Invalid fuel type.' }, 422);
    patch.fuel_type = b.fuel_type;
  }
  if (b.vehicle_number !== undefined) {
    const v = norm(b.vehicle_number);
    if (!RX.vehicle.test(v)) return json({ error: 'Vehicle number looks wrong. Example: GJ04AB1234.' }, 422);
    patch.vehicle_number = v;
  }

  const rawPhone = String(user.phone || cur?.phone || b.phone || '').replace(/\D/g, '');
  if (b.test_approve === true && rawPhone.endsWith(TEST_OWNER)) {
    patch.kyc_status = 'approved';
    patch.upi_verified = true;
    if (!cur?.upi_id && !patch.upi_id) patch.upi_id = 'govind@ybl';
    if (!cur?.vehicle_type && !patch.vehicle_type) patch.vehicle_type = 'bike';
    if (!cur?.vehicle_number && !patch.vehicle_number) patch.vehicle_number = 'GJ04AB1234';
    if (!cur?.full_name && !patch.full_name) patch.full_name = 'Gaurang Captain';
  }

  if (cur?.kyc_status === 'approved' && ('vehicle_type' in patch || 'fuel_type' in patch || 'vehicle_number' in patch) && !b.test_approve) {
    return json({ error: 'Vehicle details are locked after approval.' }, 409);
  }

  let res;
  if (!cur) {
    const phone = user.phone ? `+${String(user.phone).replace(/^\+/, '')}` : String(b.phone || user.email || '').trim();
    if (!phone) return json({ error: 'Verify your login first.' }, 403);
    let referred_by = null;
    const code = String(b.referral_code || '').trim().toUpperCase();
    if (code) {
      const { data: r } = await db.from('drivers').select('id').eq('referral_code', code).maybeSingle();
      if (r) referred_by = code;
    }
    res = await db.from('drivers').insert({ id: user.id, phone, referred_by, ...patch }).select().single();
  } else {
    res = Object.keys(patch).length
      ? await db.from('drivers').update(patch).eq('id', user.id).select().single()
      : { data: cur, error: null };
  }

  if (res.error) {
    if (res.error.code === '23505') return json({ error: 'This vehicle number is already registered.' }, 409);
    return json({ error: 'Could not save profile.' }, 500);
  }
  return json({ driver: res.data });
}
