"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A two-part cursor: a crimson dot that tracks the pointer almost exactly and a
 * ring that trails behind and swells over anything carrying a `data-cursor`
 * label — "explore", "view", "discover". Touch devices never mount it.
 */
export function AcademyCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const render = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      mx = event.clientX;
      my = event.clientY;
      if (!visible) setVisible(true);

      const target = (event.target as HTMLElement | null)?.closest?.("[data-cursor]");
      const next = target?.getAttribute("data-cursor");
      setLabel((current) => (current === next ? current : next ?? null));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
    // `visible` is intentionally read once; the cursor stays mounted afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div
        ref={dot}
        className="ac-cursor"
        aria-hidden="true"
        data-visible={visible}
      />
      <div
        ref={ring}
        className="ac-cursor__ring"
        aria-hidden="true"
        data-mode={label ? "hover" : "idle"}
        data-visible={visible}
      >
        <span className="ac-cursor__label">{label ?? ""}</span>
      </div>
    </>
  );
}
