import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request) {
  const imgUrl = new URL('/IMG_20261231_211932.jpg', request.url).toString();
  return new ImageResponse(
    (
      <div style={{ width: 192, height: 192, display: 'flex', background: '#FACC15', alignItems: 'center', justifyContent: 'center' }}>
        <img src={imgUrl} width={192} height={192} style={{ objectFit: 'cover' }} />
      </div>
    ),
    { width: 192, height: 192 }
  );
}
