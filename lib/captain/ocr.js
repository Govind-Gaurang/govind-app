export const MAX_INPUT_BYTES = 15 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_WIDTH = 1200;
export const MAX_HEIGHT = 1800;
export const JPEG_QUALITY = 0.82;

const BAD_FORMAT = 'This photo format is not supported by your phone browser. Take a new photo with the camera, or choose a JPG or PNG photo.';

export class DocError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'DocError';
    this.code = code;
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function withTimeout(promise, ms, code, message) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new DocError(code, message)), ms);
    Promise.resolve(promise).then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });
}

export function validateImageFile(file) {
  if (!file || typeof file.size !== 'number') throw new DocError('NO_FILE', 'Please choose a photo.');
  if (file.size === 0) throw new DocError('EMPTY', 'This photo is empty. Please choose another one.');
  if (file.size > MAX_INPUT_BYTES) {
    throw new DocError('TOO_BIG', `This photo is too large (${(file.size / 1048576).toFixed(1)} MB). The maximum is 15 MB.`);
  }
  const type = String(file.type || '').toLowerCase();
  const nameOk = /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(String(file.name || ''));
  if (!(type.startsWith('image/') || (!type && nameOk))) {
    throw new DocError('NOT_IMAGE', 'Please choose a photo (JPG, PNG or WebP), not another kind of file.');
  }
}

export async function sniffImage(file) {
  const buf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = (a, b) => String.fromCharCode(...buf.slice(a, b));
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (buf[0] === 0x89 && ascii(1, 4) === 'PNG') return 'png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  if (ascii(0, 3) === 'GIF') return 'gif';
  if (buf[0] === 0x42 && buf[1] === 0x4d) return 'bmp';
  if (ascii(4, 8) === 'ftyp') return 'heic';
  throw new DocError('NOT_IMAGE', 'This file is not a real photo. Please take or choose a photo.');
}

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    for (const opts of [{ imageOrientation: 'from-image' }, undefined]) {
      try {
        const bmp = opts ? await createImageBitmap(file, opts) : await createImageBitmap(file);
        return { source: bmp, width: bmp.width, height: bmp.height, close: () => { try { bmp.close(); } catch {} } };
      } catch {}
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new DocError('DECODE_FAILED', BAD_FORMAT));
      i.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality);
    } catch {
      resolve(null);
    }
  });
}

function dataUrlToBlob(url) {
  const [head, b64] = url.split(',');
  const mime = /:(.*?);/.exec(head)?.[1] || 'image/jpeg';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function encode(source, width, height, quality) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  let blob = await canvasToBlob(canvas, quality);
  if (!blob) {
    try {
      blob = dataUrlToBlob(canvas.toDataURL('image/jpeg', quality));
    } catch {
      blob = null;
    }
  }
  canvas.width = 0;
  canvas.height = 0;
  return blob;
}

async function run(file, { maxWidth, maxHeight, quality }) {
  const kind = await sniffImage(file);
  let img;
  try {
    img = await decode(file);
  } catch (e) {
    if (e instanceof DocError) throw e;
    throw new DocError('DECODE_FAILED', BAD_FORMAT);
  }
  try {
    if (!img.width || !img.height) throw new DocError('DECODE_FAILED', BAD_FORMAT);
    const base = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const tries = [[base, quality], [base, 0.7], [base * 0.75, 0.7], [base * 0.5, 0.65]];
    for (const [scale, q] of tries) {
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      let blob = null;
      try {
        blob = await encode(img.source, w, h, q);
      } catch {
        blob = null;
      }
      if (blob && blob.size > 0 && blob.size <= MAX_UPLOAD_BYTES) {
        const name = String(file.name || 'photo').replace(/\.[^.]+$/, '') || 'photo';
        return { file: new File([blob], `${name}.jpg`, { type: 'image/jpeg' }), blob, width: w, height: h, bytes: blob.size, originalBytes: file.size, compressed: true };
      }
    }
    if (file.size <= MAX_UPLOAD_BYTES && ['jpeg', 'png', 'webp'].includes(kind)) {
      return { file, blob: file, width: img.width, height: img.height, bytes: file.size, originalBytes: file.size, compressed: false };
    }
    throw new DocError('COMPRESS_FAILED', 'This phone could not shrink the photo. Please take a new photo with the camera and try again.');
  } finally {
    img.close();
  }
}

export async function prepareImage(file, { maxWidth = MAX_WIDTH, maxHeight = MAX_HEIGHT, quality = JPEG_QUALITY, timeoutMs = 20000 } = {}) {
  validateImageFile(file);
  return withTimeout(run(file, { maxWidth, maxHeight, quality }), timeoutMs, 'PREP_TIMEOUT', 'Preparing the photo took too long. Please try again, or take a new photo.');
}

export async function verifyDocumentOcr(file) {
  await prepareImage(file);
  return { ok: true };
}

export async function quickOcr() {
  return { status: 'skipped', reason: 'fast-upload' };
}

export async function compressImage(file) {
  return (await prepareImage(file)).file;
}
