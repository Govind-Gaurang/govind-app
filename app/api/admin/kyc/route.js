import { db, authUser, isAdmin, json, BUCKET } from '../../../../lib/partner/server';
import { kycComplete } from '../../../../lib/partner/validators';

export const dynamic = 'force-dynamic';

async function guard(request) {
  const user = await authUser(request);
  if (!user || !(await isAdmin(user.id))) return null;
  return user;
}

export async function GET(request) {
  if (!(await guard(request))) return json({ error: 'Not allowed.' }, 403);
  const status = new URL(request.url).searchParams.get('status') || 'pending';
  const { data, error } = await db
    .from('drivers')
    .select('id,full_name,phone,city,vehicle_type,fuel_type,vehicle_number,upi_id,upi_name,upi_verified,kyc_status,driver_documents(*),driver_ids(*)')
    .eq('kyc_status', status)
    .order('created_at', { ascending: true })
    .limit(30);
  if (error) return json({ error: 'Could not load drivers.' }, 500);

  for (const d of data) {
    for (const doc of d.driver_documents || []) {
      const s = await db.storage.from(BUCKET).createSignedUrl(doc.storage_path, 300);
      doc.url = s.data?.signedUrl || null;
    }
  }
  return json({ drivers: data });
}

export async function POST(request) {
  const admin = await guard(request);
  if (!admin) return json({ error: 'Not allowed.' }, 403);
  const b = await request.json().catch(() => null);
  if (!b || !b.driverId || !b.docType || !['approve', 'reject'].includes(b.decision)) return json({ error: 'Invalid request.' }, 400);
  if (b.decision === 'reject' && !String(b.reason || '').trim()) return json({ error: 'Rejection reason is required.' }, 422);

  const up = await db.from('driver_documents').update({
    status: b.decision === 'approve' ? 'approved' : 'rejected',
    reject_reason: b.decision === 'reject' ? String(b.reason).trim().slice(0, 200) : null,
    reviewed_by: admin.id,
    reviewed_at: new Date().toISOString()
  }).eq('driver_id', b.driverId).eq('doc_type', b.docType);
  if (up.error) return json({ error: 'Could not update document.' }, 500);

  const { data: docs } = await db.from('driver_documents').select('doc_type,status').eq('driver_id', b.driverId);
  const anyRejected = (docs || []).some((x) => x.status === 'rejected');
  const approved = new Set((docs || []).filter((x) => x.status === 'approved').map((x) => x.doc_type));
  const kyc = anyRejected ? 'rejected' : kycComplete(approved) ? 'approved' : 'pending';
  await db.from('drivers').update({ kyc_status: kyc, ...(kyc !== 'approved' ? { online: false } : {}) }).eq('id', b.driverId);
  return json({ ok: true, kyc_status: kyc });
}
