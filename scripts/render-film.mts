/**
 * Renders the Victory Always Academy reveal to a film.
 *
 *   npx tsx scripts/render-audio.mts            # the score -> .preview/score.wav
 *   npx tsx scripts/render-film.mts 3840 2160 public/brand/film/reveal-4k.mp4
 *   npx tsx scripts/render-film.mts 1920 1080 public/brand/film/reveal-1080p.mp4
 *
 * The video comes from exactly the code the browser plays (lib/reveal/scene.ts),
 * frame by frame, piped straight into ffmpeg. ffmpeg is taken from $FFMPEG_BIN,
 * falling back to `ffmpeg` on the PATH.
 */
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { createRevealScene, REVEAL_DURATION } from "../lib/reveal/scene.ts";

const FFMPEG = process.env.FFMPEG_BIN || "ffmpeg";
const W = Number(process.argv[2] || 3840);
const H = Number(process.argv[3] || 2160);
const OUT = process.argv[4] || "public/brand/film/reveal-4k.mp4";
const AUDIO = process.env.SCORE_WAV || ".preview/score.wav";
const FPS = 30;
const FRAMES = Math.round(REVEAL_DURATION * FPS);

const manifest = JSON.parse(
  await fsp.readFile("public/brand/reveal/manifest.json", "utf8"),
);
const assets = {
  atlas: await loadImage("public/brand/reveal/atlas.png"),
  rim: await loadImage("public/brand/reveal/rim.png"),
  mark: await loadImage("public/brand/victory-always-mark.png"),
};

const scene = createRevealScene(manifest, assets, { makeCanvas: createCanvas });

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

await fsp.mkdir(path.dirname(OUT), { recursive: true });

const args = [
  "-y",
  "-hide_banner",
  "-loglevel",
  "warning",
  "-f",
  "rawvideo",
  "-pixel_format",
  "rgba",
  "-video_size",
  `${W}x${H}`,
  "-framerate",
  String(FPS),
  "-i",
  "-",
];

if (fs.existsSync(AUDIO)) {
  args.push("-i", AUDIO, "-c:a", "aac", "-b:a", "192k");
} else {
  console.warn("no score found — writing a silent film");
}

args.push(
  "-c:v",
  "libx264",
  "-preset",
  W > 2000 ? "medium" : "slow",
  "-crf",
  W > 2000 ? "21" : "19",
  "-pix_fmt",
  "yuv420p",
  "-profile:v",
  "high",
  "-x264-params",
  "keyint=60:min-keyint=30",
  "-movflags",
  "+faststart",
  "-shortest",
  OUT,
);

console.log(`rendering ${FRAMES} frames at ${W}x${H} → ${OUT}`);
const ff = spawn(FFMPEG, args, { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise<void>((resolve, reject) => {
  ff.on("error", reject);
  ff.on("close", (code) =>
    code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)),
  );
});

const started = Date.now();
for (let i = 0; i < FRAMES; i++) {
  const t = i / FPS;
  scene.draw(ctx, t, W, H);
  const raw = (canvas as unknown as { data: () => Buffer }).data();
  if (!ff.stdin.write(raw)) await once(ff.stdin, "drain");
  if (i % 30 === 0) {
    const elapsed = (Date.now() - started) / 1000;
    const eta = (elapsed / (i + 1)) * (FRAMES - i - 1);
    console.log(
      `  frame ${String(i).padStart(3)}/${FRAMES}  t=${t.toFixed(2)}s  ${elapsed.toFixed(0)}s elapsed  ~${eta.toFixed(0)}s left`,
    );
  }
}
ff.stdin.end();
await done;

const stat = await fsp.stat(OUT);
console.log(
  `done in ${((Date.now() - started) / 1000).toFixed(0)}s — ${(stat.size / 1e6).toFixed(1)} MB`,
);
