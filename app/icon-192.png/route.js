import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 36, border: '8px solid #FACC15' }}>
        <div style={{ fontSize: 108, fontWeight: 900, color: '#FACC15', lineHeight: 1 }}>G</div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}
