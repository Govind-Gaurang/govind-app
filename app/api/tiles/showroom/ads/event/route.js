import { NextResponse } from 'next/server';
import { db } from '../../../../../../lib/partner/server';

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const ad_id = String(b?.ad_id || '').trim();
  const event = String(b?.event || '').trim();
  if (!ad_id || !['impression', 'click', 'complete'].includes(event)) {
    return NextResponse.json({ error: 'Invalid ad event' }, { status: 400 });
  }
  const { error } = await db.from('showroom_ad_events').insert({
    ad_id,
    event,
    session_id: String(b?.session_id || '').slice(0, 64) || null
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
