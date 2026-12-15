import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 96, border: '20px solid #FACC15' }}>
        <div style={{ fontSize: 280, fontWeight: 900, color: '#FACC15', lineHeight: 1 }}>G</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: '#FFFFFF', letterSpacing: 6, marginTop: 8 }}>GOVIND</div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
