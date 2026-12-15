const PIN_PATH = 'M12 2.2c-4.2 0-7.6 3.3-7.6 7.4 0 5.4 6.2 11.2 7 11.9.3.3.8.3 1.1 0 .8-.7 7-6.5 7-11.9 0-4.1-3.4-7.4-7.5-7.4z';
const MIC_PATH = 'M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z';
const LOCATE_PATH = 'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z';

export function PinIcon({ size = 24, color = '#0F172A', dot = '#FFFFFF', title = 'Location' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={title} xmlns="http://w3.org" style={{ flexShrink: 0 }}>
      <ellipse cx="12" cy="22" rx="3.2" ry="1" fill="#000" opacity=".18" />
      <path d={PIN_PATH} fill={color} />
      <circle cx="12" cy="9.7" r="2.9" fill={dot} />
    </svg>
  );
}

export function MicIcon({ size = 22, color = '#5F6368' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" xmlns="http://w3.org" style={{ flexShrink: 0 }}>
      <path d={MIC_PATH} fill={color} />
    </svg>
  );
}

export function LocateIcon({ size = 20, color = '#1A73E8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" xmlns="http://w3.org" style={{ flexShrink: 0 }}>
      <path d={LOCATE_PATH} fill={color} />
    </svg>
  );
}

export function pinSvg(color = '#0F172A', size = 36) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://w3.org" aria-hidden="true"><ellipse cx="12" cy="22" rx="3.2" ry="1" fill="#000" opacity=".18"/><path d="${PIN_PATH}" fill="${color}"/><circle cx="12" cy="9.7" r="2.9" fill="#FFFFFF"/></svg>`;
}
