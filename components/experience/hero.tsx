"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroCanvas } from "./hero-canvas";

const aspects = [
  { label: "Danger", code: "01", cls: "exp-led-red", note: "Stop" },
  { label: "Caution", code: "02", cls: "exp-led-amber", note: "Proceed prepared to stop" },
  { label: "Proceed", code: "03", cls: "exp-led-green", note: "Route proved" },
];

const capabilities = [
  "Electronic Interlocking",
  "Level-crossing gates",
  "Axle counters & BPAC",
  "Earthing & surge protection",
  "IP-MPLS",
  "SDH transmission",
  "OFC & HDPE duct",
  "IP CCTV",
  "EPABX & VHF radio",
  "NMS & CAMC",
];

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scope.current || !inner.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.to(inner.current, {
        yPercent: -9,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scope}
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden"
    >
      <div className="absolute inset-0">
        <HeroCanvas />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_45%,transparent_30%,rgba(6,8,10,0.55)_80%,#06080a_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-carbon/90 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-carbon via-carbon/60 to-transparent" />

      <div ref={inner} className="relative z-10 flex min-h-[100svh] flex-1 flex-col">
        <div className="exp-edge flex items-center justify-between gap-6 pt-[92px]">
          <p className="exp-label flex items-center gap-3">
            <span className="exp-signal-led exp-led-green" />
            System online
          </p>
          <p className="exp-label hidden text-right sm:block">
            Railway signalling · Telecom networks
            <br />
            Navi Mumbai · Est. 2010
          </p>
        </div>

        <div className="exp-edge flex flex-1 flex-col justify-center pb-4 pt-10 lg:pt-14">
          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
            <div>
              <p className="exp-kicker exp-hero-fade" style={{ animationDelay: "1.35s" }}>
                Signalling × telecommunications
              </p>

              <h1 className="exp-hero-title relative mt-6">
                <span className="exp-hero-line">
                  <span style={{ animationDelay: "1.38s" }}>The line</span>
                </span>
                <span className="exp-hero-line">
                  <span style={{ animationDelay: "1.5s" }}>
                    Never <em>sleeps.</em>
                  </span>
                </span>
              </h1>

              <p
                className="exp-hero-fade mt-7 max-w-[30rem] text-[0.95rem] leading-[1.65] text-bone/65 sm:text-base"
                style={{ animationDelay: "1.75s" }}
              >
                We design, install, test and maintain the systems that decide whether a train may
                move — and the networks that keep every voice, camera and command connected.
              </p>
            </div>

            <div className="hidden lg:block">
              <div className="border-t border-edge pt-4">
                <p className="exp-label mb-5">Signal aspects</p>
                <div className="space-y-4">
                  {aspects.map((aspect) => (
                    <div key={aspect.label} className="flex items-center gap-3">
                      <span className={`exp-signal-led ${aspect.cls}`} />
                      <span className="font-plex text-[11px] uppercase tracking-[0.14em] text-bone/85">
                        {aspect.label}
                      </span>
                      <span className="ml-auto font-plex text-[9px] uppercase tracking-[0.12em] text-fog">
                        {aspect.code}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-6 font-plex text-[9px] uppercase leading-[1.8] tracking-[0.14em] text-dim">
                  Condition sequence
                  <br />
                  Detection → route → signal
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-7 sm:mt-12">
            <div
              className="exp-hero-fade flex flex-wrap items-center gap-3"
              style={{ animationDelay: "1.85s" }}
            >
              <a href="#signal" className="exp-btn exp-btn--solid" data-cursor="Enter">
                Enter the system
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M1 11 11 1M4 1h7v7" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </a>
              <a href="#works" className="exp-btn" data-cursor="Register">
                Works register
              </a>
            </div>
          </div>
        </div>

        <div className="exp-edge">
          <div className="flex items-stretch justify-between gap-6 border-t border-edge py-4">
            <div className="flex min-w-0 items-center gap-4">
              <span className="exp-label hidden shrink-0 sm:block">Capability</span>
              <div className="relative flex-1 overflow-hidden pr-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
                <div className="exp-marquee exp-marquee--slow gap-8">
                  {[...capabilities, ...capabilities].map((item, index) => (
                    <span
                      key={`${item}-${index}`}
                      className="flex shrink-0 items-center gap-8 font-plex text-[10px] uppercase tracking-[0.14em] text-bone/45"
                    >
                      {item}
                      <span className="h-[3px] w-[3px] rounded-full bg-glow/60" />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <span className="exp-label hidden sm:block">Scroll</span>
              <div className="exp-scroll-cue" aria-hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
