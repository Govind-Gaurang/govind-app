import { createClient } from '@supabase/supabase-js';

export const BUCKET = 'driver-docs';

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export const json = (body, status = 200) => Response.json(body, { status });

export async function authUser(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user;
}

export async function isAdmin(userId) {
  const { data } = await db.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  return !!data;
}

export async function canWork(driver) {
  if (driver.plan_mode === 'commission') return Number(driver.wallet_paise) >= 1000;
  const { data } = await db.from('partner_passes').select('id').eq('driver_id', driver.id).gt('ends_at', new Date().toISOString()).limit(1);
  return !!data?.length;
}
