export const metadata = {
  title: 'GOVIND — All-in-One Super App & Pay',
  description: '15-Min Delivery, Ride Apna Govind, Book Apna Govind, Govind Banq & Pay',
  manifest: '/manifest.json',
  other: {
    'cuelinks-verification': 'VERIFY-CL-FLSTWXBK'
  }
};

export const viewport = {
  themeColor: '#0F172A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="cuelinks-verification" content="VERIFY-CL-FLSTWXBK" />
      </head>
      <body style={{ margin: 0, padding: 0, background: '#F8FAFC' }}>{children}</body>
    </html>
  );
}

