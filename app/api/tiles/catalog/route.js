import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const DEFAULT_ZONES = [
  { key: 'HALL', label: 'Hall / Living Room' },
  { key: 'WASHROOM', label: 'Washroom & Toilet' },
  { key: 'KITCHEN', label: 'Kitchen' },
  { key: 'STAIRCASE', label: 'Staircase (Step & Riser)' },
  { key: 'PARKING', label: 'Parking & Outdoor' },
  { key: 'ELEVATION', label: 'Exterior Elevation' }
];

export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const selSizes = u.getAll('size').filter(Boolean);
  const selFinishes = u.getAll('finish').filter(Boolean);
  const selZone = String(u.get('zone') || '').trim().toUpperCase();

  try {
    const { data: prods, error } = await db
      .from('tile_products')
      .select(`
        id, name, design_code, product_group, tile_class, sub_type, application_zone,
        size_code, thickness_mm, finish, color_family, faces_count, bookmatch_ready, created_at,
        factory:tile_factories(id, business_name, cluster, verify_status),
        size:tile_sizes(code, label, width_mm, height_mm),
        skus:tile_skus(id, grade, pcs_per_box, sqft_per_box, kg_per_box, moq_boxes, price_per_box_inr, price_per_sqft_inr, stock_boxes, batch_no, shade_code),
        media:tile_media(id, kind, face_index, image_url, sort)
      `)
      .eq('product_group', 'TILES')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const all = (prods || []).map((p) => {
      const activeSku = (p.skus || []).find((s) => Number(s.stock_boxes) > 0) || (p.skus || [])[0] || null;
      const sortedMedia = [...(p.media || [])].sort((a, b) => (a.face_index - b.face_index) || (a.sort - b.sort));
      const faces = sortedMedia.map((m) => m.image_url).filter(Boolean);
      return {
        ...p,
        sku: activeSku,
        faces,
        zoneKey: String(p.application_zone || p.tile_class || 'HALL').toUpperCase()
      };
    }).filter((p) => p.sku && Number(p.sku.stock_boxes) > 0 && p.faces.length > 0);

    // Auto-dynamic facets built from live products in Supabase
    const sizeCounts = new Map();
    const finishCounts = new Map();
    const zoneCounts = new Map();

    for (const p of all) {
      if (p.size?.code) {
        const prev = sizeCounts.get(p.size.code) || { kind: 'size', key: p.size.code, label: p.size.label || p.size.code, n: 0 };
        prev.n += 1;
        sizeCounts.set(p.size.code, prev);
      }
      if (p.finish) {
        const fKey = String(p.finish).trim();
        const prev = finishCounts.get(fKey) || { kind: 'finish', key: fKey, label: fKey, n: 0 };
        prev.n += 1;
        finishCounts.set(fKey, prev);
      }
      const zKey = p.zoneKey;
      const zLabel = DEFAULT_ZONES.find((z) => z.key === zKey)?.label || zKey;
      const zPrev = zoneCounts.get(zKey) || { kind: 'zone', key: zKey, label: zLabel, n: 0 };
      zPrev.n += 1;
      zoneCounts.set(zKey, zPrev);
    }

    let items = all;
    if (selSizes.length) items = items.filter((p) => selSizes.includes(p.size?.code));
    if (selFinishes.length) items = items.filter((p) => selFinishes.includes(p.finish));
    if (selZone) items = items.filter((p) => p.zoneKey === selZone);

    // Attach verified review stats
    const ids = items.map((p) => p.id);
    const statMap = new Map();
    if (ids.length) {
      const { data: revs } = await db
        .from('tile_reviews')
        .select('product_id, rating, shade_rating, boxes_received, boxes_broken')
        .eq('status', 'PUBLISHED')
        .in('product_id', ids);

      const agg = new Map();
      for (const r of revs || []) {
        const cur = agg.get(r.product_id) || { count: 0, ratingSum: 0, shadeSum: 0, recv: 0, broken: 0 };
        cur.count += 1;
        cur.ratingSum += Number(r.rating || 0);
        cur.shadeSum += Number(r.shade_rating || 0);
        cur.recv += Number(r.boxes_received || 0);
        cur.broken += Number(r.boxes_broken || 0);
        agg.set(r.product_id, cur);
      }
      for (const [pid, a] of agg.entries()) {
        statMap.set(pid, {
          reviews: a.count,
          avg_rating: (a.ratingSum / a.count).toFixed(1),
          avg_shade: (a.shadeSum / a.count).toFixed(1),
          breakage_pct: a.recv > 0 ? ((a.broken * 100) / a.recv).toFixed(2) : '0.00'
        });
      }
    }

    const facets = [
      ...Array.from(zoneCounts.values()),
      ...Array.from(sizeCounts.values()),
      ...Array.from(finishCounts.values())
    ];

    return NextResponse.json({
      items: items.map((p) => ({ ...p, stats: statMap.get(p.id) || null })),
      facets
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || 'Failed to load catalog.' }, { status: 500 });
  }
}
