"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ImageBand({
  src,
  alt,
  eyebrow,
  lines,
  note,
  priority = false,
}: {
  src: string;
  alt: string;
  eyebrow: string;
  lines: string[];
  note?: string;
  priority?: boolean;
}) {
  const scope = useRef<HTMLElement>(null);
  const imageWrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scope.current || !imageWrap.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageWrap.current,
        { yPercent: -7, scale: 1.08 },
        {
          yPercent: 7,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scope}
      className="relative h-[72svh] min-h-[420px] w-full overflow-hidden border-y border-edge"
    >
      <div ref={imageWrap} className="absolute inset-[-8%]">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="100vw"
          className="exp-photo object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/35 to-carbon/70" />
      <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_50%,transparent_25%,rgba(6,8,10,0.65)_100%)]" />

      <div className="exp-edge relative flex h-full flex-col justify-between py-7">
        <div className="flex items-start justify-between gap-4">
          <p className="exp-label">{eyebrow}</p>
          <p className="exp-label hidden sm:block">Illustrative imagery</p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="exp-display max-w-4xl text-[clamp(1.8rem,5.2vw,4.4rem)] leading-[0.9] text-bone">
            {lines.map((line, i) => (
              <span key={line} className="block">
                {i === lines.length - 1 ? <em className="exp-serif text-glow">{line}</em> : line}
              </span>
            ))}
          </h2>
          {note ? <p className="exp-label max-w-[16rem] leading-[1.8]">{note}</p> : null}
        </div>
      </div>
    </section>
  );
}
