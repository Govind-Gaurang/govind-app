export const C = {
  red: '#E23744',
  ink: '#1C1C1C',
  sub: '#696969',
  line: '#E8E8E8',
  bg: '#F4F4F5',
  green: '#24963F',
  white: '#FFFFFF',
  soft: '#FFF1F2',
  gold: '#FACC15'
};

export const pill = (on) => ({
  flex: '0 0 auto',
  padding: '8px 14px',
  borderRadius: 999,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  border: `1px solid ${on ? C.red : C.line}`,
  background: on ? C.soft : C.white,
  color: on ? C.red : C.ink,
  fontSize: 13,
  fontWeight: 700,
  fontFamily: 'inherit'
});

export const rowStyle = {
  display: 'flex',
  gap: 8,
  overflowX: 'auto',
  padding: '4px 12px 10px',
  scrollbarWidth: 'none'
};

export const tryBtn = {
  background: C.white,
  color: C.red,
  border: `1.5px solid ${C.red}`,
  borderRadius: 10,
  padding: '9px 15px',
  fontSize: 13,
  fontWeight: 800,
  letterSpacing: 0.3,
  cursor: 'pointer',
  fontFamily: 'inherit'
};

export const waLink = (phone, text) =>
  `https://wa.me{String(phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`;
