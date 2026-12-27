/**
 * Decomposes the Victory Always Academy crest into animatable pieces.
 *
 * The crest is the authority: nothing is redrawn or re-lettered. The artwork is
 * split into its own real parts — gold border, laurel leaves, the VA monogram,
 * every wordmark letter, the two stars — so the film can assemble it and land on
 * pixel-exact artwork at the end.
 *
 *   public/brand/reveal/atlas.png      every piece, packed
 *   public/brand/reveal/manifest.json  geometry, silhouette contour, palette
 */
import sharp from "sharp";
import fs from "node:fs/promises";

const SRC = "public/brand/victory-always-mark.png"; // 2x, transparent
const OUT = "public/brand/reveal";

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const at = (x, y) => (y * W + x) * 4;

/* ------------------------------------------------------------------ colour */

function hsv(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max === 0 ? 0 : d / max, max];
}

const isGold = new Uint8Array(W * H);
const isLight = new Uint8Array(W * H);
const solid = new Uint8Array(W * H);

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = at(x, y);
    if (data[i + 3] < 90) continue;
    solid[y * W + x] = 1;
    const [h, s, v] = hsv(data[i], data[i + 1], data[i + 2]);
    if (s > 0.24 && h > 18 && h < 62 && v > 0.22) isGold[y * W + x] = 1;
    else if (v > 0.52 && s < 0.28) isLight[y * W + x] = 1;
  }
}

/* ---------------------------------------------------------------- distance */

const dist = new Uint8Array(W * H);
{
  const q = [];
  for (let i = 0; i < W * H; i++) {
    if (!solid[i]) {
      dist[i] = 0;
      q.push(i);
    } else dist[i] = 255;
  }
  let head = 0;
  while (head < q.length) {
    const i = q[head++];
    const d = dist[i];
    const x = i % W;
    const y = (i / W) | 0;
    const nb = [
      x > 0 ? i - 1 : -1,
      x < W - 1 ? i + 1 : -1,
      y > 0 ? i - W : -1,
      y < H - 1 ? i + W : -1,
    ];
    for (const n of nb) {
      if (n >= 0 && dist[n] > d + 1) {
        dist[n] = d + 1;
        q.push(n);
      }
    }
  }
}

const BORDER_DEPTH = 11; // px at 2x — the gold ring, measured from the edge

/* --------------------------------------------------------------- components */

function label(mask) {
  const seen = new Uint8Array(W * H);
  const comps = [];
  for (let i = 0; i < W * H; i++) {
    if (seen[i] || !mask[i]) continue;
    const stack = [i];
    seen[i] = 1;
    const px = [];
    let minX = W, maxX = -1, minY = H, maxY = -1;
    while (stack.length) {
      const j = stack.pop();
      const x = j % W;
      const y = (j / W) | 0;
      px.push(j);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const nb = [
        x > 0 ? j - 1 : -1,
        x < W - 1 ? j + 1 : -1,
        y > 0 ? j - W : -1,
        y < H - 1 ? j + W : -1,
      ];
      for (const n of nb) {
        if (n >= 0 && !seen[n] && mask[n]) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (px.length >= 40) {
      comps.push({
        px,
        n: px.length,
        minX,
        maxX,
        minY,
        maxY,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
      });
    }
  }
  return comps.sort((a, b) => b.n - a.n);
}

/* ------------------------------------------------------------------ masks */

// gold ring — the pieces that hug the silhouette edge
const ringMask = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (isGold[i] && dist[i] <= BORDER_DEPTH) ringMask[i] = 1;
}

// light mask minus the cream pinstripe that follows the border (it belongs to
// the base artwork, not to an animatable piece)
const lightComps = label(isLight);
const pinstripe = new Uint8Array(W * H);
const rest = [];
for (const c of lightComps) {
  const spansW = c.maxX - c.minX > W * 0.7;
  const spansH = c.maxY - c.minY > H * 0.7;
  if (spansW && spansH) for (const p of c.px) pinstripe[p] = 1;
  else rest.push(c);
}

const monogramMask = new Uint8Array(W * H);
const bigEmblem = rest.filter(
  (c) => c.cy < H * 0.5 && c.n > 5000 && !(c.maxY - c.minY < H * 0.12),
);
for (const c of bigEmblem) for (const p of c.px) monogramMask[p] = 1;

const starCrest = rest.find(
  (c) => c.cy < H * 0.42 && c.cx > W * 0.55 && c.n < 4000,
);
const starFoot = rest.find((c) => c.cy > H * 0.8 && c.n < 4000);

const textMask = new Uint8Array(W * H);
for (const c of rest) {
  if (bigEmblem.includes(c) || c === starCrest || c === starFoot) continue;
  if (c.minY < H * 0.58) continue; // emblem halo / noise
  for (const p of c.px) textMask[p] = 1;
}

/* --------------------------------------------------------------- dilation */

function dilate(mask, radius) {
  const out = new Uint8Array(W * H);
  const INF = 1e6;
  const d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = mask[i] ? 0 : INF;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 1);
      if (y > 0) v = Math.min(v, d[i - W] + 1);
      if (x > 0 && y > 0) v = Math.min(v, d[i - W - 1] + 1.414);
      if (x < W - 1 && y > 0) v = Math.min(v, d[i - W + 1] + 1.414);
      d[i] = v;
    }
  }
  for (let y = H - 1; y >= 0; y--) {
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      let v = d[i];
      if (x < W - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < H - 1) v = Math.min(v, d[i + W] + 1);
      if (x < W - 1 && y < H - 1) v = Math.min(v, d[i + W + 1] + 1.414);
      if (x > 0 && y < H - 1) v = Math.min(v, d[i + W - 1] + 1.414);
      d[i] = v;
    }
  }
  for (let i = 0; i < W * H; i++) if (d[i] <= radius) out[i] = 1;
  return out;
}

