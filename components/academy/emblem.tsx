"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const EmblemScene = dynamic(() => import("./emblem-scene"), { ssr: false });

/**
 * Mounts the WebGL crest only where it earns its cost: a fine pointer, a screen
 * wide enough to hold it, no reduced-motion preference and working WebGL.
 * Everyone else gets the flat mark, which is the same artwork.
 */
export function Emblem() {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.innerWidth < 760) return;

    let webgl = false;
    try {
      const canvas = document.createElement("canvas");
      webgl = Boolean(
        canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
      );
    } catch {
      webgl = false;
    }
    if (!webgl) return;

    const id = window.setTimeout(() => setEnabled(true), 320);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "20% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} style={{ position: "absolute", inset: 0 }}>
      {enabled ? (
        <EmblemScene active={active} />
      ) : (
        <div className="ac-hero__emblem-fallback" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/victory-always-mark.png" alt="" />
        </div>
      )}
    </div>
  );
}
