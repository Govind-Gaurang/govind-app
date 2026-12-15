export default function manifest() {
  return {
    id: '/',
    name: 'Govind Super App',
    short_name: 'Govind',
    description: 'Rider Govind (Bike, Auto, Cab, Parcel, Heavy Truck), Govind Travels & 0% Commission Captain Platform.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FACC15',
    theme_color: '#0F172A',
    categories: ['travel', 'navigation', 'business'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ]
  };
}
