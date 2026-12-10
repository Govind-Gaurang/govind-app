import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  { auth: { storageKey: 'govind-captain-auth', persistSession: true, autoRefreshToken: true } }
);

export async function api(path, body, method = 'POST') {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: method === 'GET' ? undefined : JSON.stringify(body || {})
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(d.error || 'Request failed.');
    e.code = d.code;
    e.status = res.status;
    throw e;
  }
  return d;
}

export async function compressImage(file, maxSide = 1600, quality = 0.8) {
  if (!file || !String(file.type).startsWith('image/')) throw new Error('Please choose a photo.');
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob) return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
  } catch {}
  if (file.size > 5 * 1024 * 1024) throw new Error('Photo is too large (max 5 MB).');
  return file;
}

export async function uploadDoc(docType, rawFile, extra = {}) {
  const file = await compressImage(rawFile);
  const sign = await api('/api/partner/docs/sign', { docType });
  const { error } = await supabase.storage.from('driver-docs').uploadToSignedUrl(sign.path, sign.token, file);
  if (error) throw new Error('Upload failed. Please try again.');
  return api('/api/partner/docs/submit', { docType, path: sign.path, ...extra });
}
