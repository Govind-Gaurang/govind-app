import { createClient } from '@supabase/supabase-js';
import { prepareImage, quickOcr, withTimeout, sleep, DocError } from './ocr';

export { compressImage } from './ocr';

export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { storageKey: 'govind-captain-auth', persistSession: true, autoRefreshToken: true }
});

const BUCKET = 'driver-docs';
const DOCS_SIGN_URL = '/api/partner/docs/sign';
const DOCS_SUBMIT_URL = '/api/partner/docs/submit';
const DOC_TYPES = ['rc_front', 'rc_back', 'road_tax', 'dl', 'id_proof', 'selfie', 'permit'];

export async function api(path, body, method = 'POST', { timeoutMs = 15000 } = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: method === 'GET' ? undefined : JSON.stringify(body || {}),
      signal: ctrl.signal
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw new DocError('TIMEOUT', 'The server is slow to respond. Please try again.');
    throw new DocError('NETWORK', 'No internet connection. Please check your network and try again.');
  } finally {
    clearTimeout(timer);
  }
  const d = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new DocError(d.code || String(res.status), d.error || 'Request failed. Please try again.');
    e.status = res.status;
    throw e;
  }
  return d;
}

const isTransient = (e) => {
  const s = Number(e?.status || 0);
  if (['NETWORK', 'TIMEOUT', 'UPLOAD_TIMEOUT'].includes(e?.code)) return true;
  return s === 0 ? e?.code === 'UPLOAD_NETWORK' : s === 408 || s === 429 || s >= 500;
};

async function retry(fn, { tries = 3, base = 800 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn(i);
    } catch (e) {
      last = e;
      if (i === tries - 1 || !isTransient(e)) break;
      await sleep(base * 2 ** i);
    }
  }
  throw last;
}

function checkAbort(signal) {
  if (signal?.aborted) throw new DocError('ABORTED', 'Upload cancelled.');
}
async function putFile(path, token, file) {
  let result;
  try {
    result = await withTimeout(
      supabase.storage.from(BUCKET).uploadToSignedUrl(path, token, file, { contentType: file.type || 'image/jpeg' }),
      60000,
      'UPLOAD_TIMEOUT',
      'The upload is taking too long on this network. Please try again.'
    );
  } catch (e) {
    if (e instanceof DocError) throw e;
    const err = new DocError('UPLOAD_NETWORK', 'The upload was interrupted. Please check your network and try again.');
    err.status = 0;
    throw err;
  }
  const error = result?.error;
  if (!error) return;
  const msg = String(error.message || '');
  if (/already exists|duplicate/i.test(msg)) return;
  const err = new DocError('UPLOAD_FAILED', /payload|too large|size/i.test(msg) ? 'The photo is too large to upload. Please take a new photo.' : 'Could not upload the photo. Please try again.');
  err.status = Number(error.statusCode || error.status) || (/fetch|network/i.test(msg) ? 0 : 400);
  if (err.status === 0) err.code = 'UPLOAD_NETWORK';
  throw err;
}

export async function uploadDoc(docType, rawFile, extra = {}, options = {}) {
  const { onProgress, onOcr, signal } = options;
  const report = (stage, percent, message) => { try { onProgress?.({ stage, percent, message }); } catch {} };

  if (!DOC_TYPES.includes(docType)) throw new DocError('BAD_TYPE', 'Unknown document type.');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new DocError('OFFLINE', 'You are offline. Please connect to the internet and try again.');

  report('preparing', 5, 'Preparing photo…');
  const prep = await prepareImage(rawFile);
  checkAbort(signal);

  if (options.ocr !== false && onOcr) {
    quickOcr(prep.blob, { docType, timeoutMs: 3000 }).then((r) => { try { onOcr(r); } catch {} }).catch(() => {});
  }

  report('signing', 20, 'Connecting…');
  let sign;
  try {
    sign = await retry(() => api(DOCS_SIGN_URL, { docType }), { tries: 2 });
  } catch (e) {
    throw e instanceof DocError ? e : new DocError('SIGN_FAILED', 'Could not start the upload. Please try again.');
  }
  checkAbort(signal);

  report('uploading', 40, 'Uploading photo…');
  let resigned = false;
  await retry(async () => {
    checkAbort(signal);
    try {
      await putFile(sign.path, sign.token, prep.file);
    } catch (e) {
      if ((e.status === 401 || e.status === 403) && !resigned) {
        resigned = true;
        sign = await api(DOCS_SIGN_URL, { docType });
        await putFile(sign.path, sign.token, prep.file);
        return;
      }
      throw e;
    }
  }, { tries: 3 });
  checkAbort(signal);

  report('saving', 90, 'Saving…');
  let saved;
  try {
    saved = await retry(() => api(DOCS_SUBMIT_URL, { docType, path: sign.path, ...extra }), { tries: 3 });
  } catch (e) {
    if (e instanceof DocError && e.code === 'NETWORK') throw new DocError('SAVE_FAILED', 'The photo was uploaded but could not be saved because of a network problem. Please try again.');
    throw e;
  }
  report('done', 100, 'Done');
  return { ...saved, path: sign.path, bytes: prep.bytes, originalBytes: prep.originalBytes, width: prep.width, height: prep.height };
}
