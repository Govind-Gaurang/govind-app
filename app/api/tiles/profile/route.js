import { NextResponse } from 'next/server';
import { db } from '../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `+91${digits}` : '';
}

export async function GET(req) {
  const phone = cleanPhone(new URL(req.url).searchParams.get('phone'));
  if (!phone) return NextResponse.json({ error: 'Valid 10-digit mobile required.' }, { status: 400 });

  const { data: profile } = await db
    .from('tile_buyer_profiles')
    .select('*')
    .eq('phone', phone)
    .maybeSingle();

  const { data: orders } = await db
    .from('tile_orders')
    .select(`
      id, boxes, total_weight_kg, subtotal_inr, drop_address, delivery_city, status, created_at,
      product:tile_products(id, name, size_code, finish),
      factory:tile_factories(business_name, cluster, owner_phone)
    `)
    .eq('buyer_phone', phone)
    .order('created_at', { ascending: false })
    .limit(20);

  return NextResponse.json({ profile: profile || null, orders: orders || [] });
}

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const phone = cleanPhone(b?.phone);
  const full_name = String(b?.full_name || '').trim();
  const default_address = String(b?.default_address || '').trim();

  if (!phone || !full_name || !default_address) {
    return NextResponse.json({ error: 'Mobile number, Name, and Delivery Address are required.' }, { status: 400 });
  }

  const saved_addresses = Array.isArray(b?.saved_addresses) ? b.saved_addresses.slice(0, 10) : [];

  const { data, error } = await db
    .from('tile_buyer_profiles')
    .upsert({
      phone,
      full_name,
      buyer_type: ['HOMEOWNER', 'BUILDER', 'DEALER'].includes(String(b?.buyer_type || '').toUpperCase())
        ? String(b.buyer_type).toUpperCase()
        : 'HOMEOWNER',
      default_address,
      city: String(b?.city || '').trim() || null,
      pincode: String(b?.pincode || '').trim() || null,
      lat: Number.isFinite(Number(b?.lat)) ? Number(b.lat) : null,
      lon: Number.isFinite(Number(b?.lon)) ? Number(b.lon) : null,
      saved_addresses,
      updated_at: new Date().toISOString()
    }, { onConflict: 'phone' })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}
