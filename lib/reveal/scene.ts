/**
 * "The Rise of Excellence" — the Victory Always Academy reveal.
 *
 * One deterministic timeline, drawn with Canvas 2D. The browser player runs it
 * live at device resolution; the offline renderer in scripts/render-film.mjs
 * runs the exact same code at 3840 × 2160 to produce the master film. Nothing
 * here touches the DOM, so both see identical pixels.
 *
 * The crest itself is the authority: the film assembles the supplied artwork
 * from its own parts (rim, laurel leaves, monogram, every letter, both stars)
 * and settles on the untouched mark.
 */
import {
  buildContour,
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  invLerp,
  lerp,
  rng,
  smoothstep,
} from "./geometry";

export const REVEAL_DURATION = 12;

export type RevealPiece = {
  id: string;
  kind: string;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  x: number;
  y: number;
  w: number;
  h: number;
  order: number;
  cx: number;
  cy: number;
};

export type RevealManifest = {
  art: { w: number; h: number };
  atlas: { src: string; width: number; height: number };
  mark: { src: string; width: number; height: number };
  contour: number[][];
  borderThickness: number;
  palette: Record<string, string>;
  pieces: RevealPiece[];
};

export type RevealAssets = {
  atlas: CanvasImageSource;
  rim: CanvasImageSource;
  mark: CanvasImageSource;
};

export type SceneFactory = {
  makeCanvas: (w: number, h: number) => HTMLCanvasElement;
};

export type DrawOptions = {
  /** 0..1 — lets the host fade the whole film (used by the page chrome). */
  intensity?: number;
};

const T = {
  atmosphere: 0.15,
  glowIn: 0.5,
  streakStart: 2.0,
  streakEnd: 2.42,
  traceStart: 2.32,
  traceEnd: 3.95,
  fillStart: 3.3,
  fillEnd: 4.5,
  rimStart: 3.7,
  rimEnd: 4.45,
  monogramStart: 4.3,
  monogramEnd: 5.45,
  leavesStart: 4.65,
  starCrest: 6.25,
  victoryStart: 6.85,
  victoryStagger: 0.075,
  academyStart: 7.5,
  academyStagger: 0.065,
  sweepStart: 8.45,
  sweepEnd: 9.25,
  settle: 9.0,
  holdFrom: 10,
  end: 12,
};

type Dust = {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  speed: number;
  alpha: number;
  warm: number;
};

type Spark = {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  hot: boolean;
};

type LeafAnim = {
  piece: RevealPiece;
  start: number;
  pivot: { x: number; y: number };
  spin: number;
  from: number;
};

