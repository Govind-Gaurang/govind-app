const cache = new Map();

export function loadImage(src) {
  if (!cache.has(src)) {
    cache.set(src, new Promise((res, rej) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('Tile image could not be loaded'));
      im.src = src;
    }));
  }
  return cache.get(src);
}

export const loadFaces = (product) => Promise.all((product.faces || []).map((src) => loadImage(src)));

function drawCover(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function drawTile(ctx, img, x, y, w, h, rotated) {
  if (!rotated) return drawCover(ctx, img, x, y, w, h);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-Math.PI / 2);
  drawCover(ctx, img, -h / 2, -w / 2, h, w);
  ctx.restore();
}

export function makeCell(imgs, t, grout, groutColor, orientation, maxPx = 512) {
  const bc = imgs.length > 1 ? 2 : 1;
  const br = bc;
  const scale = maxPx / Math.max(t.pw + grout, t.ph + grout);
  const cw = (t.pw + grout) * scale;
  const ch = (t.ph + grout) * scale;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(cw * bc));
  canvas.height = Math.max(1, Math.round(ch * br));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = groutColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let r = 0; r < br; r++) {
    for (let c = 0; c < bc; c++) {
      drawTile(
        ctx,
        imgs[(r * bc + c) % imgs.length],
        c * cw + (grout * scale) / 2,
        r * ch + (grout * scale) / 2,
        t.pw * scale,
        t.ph * scale,
        orientation === 'horizontal'
      );
    }
  }
  return { canvas, bc, br, cellWmm: t.pw + grout, cellHmm: t.ph + grout, scale };
}
