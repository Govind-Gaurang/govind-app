export const RX = {
  vehicle: /^(?:[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}|[0-9]{2}BH[0-9]{4}[A-Z]{1,2})$/,
  dl: /^[A-Z]{2}[0-9]{2}(?:19|20)[0-9]{2}[0-9]{7}$/,
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
  last4: /^[0-9]{4}$/,
  upi: /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/
};

export const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const DOC_TYPES = new Array('rc_front', 'rc_back', 'road_tax', 'dl', 'id_proof', 'selfie', 'permit');

export function kycComplete(types) {
  const t = types instanceof Set ? types : new Set(types);
  return t.has('dl') && t.has('id_proof') && t.has('selfie') && (t.has('road_tax') || (t.has('rc_front') && t.has('rc_back')));
}
