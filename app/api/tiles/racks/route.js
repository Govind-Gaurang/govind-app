import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const kind = String(u.get('kind') || 'TILES').toUpperCase();
  const zone = String(u.get('zone') || '').trim().toUpperCase();

  try {
    let q = db
      .from('tile_racks')
      .select(`
        id, title, kind, zone_slug, created_at,
        factory:tile_factories(id, business_name, cluster, owner_phone, verify_status),
        panels:tile_rack_panels(
          id, panel_no, title,
          items:tile_rack_panel_items(
            id, role, sort,
            product:tile_products(
              id, name, design_code, product_group, sub_type, application_zone, size_code, thickness_mm, finish, color_family,
              size:tile_sizes(code, label, width_mm, height_mm),
              skus:tile_skus(id, pcs_per_box, sqft_per_box, kg_per_box, moq_boxes, price_per_box_inr, stock_boxes),
              media:tile_media(image_url, face_index)
            )
          )
        )
      `)
      .eq('is_active', true)
      .eq('kind', kind)
      .order('created_at', { ascending: false })
      .limit(50);

    if (kind === 'TILES' && zone) q = q.eq('zone_slug', zone);

    const { data, error } = await q;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const racks = (data || []).map((r) => {
      const panels = [...(r.panels || [])]
        .sort((a, b) => a.panel_no - b.panel_no)
        .map((p) => {
          const items = [...(p.items || [])]
            .sort((a, b) => a.sort - b.sort)
            .filter((it) => it.product)
            .map((it) => {
              const prod = it.product;
              const sku = (prod.skus || [])[0] || {};
              const faces = [...(prod.media || [])]
                .sort((a, b) => a.face_index - b.face_index)
                .map((m) => m.image_url)
                .filter(Boolean);
              return {
                ...it,
                product: { ...prod, sku, faces }
              };
            });
          return { ...p, items };
        })
        .filter((p) => p.items.length > 0);

      return { ...r, panels };
    }).filter((r) => r.panels.length > 0);

    return NextResponse.json({ racks });
  } catch (e) {
    return NextResponse.json({ error: e?.message || 'Failed to load racks.' }, { status: 500 });
  }
}
