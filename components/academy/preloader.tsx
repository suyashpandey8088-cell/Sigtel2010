"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const ASSETS = [
  "/academy/library-hall.jpg",
  "/academy/graduates.jpg",
  "/academy/campus-arches.jpg",
  "/academy/ceremony-hall.jpg",
  "/academy/notes-detail.jpg",
  "/academy/portrait-student.jpg",
  "/academy/science-lab.jpg",
  "/academy/mentor-board.jpg",
];

/**
 * Waits for the photography, then lifts: the crest, a hairline of gold, and a
 * crimson panel that rises and hands the screen to the film.
 */
export function AcademyPreloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let loaded = 0;
    let cancelled = false;
    const started = performance.now();
    const total = ASSETS.length;

    const tick = () => {
      if (cancelled) return;
      const ratio = Math.min(1, loaded / total);
      // ease so the bar feels alive even with a warm cache
      setPct((value) => Math.max(value, Math.round(ratio * 100)));
    };

    const done = () => {
      loaded += 1;
      tick();
      if (loaded >= total) finish();
    };

    let finished = false;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      const elapsed = performance.now() - started;
      const wait = Math.max(0, 900 - elapsed);
      window.setTimeout(() => {
        if (cancelled) return;
        setPct(100);
        window.setTimeout(() => {
          if (cancelled) return;
          if (root.current) {
            const tl = gsap.timeline({
              onComplete: () => {
                setGone(true);
                onDone();
              },
            });
            tl.to(root.current.querySelector(".ac-preloader__inner"), {
              opacity: 0,
              y: -18,
              duration: 0.5,
              ease: "power2.inOut",
            })
              .to(
                root.current.querySelector(".ac-preloader__panel"),
                { y: 0, duration: 0.85, ease: "expo.inOut" },
                0.15,
              )
              .to(root.current, { opacity: 0, duration: 0.4, ease: "power1.out" }, 0.95)
              .set(root.current, { display: "none" });
          } else {
            setGone(true);
            onDone();
          }
        }, 260);
      }, wait);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPct(100);
      finish();
      return () => {
        cancelled = true;
      };
    }

    for (const src of ASSETS) {
      const img = new Image();
      img.onload = done;
      img.onerror = done;
      img.src = src;
    }

    // Never trap the visitor behind a slow image.
    const bail = window.setTimeout(finish, 6000);

    return () => {
      cancelled = true;
      window.clearTimeout(bail);
    };
  }, [onDone]);

  useEffect(() => {
    if (bar.current) bar.current.style.transform = `scaleX(${pct / 100})`;
  }, [pct]);

  if (gone) return null;

  return (
    <div className="ac-preloader" ref={root} aria-hidden="true">
      <div className="ac-preloader__inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/victory-always-mark.png" alt="" />
        <p className="ac-preloader__name">Victory Always Academy</p>
        <div className="ac-preloader__bar">
          <i ref={bar} />
        </div>
        <p className="ac-preloader__hint">{pct < 100 ? `Preparing ${pct}` : "Begin"}</p>
      </div>
      <div className="ac-preloader__panel" />
    </div>
  );
}
