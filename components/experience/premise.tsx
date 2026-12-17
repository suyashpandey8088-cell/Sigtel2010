"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { company } from "@/lib/content/site";

const statement =
  "Every train that moves has already been given permission — by a chain of signals, circuits, cables and networks. SIG-TEL designs, installs, tests and maintains both halves of that chain. Two disciplines. One accountable crew. Since 2010.";

const accentPhrases = new Set([
  "permission",
  "signals,",
  "circuits,",
  "cables",
  "networks.",
  "SIG-TEL",
  "Two",
  "disciplines.",
  "One",
  "accountable",
  "crew.",
]);

const stats = [
  { value: "2010", label: "Incorporated", note: "Navi Mumbai" },
  { value: "19", label: "Works in the register", note: "Executed & in progress" },
  { value: "05", label: "States covered", note: "MH · GA · KA · MP · UP" },
  { value: "11", label: "Clients & partners", note: "Railways, PSUs, industry" },
];

export function Premise() {
  const scope = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scope.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordsRef.current,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top 72%",
            end: "bottom 78%",
            scrub: 0.8,
          },
        },
      );

      if (statsRef.current) {
        const items = statsRef.current.querySelectorAll<HTMLElement>("[data-stat-line]");
        gsap.from(items, {
          yPercent: 105,
          duration: 1.1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: statsRef.current,
            start: "top 88%",
          },
        });
      }
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scope}
      id="premise"
      className="relative border-t border-edge bg-carbon py-[clamp(4.5rem,9vw,9rem)]"
    >
      <div className="exp-edge">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-4">
          <p className="exp-kicker">01 / The premise</p>
          <p className="exp-label">Read as you scroll</p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.6fr)] lg:gap-20">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <p className="exp-label mb-5">Positioning</p>
              <p className="max-w-[22rem] text-[14px] leading-[1.7] text-fog">
                A railway technology contractor working across two disciplines with equal depth:
                signalling for Indian Railways, private sidings and freight terminals; telecom
                networks for railways, pipelines and industry.
              </p>
            </div>

            <div className="hidden border-l border-edge pl-5 lg:block">
              <p className="exp-label mb-2 text-glow">Principle 01</p>
              <p className="text-[13px] leading-relaxed text-bone/70">
                Nothing clears on trust. Every signal we leave behind is proved by a circuit, a
                test and a record.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="h-11 w-11 rounded-full border border-edge p-2.5">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-full w-full">
                  <circle cx="12" cy="12" r="9" stroke="rgba(237,233,224,0.35)" strokeWidth="1" />
                  <path d="M12 3v18M3 12h18" stroke="rgba(124,255,178,0.7)" strokeWidth="1" />
                  <circle cx="12" cy="12" r="2.4" fill="#7CFFB2" />
                </svg>
              </span>
              <p className="font-plex text-[9px] uppercase leading-[1.8] tracking-[0.14em] text-dim">
                {company.address.city} · {company.address.state}
                <br />
                {company.hours}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[clamp(1.45rem,3.1vw,2.95rem)] font-normal leading-[1.22] tracking-[-0.025em]">
              {statement.split(" ").map((word, i) => {
                const accent = accentPhrases.has(word);
                const node = (
                  <span
                    key={`${word}-${i}`}
                    ref={(el) => {
                      if (el) wordsRef.current[i] = el;
                    }}
                    className={accent ? "text-glow" : "text-bone/90"}
                  >
                    {word}
                  </span>
                );
                return (
                  <span key={`w-${i}`} className="inline-block">
                    {node}
                    {"\u00A0"}
                  </span>
                );
              })}
            </p>

            <div ref={statsRef} className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="border-t border-edge pt-4">
                  <div className="overflow-hidden">
                    <p
                      data-stat-line
                      className="font-plex text-[clamp(1.9rem,4vw,3rem)] leading-none tracking-[-0.03em] text-bone"
                    >
                      {stat.value}
                    </p>
                  </div>
                  <p className="exp-label mt-3 text-bone/80">{stat.label}</p>
                  <p className="mt-1 font-plex text-[9px] uppercase tracking-[0.1em] text-dim">
                    {stat.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