/* --------------------------------------------------------------- the pieces */

const pieces = [];
const covered = new Uint8Array(W * H); // union of every piece footprint

function addPiece({ id, kind, seed, grow = 4, order = 0, clip }) {
  const grown = dilate(seed, grow);
  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!grown[i] || !solid[i]) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return null;
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const buf = Buffer.alloc(w * h * 4);
  let seedCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y + minY) * W + (x + minX);
      const di = (y * w + x) * 4;
      const inside =
        grown[si] && solid[si] && !(clip && !clip[si] && !seed[si]);
      buf[di] = data[si * 4];
      buf[di + 1] = data[si * 4 + 1];
      buf[di + 2] = data[si * 4 + 2];
      buf[di + 3] = inside ? data[si * 4 + 3] : 0;
      if (seed[si]) seedCount++;
    }
  }
  if (seedCount < 30) return null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y + minY) * W + (x + minX);
      if (buf[(y * w + x) * 4 + 3] > 0) covered[si] = 1;
    }
  }
  const piece = {
    id,
    kind,
    buf,
    w,
    h,
    x: minX,
    y: minY,
    order,
    cx: minX + w / 2,
    cy: minY + h / 2,
  };
  pieces.push(piece);
  return piece;
}

/* laurel — each gold cluster (leaf or touching pair) is its own piece */
const leafSeeds = label(isGold).filter(
  (c) => c !== null && !ringMask[c.px[0]] && c.n >= 250 && c.minY < H * 0.7,
);
const leaves = leafSeeds.map((c) => {
  const m = new Uint8Array(W * H);
  for (const p of c.px) m[p] = 1;
  return { c, m };
});
leaves.sort((a, b) => b.c.cy - a.c.cy); // tails first, crown last
leaves.forEach(({ c, m }, idx) => {
  addPiece({
    id: `leaf-${String(idx).padStart(2, "0")}`,
    kind: c.cx < W / 2 ? "laurel-left" : "laurel-right",
    seed: m,
    grow: 4,
    order: idx,
  });
});

/* monogram */
addPiece({ id: "monogram", kind: "monogram", seed: monogramMask, grow: 7 });

/* stars */
if (starCrest) {
  const m = new Uint8Array(W * H);
  for (const p of starCrest.px) m[p] = 1;
  addPiece({ id: "star-crest", kind: "star-crest", seed: m, grow: 5 });
}
if (starFoot) {
  const m = new Uint8Array(W * H);
  for (const p of starFoot.px) m[p] = 1;
  addPiece({ id: "star-foot", kind: "star-foot", seed: m, grow: 5 });
}

