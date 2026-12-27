/**
 * A tiny film player for the rendered reveal.
 *
 *   node scripts/play-film.mjs            # http://localhost:8080
 *
 * Serves the master (or the lighter web cut) with Range support so it can be
 * scrubbed, on a black page that autoplays silently and unmutes on a click
 * (browsers only allow sound after a gesture).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "public", "brand", "film");
const PORT = Number(process.env.PORT || 8080);

const FILES = {
  "/film.mp4": ["victory-always-academy-4k.mp4", "video/mp4"],
  "/film-1080.mp4": ["victory-always-academy-1080p.mp4", "video/mp4"],
  "/poster.jpg": ["final-frame-4k.jpg", "image/jpeg"],
};

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Victory Always Academy — The Rise of Excellence</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: grid;
    place-items: center;
    background: radial-gradient(120% 90% at 50% 0%, #0b1218 0%, #05080b 55%, #030507 100%);
    color: #e9e5da;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    overflow: hidden;
  }
  .stage {
    position: relative;
    width: min(96vw, calc(94vh * 16 / 9));
    aspect-ratio: 16 / 9;
    background: #000;
    border: 1px solid rgba(216, 184, 120, 0.18);
    box-shadow: 0 40px 120px -40px #000;
  }
  video { display: block; width: 100%; height: 100%; object-fit: contain; }
  .veil {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: linear-gradient(to bottom, rgba(4, 7, 10, 0.35), rgba(4, 7, 10, 0.6));
    cursor: pointer;
    transition: opacity 0.4s ease;
  }
  .veil[hidden] { display: none; }
  .veil button {
    padding: 0.85rem 1.6rem;
    border: 1px solid rgba(216, 184, 120, 0.55);
    border-radius: 2px;
    background: rgba(10, 15, 20, 0.72);
    color: #f6eeda;
    font: inherit;
    font-size: 0.72rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    cursor: pointer;
    backdrop-filter: blur(6px);
  }
  .veil button:hover { background: rgba(216, 184, 120, 0.2); }
  .veil p {
    margin: 0.9rem 0 0;
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(233, 229, 218, 0.5);
    text-align: center;
  }
  .bar {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    justify-content: center;
    padding: 0.85rem 1rem;
    font-size: 0.64rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(233, 229, 218, 0.45);
  }
  .bar a { color: rgba(216, 184, 120, 0.85); text-decoration: none; }
  .bar a:hover { color: #f6eeda; }
  .bar span { opacity: 0.7; }
</style>
</head>
<body>
  <div class="stage">
    <video id="v" src="/film.mp4" poster="/poster.jpg" playsinline controls autoplay muted preload="auto"></video>
    <div class="veil" id="veil">
      <div>
        <button id="sound" type="button">Play with sound</button>
        <p>The Rise of Excellence · 12s · 4K UHD</p>
      </div>
    </div>
  </div>
  <div class="bar">
    <a href="/film-1080.mp4">1080p cut</a>
    <span>·</span>
    <a href="/film.mp4" download>Download 4K master</a>
    <span>·</span>
    <a href="/reveal">Live canvas player</a>
  </div>
  <script>
    const v = document.getElementById('v');
    const veil = document.getElementById('veil');
    const sound = document.getElementById('sound');
    v.addEventListener('ended', () => { veil.hidden = false; sound.textContent = 'Play again'; });
    function start() {
      v.currentTime = 0;
      v.muted = false;
      v.volume = 1;
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      veil.hidden = true;
    }
    sound.addEventListener('click', start);
    veil.addEventListener('click', start);
    v.addEventListener('playing', () => { veil.hidden = true; });
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];

  if (url === "/" || url === "/index.html") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(PAGE);
    return;
  }

  const entry = FILES[url];
  if (!entry) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
    return;
  }

  const [name, type] = entry;
  const file = path.join(ROOT, name);
  if (!fs.existsSync(file)) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
    return;
  }

  const { size } = fs.statSync(file);
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? Number(m[1]) : 0;
    const end = m && m[2] ? Number(m[2]) : size - 1;
    if (start >= size || end >= size || start > end) {
      res.writeHead(416, { "content-range": `bytes */${size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      "content-type": type,
      "content-length": end - start + 1,
      "content-range": `bytes ${start}-${end}/${size}`,
      "accept-ranges": "bytes",
      "cache-control": "public, max-age=3600",
    });
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "content-type": type,
    "content-length": size,
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=3600",
  });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`film playing at http://0.0.0.0:${PORT}`);
});
