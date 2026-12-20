import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `+91${digits}` : '';
}

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const phone = cleanPhone(b?.phone);
  const title = String(b?.title || '').trim();
  const kind = String(b?.kind || 'TILES').toUpperCase();
  const zone_slug = String(b?.zone_slug || 'WASHROOM').toUpperCase();
  const items = Array.isArray(b?.items) ? b.items : [];

  if (!phone || !title || items.length === 0) {
    return NextResponse.json({ error: 'Rack title and at least 1 product are required.' }, { status: 400 });
  }

  const { data: factory } = await db.from('tile_factories').select('id').eq('owner_phone', phone).maybeSingle();
  if (!factory) return NextResponse.json({ error: 'Partner factory not found.' }, { status: 404 });

  const { data: rack, error: rErr } = await db
    .from('tile_racks')
    .insert({ factory_id: factory.id, kind, title, zone_slug, is_active: true })
    .select()
    .single();

  if (rErr || !rack) return NextResponse.json({ error: rErr?.message || 'Could not create rack.' }, { status: 500 });

  const { data: panel, error: pErr } = await db
    .from('tile_rack_panels')
    .insert({ rack_id: rack.id, panel_no: 1, title: String(b?.panel_title || title).trim() })
    .select()
    .single();

  if (pErr || !panel) return NextResponse.json({ error: pErr?.message || 'Could not create panel.' }, { status: 500 });

  const rows = items.map((it, idx) => ({
    panel_id: panel.id,
    role: ['LIGHT', 'HIGHLIGHTER', 'DARK', 'FLOOR', 'SANITARY'].includes(String(it.role || '').toUpperCase())
      ? String(it.role).toUpperCase()
      : 'HIGHLIGHTER',
    sort: idx,
    product_id: it.product_id
  }));

  const { error: iErr } = await db.from('tile_rack_panel_items').insert(rows);
  if (iErr) return NextResponse.json({ error: iErr.message }, { status: 500 });

  return NextResponse.json({ rack }, { status: 201 });
}