/* wordmark — column-run segmentation per typographic line */
const rowsWithInk = [];
for (let y = Math.round(H * 0.58); y < H; y++) {
  let c = 0;
  for (let x = 0; x < W; x++) if (textMask[y * W + x]) c++;
  if (c > 6) rowsWithInk.push(y);
}
const bands = [];
for (const y of rowsWithInk) {
  const band = bands[bands.length - 1];
  if (band && y - band.y1 <= 10) band.y1 = y;
  else bands.push({ y0: y, y1: y });
}
const textBands = bands.filter((b) => b.y1 - b.y0 > 20);
console.log("text bands", textBands);

textBands.forEach((band, li) => {
  const cols = [];
  for (let x = 0; x < W; x++) {
    let c = 0;
    for (let y = band.y0; y <= band.y1; y++) if (textMask[y * W + x]) c++;
    cols.push(c);
  }
  const runs = [];
  let start = -1;
  for (let x = 0; x < W; x++) {
    if (cols[x] > 0 && start < 0) start = x;
  }
  // runs separated by gaps of >= 3 empty columns
  start = -1;
  let gap = 0;
  for (let x = 0; x < W; x++) {
    if (cols[x] > 0) {
      if (start < 0) start = x;
      gap = 0;
    } else if (start >= 0) {
      gap++;
      if (gap >= 3) {
        runs.push([start, x - gap]);
        start = -1;
        gap = 0;
      }
    }
  }
  if (start >= 0) runs.push([start, W - 1]);

  const merged = [];
  for (const r of runs) {
    const last = merged[merged.length - 1];
    if (last && r[0] - last[1] <= 4) last[1] = r[1];
    else merged.push([...r]);
  }

  merged.forEach(([x0, x1], i) => {
    const seed = new Uint8Array(W * H);
    for (let y = band.y0 - 2; y <= band.y1 + 2; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const idx = y * W + x;
        if (textMask[idx]) seed[idx] = 1;
      }
    }
    const name = li === 0 ? "victory" : "academy";
    addPiece({
      id: `${name}-${String(i).padStart(2, "0")}`,
      kind: li === 0 ? "word-victory" : "word-academy",
      seed,
      grow: 4,
      order: i,
    });
  });
});

const counts = pieces.reduce((acc, p) => {
  const k = p.kind.startsWith("laurel")
    ? "laurel"
    : p.kind.startsWith("word")
      ? "letters"
      : p.kind;
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});
console.log("pieces", pieces.length, counts);

/* ------------------------------------------------------------------- atlas */

const PAD = 6;
const sorted = [...pieces].sort((a, b) => b.h - a.h);
const atlasW = 2048;
let cursorX = PAD;
let cursorY = PAD;
let rowH = 0;
for (const p of sorted) {
  if (cursorX + p.w + PAD > atlasW) {
    cursorX = PAD;
    cursorY += rowH + PAD;
    rowH = 0;
  }
  p.sx = cursorX;
  p.sy = cursorY;
  cursorX += p.w + PAD;
  rowH = Math.max(rowH, p.h);
}
const atlasH = cursorY + rowH + PAD;

const atlas = Buffer.alloc(atlasW * atlasH * 4);
for (const p of pieces) {
  for (let y = 0; y < p.h; y++) {
    const from = y * p.w * 4;
    const to = ((p.sy + y) * atlasW + p.sx) * 4;
    p.buf.copy(atlas, to, from, from + p.w * 4);
  }
}

