import { db, json } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';
const OWNER_PIN = process.env.ADMIN_PIN || '1234';

function checkAdmin(request) {
  const pin = request.headers.get('x-admin-pin') || '';
  return pin === OWNER_PIN;
}

export async function GET(request) {
  if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);

  const { data: drivers, error } = await db
    .from('drivers')
    .select('id,full_name,phone,city,vehicle_type,vehicle_number,fuel_type,kyc_status,online,created_at')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) return json({ error: error.message }, 500);

  const ids = (drivers || []).map((d) => d.id);
  const { data: docs } = ids.length
    ? await db.from('driver_documents').select('*').in('driver_id', ids)
    : { data: [] };

  const enriched = await Promise.all((drivers || []).map(async (dr) => {
    const myDocs = (docs || []).filter((x) => x.driver_id === dr.id);
    const withUrls = await Promise.all(myDocs.map(async (doc) => {
      let url = '';
      if (doc.file_path) {
        const { data: signed } = await db.storage.from('driver-docs').createSignedUrl(doc.file_path, 3600);
        url = signed?.signedUrl || '';
      }
      return { ...doc, url };
    }));
    return { ...dr, documents: withUrls };
  }));

  return json({ captains: enriched });
}

export async function POST(request) {
  if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
  const b = await request.json().catch(() => ({}));
  const { driverId, action, reason } = b;
  if (!driverId || !['approve', 'reject'].includes(action)) {
    return json({ error: 'Invalid request' }, 400);
  }

  if (action === 'approve') {
    await db.from('drivers').update({ kyc_status: 'approved' }).eq('id', driverId);
    await db.from('driver_documents').update({ status: 'approved', reject_reason: null }).eq('driver_id', driverId);
  } else {
    const msg = String(reason || 'Document unclear. Please re-upload clear photo.').trim();
    await db.from('drivers').update({ kyc_status: 'rejected', online: false }).eq('id', driverId);
    await db.from('driver_documents').update({ status: 'rejected', reject_reason: msg }).eq('driver_id', driverId);
  }

  return json({ ok: true });
}
