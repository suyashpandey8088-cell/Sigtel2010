/**
 * Extracts the Victory Always Academy crest from the supplied JPEG.
 *
 * The source artwork sits on a warm cream field. A plain colour key would eat
 * the white monogram and lettering too, so the background is removed with a
 * border flood fill: only the contiguous cream region touching the canvas edge
 * becomes transparent. Everything inside the shield — navy, gold, silver,
 * cream hairlines — is preserved exactly.
 *
 * Output: public/brand/victory-always-mark.png (trimmed, 2x, transparent)
 *         public/brand/victory-always-mark@1x.png (native resolution)
 */
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const SRC = "public/brand/victory-always-source.jpg";
const OUT_DIR = "public/brand";
const TOLERANCE = 34; // colour distance still considered "background"
const FEATHER = 1.1; // px of alpha blur to keep the edge clean

const { data, info } = await sharp(SRC)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width: W, height: H, channels } = info;

function px(x, y) {
  const i = (y * W + x) * channels;
  return [data[i], data[i + 1], data[i + 2]];
}

function dist(a, b) {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

// background = median-ish of the four corners
const corners = [px(2, 2), px(W - 3, 2), px(2, H - 3), px(W - 3, H - 3)];
const bg = [0, 1, 2].map(
  (c) => corners.reduce((s, p) => s + p[c], 0) / corners.length,
);
console.log("background sample", bg.map((v) => Math.round(v)));

// Flood fill from every border pixel
const isBg = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) {
  stack.push([x, 0], [x, H - 1]);
}
for (let y = 0; y < H; y++) {
  stack.push([0, y], [W - 1, y]);
}
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < 0 || y < 0 || x >= W || y >= H) continue;
  const idx = y * W + x;
  if (isBg[idx]) continue;
  if (dist(px(x, y), bg) > TOLERANCE) continue;
  isBg[idx] = 1;
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}

let bgCount = 0;
for (let i = 0; i < W * H; i++) bgCount += isBg[i];
console.log(`background ${((bgCount / (W * H)) * 100).toFixed(1)}% of the frame`);

// Build an RGBA image with the keyed alpha
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const s = i * channels;
  const d = i * 4;
  rgba[d] = data[s];
  rgba[d + 1] = data[s + 1];
  rgba[d + 2] = data[s + 2];
  rgba[d + 3] = isBg[i] ? 0 : 255;
}

// The artwork sits on cream, so its outermost pixels are a cm of blended
// cream-and-gold fringe. Erode one pixel, then feather, so no halo survives.
const eroded = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const d = (y * W + x) * 4;
    let keep = 255;
    if (y === 0 || x === 0 || y === H - 1 || x === W - 1) keep = 0;
    else {
      const nb = [-4, 4, -W * 4, W * 4];
      for (const o of nb) if (rgba[d + o + 3] < 128) keep = 0;
    }
    eroded[d] = rgba[d];
    eroded[d + 1] = rgba[d + 1];
    eroded[d + 2] = rgba[d + 2];
    eroded[d + 3] = keep ? rgba[d + 3] : 0;
  }
}

// Feather the cut edge so it does not alias when scaled.
const feathered = await sharp(eroded, { raw: { width: W, height: H, channels: 4 } })
  .blur(FEATHER)
  .raw()
  .toBuffer({ resolveWithObject: true });

// Keep the original colour, take the blurred alpha
const final = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const d = i * 4;
  final[d] = eroded[d];
  final[d + 1] = eroded[d + 1];
  final[d + 2] = eroded[d + 2];
  final[d + 3] = feathered.data[d + 3];
}

const trimmed = await sharp(final, { raw: { width: W, height: H, channels: 4 } })
  .trim({ threshold: 1 })
  .png({ compressionLevel: 9 })
  .toBuffer({ resolveWithObject: true });

const tw = trimmed.info.width;
const th = trimmed.info.height;
console.log(`trimmed mark ${tw}x${th}`);

await fs.mkdir(OUT_DIR, { recursive: true });
await sharp(trimmed.data)
  .resize({ width: tw * 2, height: th * 2, kernel: "lanczos3" })
  .sharpen({ sigma: 0.6, m1: 0.2, m2: 0.55 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT_DIR, "victory-always-mark.png"));
await sharp(trimmed.data)
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT_DIR, "victory-always-mark@1x.png"));

// Report the geometry of the crest in normalised units so the vector
// reconstruction can match the artwork's proportions.
const alpha = await sharp(trimmed.data).ensureAlpha().raw().toBuffer();
const A = (x, y) => alpha[(y * tw + x) * 4 + 3];
const rows = [];
for (let y = 0; y < th; y++) {
  let minX = tw;
  let maxX = -1;
  for (let x = 0; x < tw; x++) {
    if (A(x, y) > 40) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  if (maxX >= 0) rows.push({ y, minX, maxX });
}
const top = rows[0].y;
const bottom = rows[rows.length - 1].y;
const widest = rows.reduce((a, b) => (b.maxX - b.minX > a.maxX - a.minX ? b : a));
console.log(
  `vertical span ${top}..${bottom} (${(((bottom - top) / th) * 100).toFixed(1)}% of height), widest row y=${widest.y} ${widest.minX}..${widest.maxX}`,
);
// sample palette
const sample = async (x, y) =>
  (await sharp(trimmed.data).extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer()).slice(0, 3);
console.log("navy interior", [...(await sample(Math.round(tw * 0.5), Math.round(th * 0.36)))]);
console.log("gold border", [...(await sample(Math.round(tw * 0.5), top + 8))]);
console.log("silver monogram", [...(await sample(Math.round(tw * 0.47), Math.round(th * 0.2)))]);