export function createRevealScene(
  manifest: RevealManifest,
  assets: RevealAssets,
  factory: SceneFactory,
) {
  const W = manifest.art.w;
  const H = manifest.art.h;
  const contour = buildContour(manifest.contour);
  /** Clips the context to the crest silhouette (portable, no Path2D needed). */
  const clipCrest = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    contour.trace(ctx);
    ctx.clip();
  };
  const borderW = manifest.borderThickness * 2;

  const pal = manifest.palette;
  const gold = pal.gold ?? "#c9a35f";
  const goldLight = pal.goldLight ?? "#f6e3b0";
  const goldDeep = pal.goldDeep ?? "#8a6a2c";
  const cream = pal.cream ?? "#f6f3ea";

  /* ------------------------------------------------------------ precompute */

  const rand = rng(0x5eed2010);

  const dust: Dust[] = Array.from({ length: 130 }, (_, i) => {
    const depth = rand();
    return {
      x: rand(),
      y: rand(),
      r: lerp(0.5, 2.6, depth * depth) * (W / 956),
      vy: -lerp(4, 26, rand()) * (W / 956),
      drift: lerp(-0.14, 0.14, rand()),
      phase: rand() * Math.PI * 2,
      speed: lerp(0.35, 1.5, rand()),
      alpha: lerp(0.12, 0.85, depth),
      warm: rand(),
    };
  });

  const sparks: Spark[] = [];
  {
    const n = 150;
    for (let i = 0; i < n; i++) {
      const u = clamp(i / (n - 1) + (rand() - 0.5) * 0.01);
      const t = lerp(T.traceStart, T.traceEnd, u);
      const pos = contour.at(easeInOutCubic(u));
      const outward = rand() > 0.45 ? 1 : -1;
      const speed = lerp(90, 380, rand()) * (W / 956);
      const ang = pos.angle + (rand() - 0.5) * 1.9 + (outward > 0 ? -Math.PI / 2 : Math.PI / 2);
      sparks.push({
        t,
        x: pos.x + (rand() - 0.5) * 6,
        y: pos.y + (rand() - 0.5) * 6,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 40,
        life: lerp(0.45, 1.5, rand()),
        size: lerp(0.8, 2.6, rand()) * (W / 956),
        hot: rand() > 0.55,
      });
    }
  }

  const burstSparks: Spark[] = [];
  {
    const star = manifest.pieces.find((p) => p.kind === "star-crest");
    const centre = star
      ? { x: star.cx, y: star.cy }
      : { x: W * 0.62, y: H * 0.22 };
    for (let i = 0; i < 54; i++) {
      const ang = rand() * Math.PI * 2;
      const speed = lerp(180, 760, rand()) * (W / 956);
      const seedR = lerp(6, 26, rand()) * (W / 956);
      burstSparks.push({
        t: T.starCrest,
        x: centre.x + Math.cos(ang) * seedR,
        y: centre.y + Math.sin(ang) * seedR,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        life: lerp(0.4, 1.2, rand()),
        size: lerp(0.7, 2.2, rand()) * (W / 956),
        hot: rand() > 0.4,
      });
    }
  }

  const leaves: LeafAnim[] = manifest.pieces
    .filter((p) => p.kind.startsWith("laurel"))
    .sort((a, b) => b.cy - a.cy)
    .map((piece, i) => {
      const left = piece.cx < W / 2;
      return {
        piece,
        start: T.leavesStart + i * 0.078,
        pivot: {
          x: piece.cx + (left ? piece.w * 0.3 : -piece.w * 0.3),
          y: piece.cy + piece.h * 0.24,
        },
        spin: (left ? -1 : 1) * lerp(6, 16, rand()) * (Math.PI / 180),
        from: lerp(0.35, 0.6, rand()),
      };
    });

  const monogram = manifest.pieces.find((p) => p.kind === "monogram");
  const starCrest = manifest.pieces.find((p) => p.kind === "star-crest");
  const starFoot = manifest.pieces.find((p) => p.kind === "star-foot");
  const victory = manifest.pieces
    .filter((p) => p.kind === "word-victory")
    .sort((a, b) => a.x - b.x);
  const academy = manifest.pieces
    .filter((p) => p.kind === "word-academy")
    .sort((a, b) => a.x - b.x);

  const wordTop = Math.min(...victory.map((p) => p.y), H);
  const wordBottom = Math.max(...academy.map((p) => p.y + p.h), 0);

  /* --------------------------------------------------------------- buffers */

  const noise = factory.makeCanvas(180, 180);
  {
    const nctx = noise.getContext("2d")!;
    const img = nctx.createImageData(180, 180);
    const r = rng(99);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 150;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 22;
    }
    nctx.putImageData(img, 0, 0);
  }

  const bloom = factory.makeCanvas(2, 2);
  const bloomCtx = bloom.getContext("2d")!;
  const monoBuf = factory.makeCanvas(2, 2);

  let grainPattern: CanvasPattern | null = null;

  /* ----------------------------------------------------------------- draw */

  function dustLayer(
    ctx: CanvasRenderingContext2D,
    t: number,
    fw: number,
    fh: number,
    near: boolean,
  ) {
    const riseIn = smoothstep(invLerp(0.4, 2.6, t));
    const finale = smoothstep(invLerp(9.0, 10.4, t));
    for (const d of dust) {
      if ((d.r > 1.9) !== near) continue;
      const par = 0.55 + d.r * 0.5;
      // y is stored as a fraction of the frame; rising particles wrap at the top
      const xFrac = clamp(
        d.x + Math.sin(t * 0.22 * d.speed + d.phase) * 0.02 * d.drift * 40,
      );
      const yFrac = (((d.y - (t * d.vy) / fh) % 1) + 1) % 1;
      const x = xFrac * fw;
      const y = yFrac * fh;
      const twinkle = 0.55 + 0.45 * Math.sin(t * d.speed * 2.4 + d.phase);
      const a =
        d.alpha *
        riseIn *
        (0.35 + 0.65 * twinkle) *
        (0.5 + 0.5 * par) *
        (0.55 + 0.7 * finale) *
        0.55;
      if (a <= 0.004) continue;
      const r = d.r * (fw / 1920) * (near ? 1.25 : 1);
      const hue = d.warm > 0.28 ? "238,205,142" : "212,204,184";
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      g.addColorStop(0, `rgba(${hue},${clamp(a)})`);
      g.addColorStop(0.3, `rgba(${hue},${clamp(a * 0.3)})`);
      g.addColorStop(1, `rgba(${hue},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function background(ctx: CanvasRenderingContext2D, t: number, fw: number, fh: number) {
    ctx.fillStyle = "#04070a";
    ctx.fillRect(0, 0, fw, fh);

    const reveal = smoothstep(invLerp(T.atmosphere, 2.4, t));
    const breathe = 0.86 + 0.14 * Math.sin(t * 0.55);

    // deep navy atmosphere
    const g1 = ctx.createRadialGradient(
      fw * 0.5,
      fh * 0.44,
      0,
      fw * 0.5,
      fh * 0.44,
      Math.max(fw, fh) * 0.78,
    );
    g1.addColorStop(0, `rgba(21,38,53,${0.95 * reveal * breathe})`);
    g1.addColorStop(0.42, `rgba(13,24,34,${0.85 * reveal})`);
    g1.addColorStop(1, "rgba(3,6,9,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, fw, fh);

    // drifting cool and warm fields — very slow, gives the dark room depth
    const gx = 0.5 + 0.14 * Math.sin(t * 0.17);
    const gy = 0.5 + 0.1 * Math.cos(t * 0.13);
    const g2 = ctx.createRadialGradient(
      fw * (0.22 + 0.06 * Math.sin(t * 0.11)),
      fh * (0.72 + 0.05 * Math.cos(t * 0.09)),
      0,
      fw * gx,
      fh * gy,
      Math.max(fw, fh) * 0.6,
    );
    g2.addColorStop(0, `rgba(30,58,78,${0.22 * reveal})`);
    g2.addColorStop(1, "rgba(6,12,18,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, fw, fh);

    const g3 = ctx.createRadialGradient(
      fw * (0.78 + 0.05 * Math.cos(t * 0.15)),
      fh * 0.24,
      0,
      fw * 0.78,
      fh * 0.24,
      Math.max(fw, fh) * 0.42,
    );
    g3.addColorStop(0, `rgba(72,58,32,${0.16 * reveal})`);
    g3.addColorStop(1, "rgba(10,10,8,0)");
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, fw, fh);
  }

  function aura(
    ctx: CanvasRenderingContext2D,
    t: number,
    fw: number,
    fh: number,
    cx: number,
    cy: number,
    logoH: number,
  ) {
    // the mysterious gold light from the centre (scene 1)
    const rise = smoothstep(invLerp(T.glowIn, 3.2, t));
    const formed = smoothstep(invLerp(4.4, 6.2, t));
    const finale = smoothstep(invLerp(T.settle, 10.2, t));
    const breath = 0.92 + 0.08 * Math.sin(t * 1.15);
    const strength = (0.34 + 0.28 * formed + 0.34 * finale) * rise * breath;

    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(fw, fh) * 0.62);
    g.addColorStop(0, `rgba(247,224,176,${0.24 * strength})`);
    g.addColorStop(0.22, `rgba(214,176,110,${0.2 * strength})`);
    g.addColorStop(0.55, `rgba(120,96,55,${0.1 * strength})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, fw, fh);

    // a tight core of light that the crest eventually occupies
    const core = smoothstep(invLerp(1.1, 2.8, t)) * (0.55 + 0.45 * finale);
    const g2 = ctx.createRadialGradient(
      cx,
      cy - logoH * 0.06,
      0,
      cx,
      cy - logoH * 0.06,
      logoH * 0.62,
    );
    g2.addColorStop(0, `rgba(255,244,214,${0.2 * core})`);
    g2.addColorStop(0.3, `rgba(226,190,124,${0.1 * core})`);
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, fw, fh);
  }

  function halo(
    ctx: CanvasRenderingContext2D,
    t: number,
    cx: number,
    cy: number,
    logoH: number,
  ) {
    const k = smoothstep(invLerp(9.1, 10.8, t));
    if (k <= 0) return;
    const pulse = 0.86 + 0.14 * Math.sin((t - 9) * 1.9);

    // soft luminous disc behind the shield
    const g = ctx.createRadialGradient(cx, cy, logoH * 0.05, cx, cy, logoH * 1.15);
    g.addColorStop(0, `rgba(255,238,205,${0.16 * k * pulse})`);
    g.addColorStop(0.3, `rgba(226,190,130,${0.1 * k * pulse})`);
    g.addColorStop(0.55, `rgba(170,138,84,${0.05 * k * pulse})`);
    g.addColorStop(0.78, `rgba(90,74,44,${0.018 * k})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, logoH * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // thin radiating spokes, barely there
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.035);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const len = logoH * (0.62 + 0.16 * Math.sin(i * 2.7 + t * 0.6));
      const grad = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      grad.addColorStop(0, `rgba(238,206,148,${0.032 * k})`);
      grad.addColorStop(1, "rgba(238,206,148,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = logoH * 0.006;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * logoH * 0.18, Math.sin(a) * logoH * 0.18);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function shockwave(
    ctx: CanvasRenderingContext2D,
    t: number,
    cx: number,
    cy: number,
    radius: number,
    t0: number,
    strength: number,
  ) {
    const p = invLerp(t0, t0 + 1.5, t);
    if (p <= 0 || p >= 1) return;
    const e = easeOutQuint(p);
    const r = radius * (0.1 + 1.25 * e);
    const a = (1 - p) * (1 - p) * strength;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, r * 0.86, cx, cy, r);
    g.addColorStop(0, "rgba(255,238,203,0)");
    g.addColorStop(0.8, `rgba(255,226,170,${0.1 * a})`);
    g.addColorStop(0.94, `rgba(255,242,212,${0.34 * a})`);
    g.addColorStop(1, "rgba(255,246,222,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Strokes the part of the outline between two arc-length fractions. */
  function strokeRun(
    ctx: CanvasRenderingContext2D,
    s0: number,
    s1: number,
    style: string | CanvasGradient,
    width: number,
  ) {
    const a = Math.min(s0, s1);
    const b = Math.max(s0, s1);
    if (b - a <= 0.0002) return;
    const steps = Math.max(2, Math.ceil((b - a) * 240));
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const pt = contour.at(lerp(a, b, i / steps));
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawSparks(
    ctx: CanvasRenderingContext2D,
    t: number,
    list: Spark[],
    scale: number,
    ox: number,
    oy: number,
  ) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const s of list) {
      const age = t - s.t;
      if (age < 0 || age > s.life) continue;
      const k = 1 - age / s.life;
      const x = ox + (s.x + s.vx * age) * scale;
      const y = oy + (s.y + s.vy * age + 260 * age * age) * scale;
      const r = s.size * scale * (0.5 + k);
      const col = s.hot ? "255,240,205" : "236,192,118";
      const a = k * k * 0.95;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4.2);
      g.addColorStop(0, `rgba(${col},${a})`);
      g.addColorStop(0.3, `rgba(${col},${a * 0.4})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Scene 2's opening gesture: a single thread of molten gold sweeps in from
   * the dark and lands on the crest's apex, where the trace takes over.
   */
  function moltenStreak(
    ctx: CanvasRenderingContext2D,
    t: number,
    fw: number,
    fh: number,
    cx: number,
    cy: number,
    logoH: number,
    push: number,
    shakeX: number,
    shakeY: number,
  ) {
    const p = invLerp(T.streakStart, T.streakEnd, t);
    if (p <= 0 || p >= 1) return;
    const s = logoH / H;
    const apex = {
      x: cx + shakeX + push * s * 0,
      y: cy + shakeY + push * s * (-H / 2),
    };
    const start = { x: -0.22 * fw, y: 1.18 * fh };
    const ctrl = { x: 0.68 * fw, y: 0.2 * fh };
    const bez = (u: number) => ({
      x: (1 - u) ** 2 * start.x + 2 * (1 - u) * u * ctrl.x + u * u * apex.x,
      y: (1 - u) ** 2 * start.y + 2 * (1 - u) * u * ctrl.y + u * u * apex.y,
    });

    const e = easeInOutCubic(p);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const N = 46;
    for (let i = N; i >= 0; i--) {
      const u = clamp(e - i * 0.0075);
      if (u <= 0.02) continue;
      const pt = bez(u);
      const k = 1 - i / N;
      const r = (fw / 1920) * (2.2 + 13 * k * k);
      const a = 0.5 * k * k * Math.min(1, e * 6);
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 2.4);
      g.addColorStop(0, `rgba(255,249,232,${a})`);
      g.addColorStop(0.3, `rgba(255,226,170,${a * 0.55})`);
      g.addColorStop(1, "rgba(255,204,132,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // the head, white hot
    const head = bez(e);
    const hr = fw * 0.008 * (1 + 0.4 * Math.sin(t * 30));
    const hg = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, hr * 3);
    hg.addColorStop(0, "rgba(255,255,250,0.95)");
    hg.addColorStop(0.22, "rgba(255,236,196,0.7)");
    hg.addColorStop(1, "rgba(255,208,140,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(head.x, head.y, hr * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function piece(
    ctx: CanvasRenderingContext2D,
    p: RevealPiece,
    opts: {
      alpha?: number;
      scale?: number;
      dx?: number;
      dy?: number;
      rot?: number;
      pivot?: { x: number; y: number };
      glow?: number;
      blurHint?: number;
    } = {},
  ) {
    const a = opts.alpha ?? 1;
    if (a <= 0.002) return;
    const s = opts.scale ?? 1;
    const piv = opts.pivot ?? { x: p.cx, y: p.cy };
    ctx.save();
    ctx.globalAlpha = clamp(a);
    if (opts.dx || opts.dy || s !== 1 || opts.rot) {
      ctx.translate(piv.x + (opts.dx ?? 0), piv.y + (opts.dy ?? 0));
      if (opts.rot) ctx.rotate(opts.rot);
      ctx.scale(s, s);
      ctx.translate(-piv.x, -piv.y);
    }
    if (opts.glow) {
      ctx.shadowColor = `rgba(255,214,150,${clamp(opts.glow)})`;
      ctx.shadowBlur = 34 * (W / 956) * (1 + clamp(opts.glow));
    }
    ctx.drawImage(assets.atlas, p.sx, p.sy, p.sw, p.sh, p.x, p.y, p.w, p.h);
    ctx.restore();
  }

  /** Draws the crest in its own art space (0..W, 0..H). */
  function logo(ctx: CanvasRenderingContext2D, t: number, intensity: number) {
    // settle after the reveal impact
    const settle =
      1 + 0.014 * (1 - easeOutCubic(invLerp(T.settle, T.settle + 0.6, t)));

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(settle, settle);
    ctx.translate(-W / 2, -H / 2);

    /* ---- interior fills from the bottom, like cooling metal --------------- */
    const fill = smoothstep(invLerp(T.fillStart, T.fillStart + 0.6, t));
    const fillRise = easeInOutCubic(invLerp(T.fillStart, T.fillEnd, t));
    if (fill > 0) {
      // vector navy field: sharper than any raster at 4K and free of ghosts
      ctx.save();
      clipCrest(ctx);
      ctx.globalAlpha = fill * intensity;
      const body = ctx.createLinearGradient(0, 0, 0, H);
      body.addColorStop(0, "#15232d");
      body.addColorStop(0.32, "#1a2b36");
      body.addColorStop(0.62, "#14222b");
      body.addColorStop(1, "#0a1319");
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, W, H);

      const lift = ctx.createRadialGradient(
        W * 0.5,
        H * 0.34,
        0,
        W * 0.5,
        H * 0.34,
        W * 0.52,
      );
      lift.addColorStop(0, "rgba(48,74,92,0.2)");
      lift.addColorStop(0.45, "rgba(30,52,66,0.11)");
      lift.addColorStop(1, "rgba(6,12,17,0)");
      ctx.fillStyle = lift;
      ctx.fillRect(0, 0, W, H);

      // inner shadow at the top, so the shield reads as a solid object
      const shade = ctx.createLinearGradient(0, 0, 0, H * 0.16);
      shade.addColorStop(0, "rgba(2,6,9,0.55)");
      shade.addColorStop(1, "rgba(2,6,9,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H * 0.16);
      ctx.restore();

      // molten flood edge
      const floodY = lerp(H * 1.06, H * 0.06, fillRise);
      const edge = 1 - smoothstep(invLerp(T.fillEnd - 0.45, T.fillEnd + 0.3, t));
      if (edge > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // a fine line of molten metal where the shield is still filling,
        // glowing both ways so it never reads as a hard waterline
        const glow = ctx.createLinearGradient(0, floodY - H * 0.16, 0, floodY + H * 0.1);
        glow.addColorStop(0, "rgba(255,226,172,0)");
        glow.addColorStop(0.55, `rgba(255,232,186,${0.07 * edge})`);
        glow.addColorStop(0.78, `rgba(255,242,208,${0.16 * edge})`);
        glow.addColorStop(1, "rgba(255,226,172,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, floodY - H * 0.16, W, H * 0.26);
        ctx.restore();
      }
    }

    /* ---- gold rim arrives with the trace -------------------------------- */
    const rim = smoothstep(invLerp(T.rimStart, T.rimEnd, t));
    if (rim > 0) {
      ctx.save();
      ctx.globalAlpha = rim * intensity;
      ctx.drawImage(assets.rim, 0, 0, W, H);
      ctx.restore();
    }

    // the outline closes: one bright pass of light around the finished rim
    const closeFlash = Math.sin(clamp(invLerp(T.traceEnd - 0.05, T.traceEnd + 0.55, t)) * Math.PI);
    if (closeFlash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.55 * closeFlash;
      ctx.drawImage(assets.rim, 0, 0, W, H);
      ctx.restore();
    }

    /* ---- laurel wreath, leaf by leaf ------------------------------------ */
    for (const leaf of leaves) {
      const p = invLerp(leaf.start, leaf.start + 0.78, t);
      if (p <= 0) continue;
      const grow = easeOutBack(p, 1.1);
      const alpha = smoothstep(invLerp(0, 0.34, p));
      const s = lerp(leaf.from, 1, grow);
      const dx = (leaf.pivot.x - leaf.piece.cx) * (1 - grow) * 0.75;
      const dy = (leaf.pivot.y - leaf.piece.cy) * (1 - grow) * 0.75;
      const glow = (1 - smoothstep(invLerp(0.25, 0.9, p))) * 1.1;
      piece(ctx, leaf.piece, {
        alpha: alpha * intensity,
        scale: s,
        dx,
        dy,
        rot: leaf.spin * (1 - grow),
        pivot: leaf.pivot,
        glow,
      });
      // a small comet of light where the leaf attaches
      if (p < 0.95) {
        const k = Math.sin(p * Math.PI);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const gx = leaf.pivot.x + dx * 0.4;
        const gy = leaf.pivot.y + dy * 0.4;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 22 * (W / 956));
        g.addColorStop(0, `rgba(255,232,182,${0.5 * k})`);
        g.addColorStop(1, "rgba(255,232,182,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, 22 * (W / 956), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* ---- the monogram --------------------------------------------------- */
    if (monogram) {
      const p = invLerp(T.monogramStart, T.monogramEnd, t);
      if (p > 0) {
        const e = easeOutCubic(p);
        const alpha = smoothstep(invLerp(0, 0.5, p));
        piece(ctx, monogram, {
          alpha: alpha * intensity,
          scale: lerp(1.09, 1, e),
          pivot: { x: monogram.cx, y: monogram.cy + monogram.h * 0.1 },
          glow: (1 - smoothstep(invLerp(0.4, 1, p))) * 0.9,
        });

        // liquid light passing over the silver letters — masked to the
        // artwork itself so no light ever spills onto the shield
        const sheen = invLerp(0.3, 1, p);
        if (sheen > 0 && sheen < 1) {
          const bw2 = monogram.w;
          const bh2 = monogram.h;
          if (monoBuf.width !== bw2 || monoBuf.height !== bh2) {
            monoBuf.width = bw2;
            monoBuf.height = bh2;
          }
          const mctx = monoBuf.getContext("2d")!;
          mctx.clearRect(0, 0, bw2, bh2);
          mctx.drawImage(
            assets.atlas,
            monogram.sx,
            monogram.sy,
            monogram.sw,
            monogram.sh,
            0,
            0,
            bw2,
            bh2,
          );
          mctx.globalCompositeOperation = "source-atop";
          const sx = lerp(-bw2 * 0.7, bw2 * 1.3, sheen);
          const g = mctx.createLinearGradient(sx - bw2 * 0.34, 0, sx + bw2 * 0.34, bh2);
          const k = Math.sin(clamp(sheen) * Math.PI);
          g.addColorStop(0, "rgba(255,246,224,0)");
          g.addColorStop(0.45, `rgba(255,250,236,${0.75 * k})`);
          g.addColorStop(1, "rgba(255,246,224,0)");
          mctx.fillStyle = g;
          mctx.fillRect(0, 0, bw2, bh2);
          mctx.globalCompositeOperation = "source-over";

          ctx.save();
          ctx.globalAlpha = intensity;
          ctx.drawImage(monoBuf, monogram.x, monogram.y);
          ctx.restore();
        }
      }
    }

    /* ---- the crest star ------------------------------------------------ */
    if (starCrest) {
      const p = invLerp(T.starCrest, T.starCrest + 0.7, t);
      if (p > 0) {
        const e = easeOutBack(p, 1.7);
        piece(ctx, starCrest, {
          alpha: smoothstep(invLerp(0, 0.25, p)) * intensity,
          scale: lerp(0.2, 1, e),
          pivot: { x: starCrest.cx, y: starCrest.cy },
          glow: (1 - smoothstep(invLerp(0.3, 1, p))) * 1.6,
        });
        // star flash + anamorphic flare
        const flash = Math.sin(clamp(p) * Math.PI) ** 2;
        if (flash > 0.01) {
          const sx = starCrest.cx;
          const sy = starCrest.cy;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * 0.16);
          g.addColorStop(0, `rgba(255,252,238,${0.85 * flash})`);
          g.addColorStop(0.25, `rgba(255,236,190,${0.32 * flash})`);
          g.addColorStop(1, "rgba(255,236,190,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, W * 0.16, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(1, 0.045);
          const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.34);
          flare.addColorStop(0, `rgba(255,250,236,${0.55 * flash})`);
          flare.addColorStop(0.4, `rgba(255,240,210,${0.22 * flash})`);
          flare.addColorStop(1, "rgba(255,240,206,0)");
          ctx.fillStyle = flare;
          ctx.beginPath();
          ctx.arc(0, 0, W * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.restore();
        }
      }
    }

    /* ---- wordmark ------------------------------------------------------ */
    const drawLine = (
      letters: RevealPiece[],
      start: number,
      stagger: number,
      rise: number,
    ) => {
      letters.forEach((p, i) => {
        const at = start + i * stagger;
        const k = invLerp(at, at + 0.6, t);
        if (k <= 0) return;
        const e = easeOutExpo(k);
        piece(ctx, p, {
          alpha: smoothstep(invLerp(0, 0.55, k)) * intensity,
          dy: (1 - e) * rise,
          scale: lerp(1.04, 1, easeOutCubic(k)),
          pivot: { x: p.cx, y: p.cy + p.h * 0.4 },
        });
      });
    };
    drawLine(victory, T.victoryStart, T.victoryStagger, 26 * (W / 956));
    drawLine(academy, T.academyStart, T.academyStagger, 20 * (W / 956));

    /* ---- gold sheen across the lettering ------------------------------- */
    const sweep = invLerp(T.sweepStart, T.sweepEnd, t);
    if (sweep > 0 && sweep < 1 && wordBottom > wordTop) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, wordTop - 18, W, wordBottom - wordTop + 36);
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      const x = lerp(-W * 0.2, W * 1.2, easeInOutCubic(sweep));
      const g = ctx.createLinearGradient(x - 120, wordTop, x + 120, wordBottom);
      const strength = Math.sin(clamp(sweep) * Math.PI);
      g.addColorStop(0, "rgba(255,240,208,0)");
      g.addColorStop(0.5, `rgba(255,240,208,${0.42 * strength})`);
      g.addColorStop(1, "rgba(255,240,208,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, wordTop - 18, W, wordBottom - wordTop + 36);
      ctx.restore();
    }

    /* ---- foot star ----------------------------------------------------- */
    if (starFoot) {
      const p = invLerp(T.sweepStart, T.sweepStart + 0.8, t);
      if (p > 0) {
        const e = easeOutBack(p, 1.4);
        const pulse = 0.5 + 0.5 * Math.sin((t - 9) * 2.2);
        piece(ctx, starFoot, {
          alpha: smoothstep(invLerp(0, 0.4, p)) * intensity,
          scale: lerp(0.4, 1, e),
          pivot: { x: starFoot.cx, y: starFoot.cy },
          glow: 0.35 + 0.45 * pulse,
        });
      }
    }

    /* ---- the untouched artwork takes over, invisibly ------------------- */
    const seal = smoothstep(invLerp(8.95, 9.7, t));
    if (seal > 0) {
      ctx.save();
      ctx.globalAlpha = seal * intensity;
      ctx.drawImage(assets.mark, 0, 0, W, H);
      ctx.restore();
    }

    ctx.restore();
  }

  function draw(
    ctx: CanvasRenderingContext2D,
    time: number,
    fw: number,
    fh: number,
    options: DrawOptions = {},
  ) {
    const t = clamp(time, 0, T.end);
    const intensity = options.intensity ?? 1;

    const logoH = fh * 0.775;
    const cx = fw / 2;
    const cy = fh * 0.492;

    // camera: a slow, continuous push-in that eases to a hold
    const push = 1 + 0.055 * easeOutCubic(clamp(t / 10.6));
    const shakeT = t - T.settle;
    const shake =
      shakeT > 0 && shakeT < 0.7 ? Math.exp(-shakeT * 7) * 1.6 : 0;
    const shakeX = Math.sin(shakeT * 43) * shake * (fw / 1920);
    const shakeY = Math.cos(shakeT * 37) * shake * (fw / 1920);

    /** Applies the camera, then maps the crest's art space onto the frame. */
    const enterCrest = (withSettle = false) => {
      ctx.translate(cx + shakeX, cy + shakeY);
      ctx.scale(push, push);
      ctx.translate(-cx, -cy);
      const s = (logoH / H) * (withSettle ? 1 : 1);
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.translate(-W / 2, -H / 2);
    };

    ctx.save();
    ctx.clearRect(0, 0, fw, fh);
    background(ctx, t, fw, fh);
    dustLayer(ctx, t, fw, fh, false);
    aura(ctx, t, fw, fh, cx, cy, logoH);
    halo(ctx, t, cx, cy, logoH);

    // the crest, with the camera move applied about the frame centre
    ctx.save();
    enterCrest();
    logo(ctx, t, intensity);
    ctx.restore();

    moltenStreak(ctx, t, fw, fh, cx, cy, logoH, push, shakeX, shakeY);

    /* gold trace: the shield drawn in molten metal ------------------------ */
    const trace = invLerp(T.traceStart, T.traceEnd, t);
    if (trace > 0) {
      ctx.save();
      enterCrest();
      clipCrest(ctx);
      ctx.beginPath();
      contour.trace(ctx);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const len = contour.length;
      const head = easeInOutCubic(trace);
      const vis = len * head;

      // outer bloom
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "rgba(255,224,164,0.95)");
      grad.addColorStop(0.5, "rgba(255,243,214,0.95)");
      grad.addColorStop(1, "rgba(255,214,150,0.95)");

      ctx.setLineDash([len, len]);
      ctx.lineDashOffset = len - vis;
      ctx.strokeStyle = "rgba(214,168,96,0.24)";
      ctx.lineWidth = borderW * 3.4;
      ctx.stroke();

      ctx.strokeStyle = grad;
      ctx.lineWidth = borderW * 1.02;
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,250,0.92)";
      ctx.lineWidth = borderW * 0.34;
      ctx.stroke();

      ctx.setLineDash([]);

      // the freshly laid metal glows hotter than the rest of the line
      if (head < 0.999) {
        ctx.save();
        ctx.shadowColor = "rgba(255,236,190,0.9)";
        ctx.shadowBlur = borderW * 3;
        strokeRun(
          ctx,
          Math.max(0, head - 0.05),
          head,
          "rgba(255,252,240,0.95)",
          borderW * 0.9,
        );
        ctx.restore();
      }

      // the writing head
      if (head < 0.999) {
        const tip = contour.at(head);
        const r = borderW * 2.6;
        const g = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, r);
        g.addColorStop(0, "rgba(255,255,246,0.95)");
        g.addColorStop(0.28, "rgba(255,224,164,0.6)");
        g.addColorStop(1, "rgba(255,200,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // light travelling around the finished rim
    const rimGlint = invLerp(4.0, 5.4, t);
    if (rimGlint > 0 && rimGlint < 1) {
      ctx.save();
      enterCrest();
      clipCrest(ctx);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const pos = easeInOutCubic(rimGlint);
      const width = 0.12;
      for (let i = 0; i < 4; i++) {
        const t0 = pos - width + (i * width) / 4;
        strokeRun(
          ctx,
          t0,
          t0 + width / 4,
          `rgba(255,248,226,${0.14 + i * 0.18})`,
          borderW * (2.4 - i * 0.35),
        );
      }
      ctx.restore();
    }

    ctx.save();
    enterCrest();
    drawSparks(ctx, t, sparks, 1, 0, 0);
    drawSparks(ctx, t, burstSparks, 1, 0, 0);
    ctx.restore();

    // impacts
    shockwave(ctx, t, cx, cy, fw * 0.5, T.settle, 0.55);

    dustLayer(ctx, t, fw, fh, true);

    // a single, very soft screen sweep for the finale
    const spot = invLerp(10.1, 11.4, t);
    if (spot > 0 && spot < 1) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const x = lerp(-fw * 0.2, fw * 1.2, easeInOutCubic(spot));
      const g = ctx.createLinearGradient(x - fw * 0.12, 0, x + fw * 0.12, fh);
      g.addColorStop(0, "rgba(226,196,140,0)");
      g.addColorStop(0.5, `rgba(226,196,140,${0.045 * Math.sin(spot * Math.PI)})`);
      g.addColorStop(1, "rgba(226,196,140,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, fw, fh);
      ctx.restore();
    }

    /* bloom ------------------------------------------------------------- */
    const bw = Math.max(2, Math.round(fw / 8));
    const bh = Math.max(2, Math.round(fh / 8));
    if (bloom.width !== bw || bloom.height !== bh) {
      bloom.width = bw;
      bloom.height = bh;
    }
    bloomCtx.clearRect(0, 0, bw, bh);
    bloomCtx.drawImage(ctx.canvas, 0, 0, bw, bh);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.2;
    ctx.drawImage(bloom, 0, 0, fw, fh);
    ctx.globalAlpha = 0.12;
    ctx.drawImage(bloom, 0, 0, fw, fh);
    ctx.restore();

    /* vignette ---------------------------------------------------------- */
    const vg = ctx.createRadialGradient(
      fw * 0.5,
      fh * 0.5,
      Math.min(fw, fh) * 0.28,
      fw * 0.5,
      fh * 0.5,
      Math.max(fw, fh) * 0.78,
    );
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(0.62, "rgba(0,0,0,0.32)");
    vg.addColorStop(1, "rgba(0,0,0,0.82)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, fw, fh);

    /* grain ------------------------------------------------------------- */
    if (!grainPattern) grainPattern = ctx.createPattern(noise, "repeat");
    if (grainPattern) {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = 0.12;
      const frame = Math.floor(t * 24);
      const jx = (frame * 37) % 180;
      const jy = (frame * 71) % 180;
      ctx.translate(-jx, -jy);
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, fw + 180, fh + 180);
      ctx.restore();
    }

    // fade in from black at the head of the film
    const headFade = smoothstep(invLerp(0, 0.5, t));
    if (headFade < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(1 - headFade) * 0.9})`;
      ctx.fillRect(0, 0, fw, fh);
    }

    ctx.restore();
  }

  return { draw, duration: REVEAL_DURATION };
}
