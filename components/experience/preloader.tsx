"use client";

import { useEffect, useState } from "react";

/**
 * A short, skippable boot sequence for the immersive experience.
 * The overlay has a CSS failsafe so it can never trap a visitor who has
 * JavaScript disabled or blocked.
 */
export function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }

    let raf = 0;
    let timer = 0;
    const duration = 1350;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        timer = window.setTimeout(() => setDone(true), 260);
      }
    };

    raf = requestAnimationFrame(tick);

    const skip = () => setDone(true);
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  return (
    <div className="exp-preloader" data-preloader data-done={done} aria-hidden={done}>
      <div className="flex items-start justify-between gap-6">
        <p className="exp-label">SIG-TEL — Signal &amp; Telecommunication</p>
        <p className="exp-label hidden sm:block">Navi Mumbai · 19.02°N 73.03°E</p>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <div className="overflow-hidden">
          <p className="exp-display text-[clamp(3.2rem,10vw,9rem)] leading-[0.85]">
            SIG<span className="text-glow">—</span>TEL
          </p>
        </div>
        <p className="exp-label mt-4 sm:mt-6">Railway signalling &amp; telecommunications · est. 2010</p>
      </div>

      <div>
        <div className="exp-preloader__bar">
          <span style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <div className="mt-4 flex items-end justify-between">
          <p className="exp-label">Booting the line</p>
          <p className="font-plex text-[clamp(2.4rem,7vw,5.6rem)] leading-none tracking-[-0.04em] text-bone">
            {String(pct).padStart(3, "0")}
            <span className="ml-1 text-glow">%</span>
          </p>
        </div>
      </div>
    </div>
  );
}
