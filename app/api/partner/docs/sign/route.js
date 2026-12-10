import { db, authUser, json, BUCKET } from '../../../../../lib/partner/server';
import { DOC_TYPES } from '../../../../../lib/partner/validators';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const b = await request.json().catch(() => null);
  if (!b || !DOC_TYPES.includes(b.docType)) return json({ error: 'Invalid document type.' }, 422);

  const { data: cur } = await db.from('drivers').select('id,kyc_status').eq('id', user.id).maybeSingle();
  if (!cur) return json({ error: 'Complete your profile first.' }, 409);
  if (cur.kyc_status === 'approved') return json({ error: 'Documents are locked after approval.' }, 409);

  const path = `${user.id}/${b.docType}-${Date.now()}`;
  const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) return json({ error: 'Could not prepare upload.' }, 500);
  return json({ path: data.path, token: data.token });
}
