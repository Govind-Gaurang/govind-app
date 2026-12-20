const MM_PER_FT = 304.8;

export function calcRequirement({
  surfaceWidthFt = 10,
  surfaceHeightFt = 10,
  tileWmm = 600,
  tileHmm = 600,
  groutMm = 3,
  orientation = 'vertical',
  pcsPerBox = 4,
  kgPerBox = 28,
  sqftPerBox = 15.5,
  wastagePct = 7,
  moqBoxes = 1
}) {
  const wFt = Math.max(0.5, Number(surfaceWidthFt) || 1);
  const hFt = Math.max(0.5, Number(surfaceHeightFt) || 1);
  const [tw, th] = orientation === 'horizontal'
    ? [Math.max(tileWmm, tileHmm), Math.min(tileWmm, tileHmm)]
    : [Math.min(tileWmm, tileHmm), Math.max(tileWmm, tileHmm)];

  const W = wFt * MM_PER_FT;
  const H = hFt * MM_PER_FT;
  const cols = Math.max(1, Math.ceil((W + groutMm) / (tw + groutMm)));
  const rows = Math.max(1, Math.ceil((H + groutMm) / (th + groutMm)));

  const surfaceSqft = Math.round(wFt * hFt * 100) / 100;
  const needSqft = surfaceSqft * (1 + Math.max(0, Number(wastagePct) || 0) / 100);
  const rawBoxes = Math.ceil(needSqft / Math.max(0.1, Number(sqftPerBox) || 1));
  const boxes = Math.max(rawBoxes, Math.max(1, Number(moqBoxes) || 1));
  const pieces = boxes * Math.max(1, Number(pcsPerBox) || 1);
  const weightKg = Math.round(boxes * Math.max(0.5, Number(kgPerBox) || 1) * 10) / 10;
  const tonnes = Math.round(weightKg) / 1000;
  const coverageSqft = Math.round(boxes * sqftPerBox * 100) / 100;

  return {
    cols,
    rows,
    pieces,
    boxes,
    weightKg,
    tonnes,
    surfaceSqft,
    coverageSqft,
    moqApplied: boxes > rawBoxes
  };
}
