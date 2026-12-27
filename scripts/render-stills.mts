/**
 * Renders preview stills of the reveal from the very code the browser runs.
 * Frames are written to .preview/ (git-ignored) for review.
 */
import { createCanvas, loadImage } from "@napi-rs/canvas";
import fs from "node:fs/promises";
import { createRevealScene } from "../lib/reveal/scene.ts";

const manifest = JSON.parse(
  await fs.readFile("public/brand/reveal/manifest.json", "utf8"),
);
const load = (p) => loadImage(p);
const assets = {
  atlas: await load("public/brand/reveal/atlas.png"),
  rim: await load("public/brand/reveal/rim.png"),
  mark: await load("public/brand/victory-always-mark.png"),
};

const scene = createRevealScene(manifest, assets, { makeCanvas: createCanvas });

const times = process.argv.slice(2).map(Number);
const shots = times.length
  ? times
  : [0.4, 1.2, 2.0, 2.6, 3.2, 3.8, 4.3, 4.9, 5.6, 6.4, 7.1, 7.8, 8.4, 9.1, 9.8, 11.9];

const W = 1600;
const H = 900;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

await fs.mkdir(".preview", { recursive: true });
for (const t of shots) {
  const t0 = Date.now();
  scene.draw(ctx, t, W, H);
  const name = `.preview/t${t.toFixed(1).padStart(4, "0")}.png`;
  await fs.writeFile(name, await canvas.encode("png"));
  console.log(name, `${Date.now() - t0}ms`);
}

// contact sheet
const cols = 4;
const rows = Math.ceil(shots.length / cols);
const sw = 400;
const sh = 225;
const sheet = createCanvas(cols * sw, rows * sh);
const sctx = sheet.getContext("2d");
sctx.fillStyle = "#000";
sctx.fillRect(0, 0, sheet.width, sheet.height);
const small = createCanvas(sw, sh);
const smctx = small.getContext("2d");
for (let i = 0; i < shots.length; i++) {
  scene.draw(smctx, shots[i], sw, sh);
  sctx.drawImage(small, (i % cols) * sw, Math.floor(i / cols) * sh);
}
await fs.writeFile(".preview/contact.png", await sheet.encode("png"));
console.log("contact sheet written");
