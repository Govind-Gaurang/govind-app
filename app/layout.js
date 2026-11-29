export const metadata = {
  title: 'ગોવિંદ (Govind) - સ્થાનિક દુકાનો અને સેવાઓ',
  description: 'તમારા શહેરની વિશ્વાસપાત્ર દુકાનો અને સેવાઓનું મંચ',
};

export default function RootLayout({ children }) {
  return (
    <html lang="gu">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#FFFBEB', color: '#1F2937' }}>
        {children}
      </body>
    </html>
  );
}
