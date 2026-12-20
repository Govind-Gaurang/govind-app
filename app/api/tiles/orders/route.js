import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';
import { getCustomerId } from '../../../../lib/ride/db';

export const dynamic = 'force-dynamic';

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `+91${digits}` : '';
}

export async function GET(req) {
  const phone = cleanPhone(new URL(req.url).searchParams.get('partner_phone'));
  if (!phone) return NextResponse.json({ error: 'Partner mobile required.' }, { status: 400 });

  const { data: factory } = await db.from('tile_factories').select('id').eq('owner_phone', phone).maybeSingle();
  if (!factory) return NextResponse.json({ orders: [] });

  const { data, error } = await db
    .from('tile_orders')
    .select(`
      id, buyer_name, buyer_phone, buyer_type, boxes, total_weight_kg, subtotal_inr,
      drop_address, delivery_city, delivery_pincode, delivery_lat, delivery_lon, status, created_at,
      product:tile_products(id, name, design_code, size_code, finish)
    `)
    .eq('factory_id', factory.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data || [] });
}

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const buyer_phone = cleanPhone(b?.buyer_phone);
  const buyer_name = String(b?.buyer_name || '').trim();
  const drop_address = String(b?.drop_address || '').trim();
  const product_id = String(b?.product_id || '').trim();
  const boxes = Math.max(1, Number(b?.boxes || 1));

  if (!buyer_phone || !buyer_name || !drop_address || !product_id) {
    return NextResponse.json({ error: 'Name, Mobile, Delivery Address, and Product are required.' }, { status: 400 });
  }

  const { data: prod } = await db
    .from('tile_products')
    .select('id, factory_id, skus:tile_skus(id, kg_per_box, price_per_box_inr, stock_boxes)')
    .eq('id', product_id)
    .maybeSingle();

  const sku = (prod?.skus || [])[0];
  if (!prod || !sku) return NextResponse.json({ error: 'Product or pricing not found.' }, { status: 404 });

  const customerId = getCustomerId(req);

  const { data: order, error } = await db
    .from('tile_orders')
    .insert({
      customer_id: customerId,
      buyer_name,
      buyer_phone,
      buyer_type: ['HOMEOWNER', 'BUILDER', 'DEALER'].includes(String(b?.buyer_type || '').toUpperCase())
        ? String(b.buyer_type).toUpperCase()
        : 'HOMEOWNER',
      factory_id: prod.factory_id,
      product_id: prod.id,
      sku_id: sku.id,
      boxes,
      kg_per_box_snapshot: sku.kg_per_box,
      price_per_box_snapshot: sku.price_per_box_inr,
      drop_address,
      delivery_city: String(b?.delivery_city || '').trim() || null,
      delivery_pincode: String(b?.delivery_pincode || '').trim() || null,
      delivery_lat: Number.isFinite(Number(b?.delivery_lat)) ? Number(b.delivery_lat) : null,
      delivery_lon: Number.isFinite(Number(b?.delivery_lon)) ? Number(b.delivery_lon) : null,
      status: 'PLACED'
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ order }, { status: 201 });
}

export async function PATCH(req) {
  const b = await req.json().catch(() => null);
  const id = String(b?.id || '').trim();
  const status = String(b?.status || '').toUpperCase();
  if (!id || !['PLACED', 'CONFIRMED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].includes(status)) {
    return NextResponse.json({ error: 'Invalid order update.' }, { status: 400 });
  }
  const { error } = await db.from('tile_orders').update({ status }).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
