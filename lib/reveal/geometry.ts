/**
 * Small, dependency-free geometry helpers for the Victory Always reveal film.
 * Everything here is deterministic so the browser player and the offline 4K
 * renderer produce identical frames.
 */

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) =>
  a === b ? (v >= b ? 1 : 0) : clamp((v - a) / (b - a));
export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t), 5);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeOutBack = (t: number, s = 1.5) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Pt = { x: number; y: number };

/** A smoothed, closed, sampleable contour. */
export type Contour = {
  points: Pt[];
  /** Total length of the sampled outline, in art units. */
  length: number;
  /** Point a fraction `s` (0..1) along the outline. */
  at: (s: number) => Pt & { angle: number };
  /** Append the same outline to a Path2D / canvas path. */
  trace: (ctx: CanvasRenderingContext2D) => void;
  /** Closed Path2D for clipping. */
  path: () => Path2D;
};

export function buildContour(raw: number[][]): Contour {
  const pts: Pt[] = raw.map(([x, y]) => ({ x, y }));
  const n = pts.length;

  // Quadratic smoothing through segment midpoints: elegant, wobble free.
  const mids: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    mids.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  }

  const trace = (ctx: CanvasRenderingContext2D) => {
    ctx.moveTo(mids[0].x, mids[0].y);
    for (let i = 0; i < n; i++) {
      const ctrl = pts[(i + 1) % n];
      const end = mids[(i + 1) % n];
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
    }
    ctx.closePath();
  };

  // Sample the quadratic segments for arc length + point lookup.
  const SEG = 8;
  const samples: (Pt & { d: number })[] = [];
  let dist = 0;
  let prev = mids[0];
  samples.push({ ...prev, d: 0 });
  for (let i = 0; i < n; i++) {
    const p0 = mids[i];
    const ctrl = pts[(i + 1) % n];
    const p1 = mids[(i + 1) % n];
    for (let k = 1; k <= SEG; k++) {
      const t = k / SEG;
      const mt = 1 - t;
      const x = mt * mt * p0.x + 2 * mt * t * ctrl.x + t * t * p1.x;
      const y = mt * mt * p0.y + 2 * mt * t * ctrl.y + t * t * p1.y;
      dist += Math.hypot(x - prev.x, y - prev.y);
      prev = { x, y };
      samples.push({ x, y, d: dist });
    }
  }
  const total = dist;

  const at = (s: number) => {
    const target = clamp(s) * total;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].d < target) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const span = b.d - a.d || 1;
    const f = (target - a.d) / span;
    return {
      x: lerp(a.x, b.x, f),
      y: lerp(a.y, b.y, f),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  };

  return {
    points: pts,
    length: total,
    at,
    trace,
    path: () => {
      const p = new Path2D();
      p.moveTo(mids[0].x, mids[0].y);
      for (let i = 0; i < n; i++) {
        const ctrl = pts[(i + 1) % n];
        const end = mids[(i + 1) % n];
        p.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
      }
      p.closePath();
      return p;
    },
  };
}
