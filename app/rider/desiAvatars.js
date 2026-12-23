export function playDesiHorn() {
  if (typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, ctx.currentTime + offset);
      osc.frequency.exponentialRampToValueAtTime(460, ctx.currentTime + offset + 0.11);
      gain.gain.setValueAtTime(0.14, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.13);
    });
  } catch {}
}

export function buildRiderAvatarEl(isDrop = false) {
  const el = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;pointer-events:none;user-select:none';

  if (isDrop) {
    el.innerHTML = `
      <div style="background:#DC2626;color:#fff;font:800 10px system-ui,sans-serif;padding:3px 8px;border-radius:999px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.3);margin-bottom:2px">🏁 DROP</div>
      <svg width="38" height="44" viewBox="0 0 64 74" fill="none">
        <ellipse cx="32" cy="69" rx="14" ry="4" fill="rgba(15,23,42,.28)"/>
        <path d="M32 6C19.8 6 10 15.8 10 28C10 43.5 32 66 32 66C32 66 54 43.5 54 28C54 15.8 44.2 6 32 6Z" fill="#EF4444" stroke="#fff" stroke-width="3"/>
        <circle cx="32" cy="27" r="10" fill="#FACC15"/>
        <path d="M27 27L31 31L38 23" stroke="#0F172A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    return el;
  }

  el.innerHTML = `
    <style>
      @keyframes govindWave{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-22deg)}50%{transform:rotate(14deg)}75%{transform:rotate(-18deg)}}
      @keyframes govindBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
    </style>
    <div style="background:#0F172A;color:#FACC15;font:900 10px system-ui,sans-serif;padding:3px 9px;border-radius:999px;border:1.5px solid #FACC15;box-shadow:0 3px 10px rgba(0,0,0,.35);margin-bottom:2px;white-space:nowrap">👋 GOVIND PICKUP</div>
    <svg width="56" height="66" viewBox="0 0 80 96" fill="none" style="animation:govindBob 1.8s ease-in-out infinite">
      <ellipse cx="40" cy="90" rx="18" ry="5" fill="rgba(15,23,42,.3)"/>
      <rect x="27" y="48" width="26" height="28" rx="11" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/>
      <rect x="31" y="74" width="7" height="14" rx="3.5" fill="#1E293B"/>
      <rect x="42" y="74" width="7" height="14" rx="3.5" fill="#1E293B"/>
      <g style="transform-origin:53px 54px;animation:govindWave 1.3s ease-in-out infinite">
        <path d="M53 53L68 36" stroke="#FDBA74" stroke-width="6" stroke-linecap="round"/>
        <circle cx="69" cy="34" r="4.5" fill="#FDBA74" stroke="#0F172A" stroke-width="1.5"/>
      </g>
      <path d="M27 54L18 68" stroke="#FDBA74" stroke-width="6" stroke-linecap="round"/>
      <circle cx="40" cy="31" r="16" fill="#FDBA74" stroke="#0F172A" stroke-width="2.5"/>
      <path d="M24 27C24 16 56 16 56 27C52 21 28 21 24 27Z" fill="#0F172A"/>
      <rect x="27" y="27" width="11" height="6" rx="2" fill="#0F172A"/>
      <rect x="42" y="27" width="11" height="6" rx="2" fill="#0F172A"/>
      <line x1="38" y1="29" x2="42" y2="29" stroke="#0F172A" stroke-width="2"/>
      <path d="M34 38Q40 43 46 38" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    </svg>`;
  return el;
}
export function buildDesiVehicleEl(vehicle, big = false) {
  const v = String(vehicle || '').toLowerCase();
  const scale = big ? 1.18 : 0.88;
  const el = document.createElement('div');
  el.style.cssText = `transform:scale(${scale});transform-origin:center;pointer-events:none;user-select:none;display:flex;flex-direction:column;align-items:center`;

  const isTruck = ['bolero', 'chhota_hathi', 'medium_truck', 'heavy_truck', 'container', 'truck'].includes(v);
  const isAuto = v === 'auto';
  const isCab = v === 'cab' || v === 'eeco';

  let svg = '';
  if (isTruck) {
    svg = `
      <svg width="64" height="58" viewBox="0 0 88 78" fill="none">
        <ellipse cx="44" cy="72" rx="34" ry="5" fill="rgba(15,23,42,.3)"/>
        <rect x="8" y="22" width="44" height="36" rx="6" fill="#D97706" stroke="#0F172A" stroke-width="2.5"/>
        <text x="30" y="43" text-anchor="middle" fill="#FFF" font-size="9" font-weight="900" font-family="system-ui">GOVIND</text>
        <path d="M52 28H72L78 42V58H52V28Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="57" y="33" width="13" height="10" rx="2" fill="#E0F2FE"/>
        <circle cx="63" cy="37" r="4" fill="#FDBA74"/>
        <path d="M58 34Q63 29 68 34Z" fill="#DC2626"/>
        <circle cx="22" cy="60" r="8" fill="#0F172A"/><circle cx="22" cy="60" r="3.5" fill="#94A3B8"/>
        <circle cx="42" cy="60" r="8" fill="#0F172A"/><circle cx="42" cy="60" r="3.5" fill="#94A3B8"/>
        <circle cx="68" cy="60" r="8" fill="#0F172A"/><circle cx="68" cy="60" r="3.5" fill="#94A3B8"/>
      </svg>`;
  } else if (isAuto) {
    svg = `
      <svg width="58" height="56" viewBox="0 0 80 76" fill="none">
        <ellipse cx="40" cy="70" rx="28" ry="5" fill="rgba(15,23,42,.3)"/>
        <path d="M18 24C18 16 26 12 40 12C54 12 62 18 64 32L66 56H14L18 24Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="14" y="40" width="52" height="16" rx="4" fill="#16A34A" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="44" y="20" width="14" height="15" rx="3" fill="#E0F2FE"/>
        <circle cx="50" cy="27" r="5" fill="#FDBA74"/>
        <circle cx="24" cy="58" r="8" fill="#0F172A"/><circle cx="24" cy="58" r="3.5" fill="#CBD5E1"/>
        <circle cx="58" cy="58" r="8" fill="#0F172A"/><circle cx="58" cy="58" r="3.5" fill="#CBD5E1"/>
      </svg>`;
  } else if (isCab) {
    svg = `
      <svg width="60" height="52" viewBox="0 0 84 70" fill="none">
        <ellipse cx="42" cy="64" rx="32" ry="5" fill="rgba(15,23,42,.3)"/>
        <path d="M22 20H56L66 34H14L22 20Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="10" y="34" width="64" height="18" rx="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="35" y="14" width="14" height="6" rx="2" fill="#FACC15" stroke="#0F172A" stroke-width="1.5"/>
        <circle cx="44" cy="27" r="4.5" fill="#FDBA74"/>
        <circle cx="24" cy="54" r="8" fill="#0F172A"/><circle cx="24" cy="54" r="3.5" fill="#CBD5E1"/>
        <circle cx="60" cy="54" r="8" fill="#0F172A"/><circle cx="60" cy="54" r="3.5" fill="#CBD5E1"/>
      </svg>`;
  } else {
    svg = `
      <svg width="54" height="56" viewBox="0 0 76 78" fill="none">
        <ellipse cx="38" cy="72" rx="24" ry="4.5" fill="rgba(15,23,42,.3)"/>
        <circle cx="38" cy="18" r="10" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="31" y="15" width="14" height="5" rx="2" fill="#0F172A"/>
        <rect x="30" y="29" width="16" height="18" rx="7" fill="#2563EB" stroke="#0F172A" stroke-width="2.2"/>
        <path d="M22 48H54L58 58H18L22 48Z" fill="#DC2626" stroke="#0F172A" stroke-width="2.2"/>
        <circle cx="22" cy="60" r="8" fill="#0F172A"/><circle cx="22" cy="60" r="3.5" fill="#CBD5E1"/>
        <circle cx="54" cy="60" r="8" fill="#0F172A"/><circle cx="54" cy="60" r="3.5" fill="#CBD5E1"/>
      </svg>`;
  }

  el.innerHTML = `${big ? `<div style="background:#0F172A;color:#FACC15;font:800 9.5px system-ui,sans-serif;padding:2px 7px;border-radius:999px;border:1.5px solid #FACC15;margin-bottom:1px">CAPTAIN</div>` : ''}${svg}`;
  return el;
}
