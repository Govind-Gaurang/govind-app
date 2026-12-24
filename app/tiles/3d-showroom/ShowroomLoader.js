'use client';

import dynamic from 'next/dynamic';

const ShowroomApp = dynamic(() => import('./ShowroomApp'), {
  ssr: false,
  loading: () => (
    <div style={{ position: 'fixed', inset: 0, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' }}>
      Loading 3D Showroom…
    </div>
  )
});

export default function ShowroomLoader() {
  return <ShowroomApp />;
}
