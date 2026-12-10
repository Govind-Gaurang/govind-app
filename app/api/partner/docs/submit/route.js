import { db, authUser, json, BUCKET } from '../../../../../lib/partner/server';
import { DOC_TYPES, RX, norm, kycComplete } from '../../../../../lib/partner/validators';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = await authUser(request);
  if (!user) return json({ error: 'Login required.' }, 401);
  const b = await request.json().catch(() => null);
  if (!b || !DOC_TYPES.includes(b.docType)) return json({ error: 'Invalid document type.' }, 422);
  if (typeof b.path !== 'string' || !b.path.startsWith(`${user.id}/${b.docType}-`)) return json({ error: 'Invalid file path.' }, 422);

  const { data: cur } = await db.from('drivers').select('id,kyc_status').eq('id', user.id).maybeSingle();
  if (!cur) return json({ error: 'Complete your profile first.' }, 409);
  if (cur.kyc_status === 'approved') return json({ error: 'Documents are locked after approval.' }, 409);

  const ids = {};
  if (b.docType === 'dl') {
    const n = norm(b.number);
    if (!RX.dl.test(n)) return json({ error: 'Driving licence looks wrong. Example: GJ0520110012345.' }, 422);
    ids.dl_number = n;
  }
  if (b.docType === 'id_proof') {
    if (b.idKind === 'aadhaar_masked') {
      if (!RX.last4.test(String(b.number || ''))) return json({ error: 'Enter the last 4 digits of Aadhaar.' }, 422);
      ids.aadhaar_last4 = String(b.number);
    } else {
      const n = norm(b.number);
      if (!RX.pan.test(n)) return json({ error: 'PAN looks wrong. Example: ABCDE1234F.' }, 422);
      ids.pan_number = n;
    }
  }

  const probe = await db.storage.from(BUCKET).createSignedUrl(b.path, 30);
  if (probe.error) return json({ error: 'File was not uploaded. Please try again.' }, 422);

  const up = await db.from('driver_documents').upsert(
    { driver_id: user.id, doc_type: b.docType, storage_path: b.path, status: 'pending', reject_reason: null, reviewed_by: null, reviewed_at: null },
    { onConflict: 'driver_id,doc_type' }
  );
  if (up.error) return json({ error: 'Could not save document.' }, 500);
  if (Object.keys(ids).length) await db.from('driver_ids').upsert({ driver_id: user.id, ...ids }, { onConflict: 'driver_id' });

  const { data: docs } = await db.from('driver_documents').select('doc_type').eq('driver_id', user.id);
  const complete = kycComplete(new Set((docs || []).map((d) => d.doc_type)));
  if (complete && ['draft', 'rejected'].includes(cur.kyc_status)) {
    await db.from('drivers').update({ kyc_status: 'pending' }).eq('id', user.id);
  }
  return json({ ok: true, complete });
}
