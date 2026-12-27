/** Debug view: renders the decomposed pieces with their bounding boxes. */
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import fs from "node:fs/promises";

const m = JSON.parse(await fs.readFile("public/brand/reveal/manifest.json", "utf8"));
const atlas = await loadImage(`public/brand/reveal/atlas.png`);
const W = m.art.w;
const H = m.art.h;

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");
ctx.fillStyle = "#2a2f36";
ctx.fillRect(0, 0, W, H);

// faint crest for alignment
try {
  const crest = await loadImage("public/brand/victory-always-mark.png");
  ctx.globalAlpha = 0.22;
  ctx.drawImage(crest, 0, 0, W, H);
  ctx.globalAlpha = 1;
} catch {}

const colours = {
  laurel: ["#ff9d5c", "#ffd166"],
  monogram: ["#8ecae6", "#a8dadc"],
  star: ["#cdb4db", "#ffc8dd"],
  word: ["#a7c957", "#90be6d"],
};

ctx.font = "14px sans-serif";
for (const p of m.pieces) {
  ctx.drawImage(atlas, p.sx, p.sy, p.sw, p.sh, p.x, p.y, p.w, p.h);
}
for (const p of m.pieces) {
  const key = p.kind.startsWith("laurel")
    ? "laurel"
    : p.kind === "monogram"
      ? "monogram"
      : p.kind.startsWith("star")
        ? "star"
        : "word";
  ctx.strokeStyle = colours[key][1];
  ctx.lineWidth = 1;
  ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
}

await fs.writeFile("public/brand/reveal/debug-pieces.png", await canvas.encode("png"));

// second view: base only (crest above/below thresholds) — draw ring + everything
// not covered by a piece, to check that nothing of the artwork is orphaned.
const cover = new Uint8Array(W * H);
for (const p of m.pieces) {
  for (let y = 0; y < p.h; y++) {
    for (let x = 0; x < p.w; x++) cover[(p.y + y) * W + p.x + x] = 1;
  }
}
const crestImg = await loadImage("public/brand/victory-always-mark.png");
const c2 = createCanvas(W, H);
const x2 = c2.getContext("2d");
x2.fillStyle = "#0b1319";
x2.fillRect(0, 0, W, H);
x2.drawImage(crestImg, 0, 0, W, H);
x2.globalCompositeOperation = "destination-out";
for (const p of m.pieces) {
  x2.fillStyle = "#000";
  x2.fillRect(p.x, p.y, p.w, p.h);
}
await fs.writeFile("public/brand/reveal/debug-base.png", await c2.encode("png"));
console.log("wrote debug views");
