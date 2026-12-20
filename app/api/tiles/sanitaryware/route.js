import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const cat = String(new URL(req.url).searchParams.get('category') || '').trim().toUpperCase();

  try {
    let q = db
      .from('tile_products')
      .select(`
        id, name, design_code, sub_type, finish, color_family, created_at,
        factory:tile_factories(id, business_name, cluster, address, verify_status),
        skus:tile_skus(id, grade, pcs_per_box, kg_per_box, moq_boxes, price_per_box_inr, stock_boxes),
        media:tile_media(id, image_url, sort)
      `)
      .eq('product_group', 'SANITARYWARE')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (cat) q = q.eq('sub_type', cat);

    const { data, error } = await q;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const items = (data || []).map((p) => {
      const sku = (p.skus || []).find((s) => Number(s.stock_boxes) > 0) || (p.skus || [])[0] || null;
      const img = [...(p.media || [])].sort((a, b) => a.sort - b.sort)[0]?.image_url || '';
      return { ...p, sku, image_url: img };
    }).filter((p) => p.sku && Number(p.sku.stock_boxes) > 0);

    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json({ error: e?.message || 'Failed to load sanitaryware.' }, { status: 500 });
  }
}
