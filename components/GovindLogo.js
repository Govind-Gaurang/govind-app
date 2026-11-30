export default function GovindLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://w3.org" style={{ borderRadius: 8, flexShrink: 0 }}>
      <defs>
        <linearGradient id="gGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#gGrad)" />
      <path d="M43 24C40.5 20.5 36.5 18.5 32 18.5C24.5 18.5 18.5 24.5 18.5 32C18.5 39.5 24.5 45.5 32 45.5C38.5 45.5 44 41 45 34.5H32V29.5H50.5V32C50.5 42.5 42.2 51 32 51C21.5 51 13 42.5 13 32C13 21.5 21.5 13 32 13C38.5 13 44.2 16.2 47.6 21L43 24Z" fill="#FACC15" />
      <circle cx="48" cy="16" r="5" fill="#22C55E" />
    </svg>
  );
}
