"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { processStages } from "@/lib/content/site";

export function Process() {
  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const train = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!outer.current || !stage.current || !track.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const trackEl = track.current!;
      const railWidth = () => window.innerWidth * 0.72;
      const distance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(trackEl, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: outer.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: stage.current,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (train.current) {
              train.current.style.transform = `translateX(${self.progress * railWidth()}px)`;
            }
            const index = Math.min(
              processStages.length - 1,
              Math.floor(self.progress * processStages.length * 0.999),
            );
            setActive((current) => (current === index ? current : index));
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={outer}
      id="process"
      className="exp-pin-section relative border-b border-edge bg-carbon"
    >
      <div
        ref={stage}
        className="exp-pin-stage exp-process-stage relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-20 lg:h-[100svh] lg:py-0"
      >
        <div className="pointer-events-none absolute inset-0 exp-grid-lines opacity-25" aria-hidden />
        <div className="exp-edge relative flex flex-wrap items-end justify-between gap-6 border-b border-edge pb-4 pt-[72px] lg:pt-[92px]">
          <div>
            <p className="exp-kicker mb-4">05 / Process</p>
            <h2 className="exp-display text-[clamp(2rem,4.6vw,3.9rem)] leading-[0.9]">
              Survey to <span className="exp-serif text-glow">handover.</span>
            </h2>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <p className="max-w-[22rem] text-[12.5px] leading-[1.6] text-fog">
                Six stages, one chain of custody. Every stage leaves a document behind — survey,
                BOQ, test record, as-built.
              </p>
              <p className="mt-3 font-plex text-[9px] uppercase tracking-[0.14em] text-glow lg:hidden">
                Swipe the programme →
              </p>
            </div>
            <p className="hidden font-plex text-[11px] tracking-[0.14em] text-bone/60 md:block">
              <span className="text-glow">{String(active + 1).padStart(2, "0")}</span>
              <span className="mx-1 text-dim">/</span>06
            </p>
          </div>
        </div>

        <div className="exp-h-scroll relative flex flex-1 items-center py-8 lg:py-0">
          <div
            ref={track}
            className="exp-process-track flex w-max gap-4 px-[var(--exp-gutter)] will-change-transform lg:gap-6"
          >
            {processStages.map((step, i) => (
              <article
                key={step.step}
                className={[
                  "group relative flex w-[78vw] max-w-[360px] shrink-0 flex-col justify-between border bg-panel p-5 transition-colors duration-500 sm:w-[52vw] sm:max-w-[400px] sm:p-6 lg:min-h-[400px] lg:w-[26vw] lg:min-w-[330px] lg:max-w-[400px]",
                  i === active ? "border-glow/40" : "border-edge",
                ].join(" ")}
                data-cursor="Stage"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  style={{ background: "radial-gradient(80% 60% at 50% 0%, rgba(124,255,178,0.06), transparent 70%)" }}
                />
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="exp-label" style={{ color: i === active ? "var(--glow)" : undefined }}>
                      {step.step} / {step.kicker}
                    </p>
                    <span className="exp-label text-dim">SIG-TEL</span>
                  </div>

                  <h3 className="mt-5 text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.1] tracking-[-0.025em] text-bone">
                    {step.title}
                  </h3>
                  <p className="mt-4 text-[12.5px] leading-[1.65] text-bone/55">{step.body}</p>
                </div>

                <div className="mt-8 border-t border-edge-soft pt-3">
                  <p className="exp-label mb-1.5">Output</p>
                  <p className="font-plex text-[9.5px] uppercase leading-[1.7] tracking-[0.08em] text-fog">
                    {step.output}
                  </p>
                </div>

                <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 bg-glow/70 transition-[width] duration-700 group-hover:w-full" />
              </article>
            ))}

            <div className="exp-process-cta flex w-[78vw] max-w-[360px] shrink-0 flex-col justify-center border border-dashed border-edge px-6 py-10 sm:w-[52vw] lg:w-[20vw]">
              <p className="exp-label text-glow">End of sequence</p>
              <p className="mt-4 text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.02em]">
                Then we stay.
              </p>
              <p className="mt-3 text-[12.5px] leading-[1.65] text-fog">
                AMC and CAMC with fault response and card-level repair, long after commissioning.
              </p>
            </div>
          </div>
        </div>

        <div className="exp-edge relative hidden pb-6 lg:block">
          <div className="flex items-center gap-4">
            <p className="exp-label shrink-0">01</p>
            <div className="relative h-8 flex-1">
              <div className="absolute left-0 right-0 top-1/2 h-px bg-edge" />
              <div className="absolute left-0 top-1/2 flex w-full -translate-y-1/2 justify-between">
                {processStages.map((step, i) => (
                  <span
                    key={step.step}
                    className="h-[5px] w-[5px] rounded-full transition-colors duration-300"
                    style={{ background: i <= active ? "#7cffb2" : "rgba(237,233,224,0.2)" }}
                  />
                ))}
              </div>
              <span
                ref={train}
                className="exp-train absolute top-1/2 flex h-4 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] border border-glow/60 bg-carbon"
              >
                <span className="h-[3px] w-[3px] rounded-full bg-glow shadow-[0_0_8px_#7cffb2]" />
              </span>
            </div>
            <p className="exp-label shrink-0">06</p>
          </div>
          <div className="mt-3 flex justify-between">
            <p className="exp-label">Scroll to move through the programme</p>
            <p className="exp-label">One crew · One record</p>
          </div>
        </div>
      </div>
    </section>
  );
}