await fs.mkdir(OUT, { recursive: true });
await sharp(atlas, { raw: { width: atlasW, height: atlasH, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile(`${OUT}/atlas.png`);

/* ------------------------------------------------------- structural layers */
// A plate of the crest where every animatable piece has been lifted out and the
// hole refilled with the surrounding navy (nearest-neighbour inpaint). The film
// fills this plate in first, then the pieces land on top — so nothing pops or
// leaves a gap while a letter is still on its way in.
const plate = Buffer.from(data);
{
  const src = new Int32Array(W * H).fill(-1);
  const queue = [];
  for (let i = 0; i < W * H; i++) {
    if (!solid[i] || covered[i]) continue;
    src[i] = i;
    queue.push(i);
  }
  let head = 0;
  while (head < queue.length) {
    const i = queue[head++];
    const x = i % W;
    const y = (i / W) | 0;
    const nb = [
      [x > 0 ? i - 1 : -1],
      [x < W - 1 ? i + 1 : -1],
      [y > 0 ? i - W : -1],
      [y < H - 1 ? i + W : -1],
    ];
    for (const [n] of nb) {
      if (n < 0 || src[n] !== -1 || !solid[n]) continue;
      src[n] = src[i];
      queue.push(n);
    }
  }
  for (let i = 0; i < W * H; i++) {
    if (!solid[i] || !covered[i]) continue;
    const from = src[i] >= 0 ? src[i] : i;
    plate[i * 4] = data[from * 4];
    plate[i * 4 + 1] = data[from * 4 + 1];
    plate[i * 4 + 2] = data[from * 4 + 2];
  }
}

// The inpaint is high frequency; a low pass turns it into the broad tonal
// field the shield actually has, with no trace of the lifted artwork.
const smoothPlate = await sharp(plate, { raw: { width: W, height: H, channels: 4 } })
  .resize(48, 59, { kernel: "cubic" })
  .resize(W, H, { kernel: "cubic" })
  .raw()
  .toBuffer();

async function writeLayer(name, predicate, source) {
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    if (!solid[i] || !predicate(i)) continue;
    buf[i * 4] = source[i * 4];
    buf[i * 4 + 1] = source[i * 4 + 1];
    buf[i * 4 + 2] = source[i * 4 + 2];
    buf[i * 4 + 3] = data[i * 4 + 3];
  }
  await sharp(buf, { raw: { width: W, height: H, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/${name}.png`);
}
// The rim carries the gold band, its lit bevel and the cream pinstripe inside.
await writeLayer("rim", (i) => dist[i] <= 30, plate);

/* ------------------------------------------------------- silhouette contour */

const rows = [];
for (let y = 0; y < H; y++) {
  let minX = W, maxX = -1;
  for (let x = 0; x < W; x++) {
    if (data[at(x, y) + 3] > 110) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  if (maxX >= 0) rows.push({ y, minX, maxX });
}
const contour = [];
const STEP = 3;
for (let i = 0; i < rows.length; i += STEP) contour.push([rows[i].minX, rows[i].y]);
for (let i = rows.length - 1; i >= 0; i -= STEP) contour.push([rows[i].maxX, rows[i].y]);

let borderSum = 0;
let borderN = 0;
for (let i = 0; i < W * H; i++) {
  if (ringMask[i]) {
    borderSum += dist[i];
    borderN++;
  }
}

const sampleAt = (x, y) => {
  const i = at(Math.round(x), Math.round(y));
  return [data[i], data[i + 1], data[i + 2]];
};

const manifest = {
  source: { width: W / 2, height: H / 2, scale: 2 },
  art: { w: W, h: H },
  atlas: { src: "/brand/reveal/atlas.png", width: atlasW, height: atlasH },
  mark: { src: "/brand/victory-always-mark.png", width: W, height: H },
  contour,
  contourStep: STEP,
  borderThickness: borderSum / Math.max(1, borderN),
  palette: {
    navy: "#101c26",
    navyDeep: "#070d13",
    navyLift: "#1d2f3d",
    gold: "#c9a35f",
    goldDeep: "#8a6a2c",
    goldLight: "#f6e3b0",
    silver: "#e9e7e0",
    cream: "#f6f3ea",
  },
  samples: {
    interior: sampleAt(W * 0.5, H * 0.45),
    border: sampleAt(W * 0.5, H * 0.02),
    gold: sampleAt(W * 0.27, H * 0.36),
    monogram: sampleAt(W * 0.36, H * 0.25),
  },
  pieces: pieces.map((p) => ({
    id: p.id,
    kind: p.kind,
    sx: p.sx,
    sy: p.sy,
    sw: p.w,
    sh: p.h,
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    order: p.order,
    cx: p.cx,
    cy: p.cy,
  })),
};

await fs.writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest));
console.log("atlas", atlasW, atlasH, "border ~", (borderSum / borderN).toFixed(2));
