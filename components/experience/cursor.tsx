"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reticle cursor for the experience. The dot tracks the pointer exactly, the
 * ring trails it, and any element carrying data-cursor="…" gets a label.
 */
export function ExpCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    setEnabled(true);
    document.body.classList.add("exp-cursor-on");

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { ...target };
    let frame = 0;

    const onMove = (event: MouseEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;

      const dot = dotRef.current;
      const labelEl = labelRef.current;
      if (dot) {
        dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }
      if (labelEl) {
        labelEl.style.transform = `translate3d(${target.x + 18}px, ${target.y + 20}px, 0)`;
      }

      const interactive = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select, [role='button']",
      );
      if (!interactive) {
        setLabel("");
        setHovering(false);
        return;
      }
      setHovering(true);
      setLabel(interactive.getAttribute("data-cursor") || "");
    };

    const render = () => {
      ring.x += (target.x - ring.x) * 0.16;
      ring.y += (target.y - ring.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      document.body.classList.remove("exp-cursor-on");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[160] hidden md:block">
      <div ref={dotRef} className="exp-cursor">
        <span
          className="block rounded-full bg-bone transition-all duration-300"
          style={{ width: hovering ? 5 : 4, height: hovering ? 5 : 4 }}
        />
      </div>
      <div
        ref={ringRef}
        className="exp-cursor__ring"
        style={{
          width: hovering ? 56 : 38,
          height: hovering ? 56 : 38,
          borderColor: hovering ? "rgba(124,255,178,0.85)" : "rgba(237,233,224,0.55)",
          backgroundColor: hovering ? "rgba(124,255,178,0.06)" : "transparent",
        }}
      />
      <div
        ref={labelRef}
        className="fixed left-0 top-0 rounded-sm bg-bone px-2 py-1 font-plex text-[9px] uppercase tracking-[0.16em] text-carbon transition-opacity duration-200"
        style={{ opacity: label ? 1 : 0 }}
      >
        {label}
      </div>
    </div>
  );
}
