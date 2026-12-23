import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { data, error } = await db
    .from('service_zones')
    .select('*')
    .order('district', { ascending: true })
    .order('taluka', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ zones: data || [] });
}

export async function PATCH(req) {
  const b = await req.json().catch(() => null);
  const id = String(b?.id || '').trim();
  const district = String(b?.district || '').trim();
  if (!id && !district) return NextResponse.json({ error: 'Zone ID or District required.' }, { status: 400 });

  const patch = { updated_at: new Date().toISOString() };
  if (typeof b.is_active === 'boolean') patch.is_active = b.is_active;
  if (typeof b.allow_heavy_truck === 'boolean') patch.allow_heavy_truck = b.allow_heavy_truck;

  if (district && !id) {
    const { error } = await db.from('service_zones').update(patch).eq('district', district);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const { error } = await db.from('service_zones').update(patch).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const district = String(b?.district || '').trim();
  const taluka = String(b?.taluka || '').trim();
  if (district.length < 2 || taluka.length < 2) {
    return NextResponse.json({ error: 'District and Taluka names are required.' }, { status: 400 });
  }

  const { data, error } = await db
    .from('service_zones')
    .upsert(
      {
        district,
        taluka,
        is_active: Boolean(b?.is_active),
        allow_heavy_truck: b?.allow_heavy_truck !== false,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'district,taluka' }
    )
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ zone: data }, { status: 201 });
}
