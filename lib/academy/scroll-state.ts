/**
 * A tiny shared channel between the scroll timeline and the WebGL scene.
 *
 * The 3D emblem is rendered inside its own React Three Fiber loop, which should
 * not re-render the page on every scroll frame. ScrollTrigger writes here; the
 * canvas reads here inside useFrame. Plain mutable numbers, no subscriptions.
 */
export const academyScroll = {
  /** 0 → 1 across the whole experience. */
  progress: 0,
  /** Signed, roughly -1 → 1, from the smoothed scroll velocity. */
  velocity: 0,
  /** Pointer, -1 → 1, already eased. */
  pointerX: 0,
  pointerY: 0,
  /** How visible the hero emblem should be, 0 → 1. */
  emblem: 1,
};

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
