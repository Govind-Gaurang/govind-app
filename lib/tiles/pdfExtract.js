// lib/tiles/pdfExtract.js
'use client';

const PDFJS_VERSION = '3.11.174';
const WORKER_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;
const CODE_RE = /\b([A-Z]{1,4}[-s]?d{3,5}[A-Z]?|d{3,5}[-s]?[A-Z]{1,3})\b/;

let pdfjsPromise = null;

async function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.js');
      if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = WORKER_CDN;
      }
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

function runs(profile, minGap, minLen) {
  const out = [];
  let s = -1;
  let gap = 0;
  for (let i = 0; i < profile.length; i++) {
    if (profile[i]) {
      if (s < 0) s = i;
      gap = 0;
    } else if (s >= 0 && ++gap > minGap) {
      if (i - gap - s >= minLen) out.push([s, i - gap]);
      s = -1;
      gap = 0;
    }
  }
  if (s >= 0 && profile.length - s >= minLen) out.push([s, profile.length - 1]);
  return out;
}

function nonWhiteMask(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data;
  const m = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    m[p] = d[i + 3] > 20 && (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) ? 1 : 0;
  }
  return m;
}

function findBlocks(mask, w, h, grid) {
  if (grid) {
    const [c, r] = grid;
    const bw = w / c;
    const bh = h / r;
    const out = [];
    for (let y = 0; y < r; y++) {
      for (let x = 0; x < c; x++) {
        out.push({ x: x * bw + bw * 0.04, y: y * bh + bh * 0.04, w: bw * 0.92, h: bh * 0.92 });
      }
    }
    return out;
  }

  const step = 2;
  const cols = new Uint8Array(Math.ceil(w / step));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (mask[y * w + x]) cols[(x / step) | 0]++;
    }
  }

  const colProf = Array.from(cols, (v) => (v > (h / step) * 0.02 ? 1 : 0));
  const out = [];

  for (const [c0, c1] of runs(colProf, 12, 40)) {
    const x0 = c0 * step;
    const x1 = c1 * step;
    const rows = new Uint8Array(Math.ceil(h / step));
    for (let y = 0; y < h; y += step) {
      for (let x = x0; x < x1; x += step) {
        if (mask[y * w + x]) rows[(y / step) | 0]++;
      }
    }
    const rowProf = Array.from(rows, (v) => (v > ((x1 - x0) / step) * 0.04 ? 1 : 0));
    for (const [r0, r1] of runs(rowProf, 14, 40)) {
      const b = { x: x0, y: r0 * step, w: x1 - x0, h: (r1 - r0) * step };
      if (b.w * b.h > w * h * 0.04) out.push(b);
    }
  }
  return out;
}

function stats(ctx, b) {
  const d = ctx.getImageData(b.x, b.y, b.w, b.h).data;
  let n = 0;
  let sum = 0;
  let sum2 = 0;
  let sat = 0;
  for (let i = 0; i < d.length; i += 64) {
    const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    sum += l;
    sum2 += l * l;
    n++;
    sat += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
  }
  const lum = sum / Math.max(1, n);
  return {
    lum,
    contrast: Math.sqrt(Math.max(0, sum2 / Math.max(1, n) - lum * lum)),
    sat: sat / Math.max(1, n),
  };
}

export async function extractCatalog(file, opts = {}) {
  const { scale = 2.5, grid = null, maxWidth = 1600, onProgress, signal } = opts;
  const pdfjs = await loadPdfjs();
  const data = await file.arrayBuffer();

  const pdf = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    useWorkerFetch: false,
    useSystemFonts: true,
  }).promise;

  const tiles = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    if (signal?.aborted) break;

    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    const tc = await page.getTextContent();
    const texts = tc.items
      .filter((i) => i.str.trim())
      .map((i) => {
        const [x, y] = pdfjs.Util.applyTransform([i.transform[4], i.transform[5]], vp.transform);
        return { s: i.str.trim(), x, y };
      });

    const mask = nonWhiteMask(ctx, canvas.width, canvas.height);
    const blocks = findBlocks(mask, canvas.width, canvas.height, grid).map((b) => ({
      x: Math.max(0, Math.floor(b.x)),
      y: Math.max(0, Math.floor(b.y)),
      w: Math.floor(b.w),
      h: Math.floor(b.h),
    }));

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (!b.w || !b.h) continue;

      const near = texts.filter(
        (t) =>
          t.x >= b.x - 20 &&
          t.x <= b.x + b.w + 20 &&
          t.y >= b.y - 10 &&
          t.y <= b.y + b.h + 90
      );
      const joined = near.map((t) => t.s).join(' ');
      const codeM = joined.match(CODE_RE);
      const st = stats(ctx, b);

      const out = document.createElement('canvas');
      const k = Math.min(1, maxWidth / b.w);
      out.width = Math.floor(b.w * k);
      out.height = Math.floor(b.h * k);
      out.getContext('2d').drawImage(canvas, b.x, b.y, b.w, b.h, 0, 0, out.width, out.height);

      const blob = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.92));
      if (!blob) continue;

      const code = codeM ? codeM[1].replace(/s+/g, '-').toUpperCase() : `P${p}-${i + 1}`;
      const name = near.slice(0, 3).map((t) => t.s).join(' ').slice(0, 60) || `Design ${p}-${i + 1}`;

      tiles.push({
        id: `p${p}-${i}`,
        page: p,
        blob,
        preview: URL.createObjectURL(blob),
        code,
        name,
        include: true,
        faces: null,
        ...st,
        text: joined.slice(0, 240),
      });
    }

    page.cleanup();
    onProgress?.(p, pdf.numPages);
  }

  return tiles;
}

export function arrangeConcepts(items) {
  const list = items.filter((t) => t.include);
  const sets = [];

  for (let i = 0; i < list.length; i += 4) {
    const g = list.slice(i, i + 4);
    const byLum = [...g].sort((a, b) => (b.lum ?? 0.5) - (a.lum ?? 0.5));
    const roles = {};
    const take = (key, t) => {
      if (t && !Object.values(roles).includes(t)) roles[key] = t;
    };

    take('LIGHT', byLum[0]);
    take('DARK', byLum[byLum.length - 1]);
    take(
      'HIGHLIGHTER',
      [...g]
        .sort(
          (a, b) =>
            ((b.contrast ?? 0.5) + (b.sat ?? 0.5)) -
            ((a.contrast ?? 0.5) + (a.sat ?? 0.5))
        )
        .find((t) => !Object.values(roles).includes(t))
    );
    take('FLOOR', g.find((t) => !Object.values(roles).includes(t)));

    sets.push(roles);
  }

  return sets;
}
