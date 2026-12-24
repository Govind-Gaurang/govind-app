import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const now = new Date().toISOString();
  const { data, error } = await db
    .from('showroom_ads')
    .select('id, title, video_url, poster_url, click_url, factory:tile_factories(business_name)')
    .eq('status', 'active')
    .lte('starts_at', now)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order('sort', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ads: data || [] });
}
