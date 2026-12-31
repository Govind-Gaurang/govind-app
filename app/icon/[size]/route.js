import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request, { params }) {
  const s = params?.size === '192' ? 192 : 512;
  const imgUrl = new URL('/IMG_20261231_211932.jpg', request.url).toString();
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, display: 'flex', background: '#FACC15', alignItems: 'center', justifyContent: 'center' }}>
        <img src={imgUrl} width={s} height={s} style={{ objectFit: 'cover' }} />
      </div>
    ),
    { width: s, height: s }
  );
}
