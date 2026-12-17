"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/lib/types";

export function Works({ projects }: { projects: Project[] }) {
  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const slides = useMemo(() => {
    const used = new Set<string>();
    return projects.slice(0, 8).map((project) => {
      const image = project.images.find((src) => !used.has(src)) ?? project.images[0];
      used.add(image);
      return { project, image };
    });
  }, [projects]);

  useEffect(() => {
    if (!outer.current || !stage.current || !track.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const trackEl = track.current!;
      const distance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(trackEl, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: outer.current,
          start: "top top",
          end: () => `+=${distance() * 0.9}`,
          pin: stage.current,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const index = Math.min(slides.length - 1, Math.floor(self.progress * slides.length * 0.999));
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
  }, [slides.length]);

  return (
    <section ref={outer} id="works" className="relative border-b border-edge bg-void">
      <div
        ref={stage}
        className="exp-pin-stage exp-works-stage relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-20 lg:h-[100svh] lg:py-0"
      >
        <div className="exp-edge relative flex flex-wrap items-end justify-between gap-6 border-b border-edge pb-4 pt-[72px] lg:pt-[92px]">
          <div>
            <p className="exp-kicker mb-4">06 / Works register</p>
            <h2 className="exp-display text-[clamp(2rem,4.6vw,3.9rem)] leading-[0.9]">
              Work on the <span className="exp-serif text-glow">ground.</span>
            </h2>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <p className="max-w-[22rem] text-[12.5px] leading-[1.6] text-fog">
                Completed and ongoing works in railway signalling and telecom networks for
                railways, pipelines and industry.
              </p>
              <p className="mt-3 font-plex text-[9px] uppercase tracking-[0.14em] text-glow lg:hidden">
                Swipe the register →
              </p>
            </div>
            <p className="hidden font-plex text-[11px] tracking-[0.14em] text-bone/60 md:block">
              <span className="text-glow">{String(active + 1).padStart(2, "0")}</span>
              <span className="mx-1 text-dim">/</span>
              {String(slides.length).padStart(2, "0")}
            </p>
          </div>
        </div>

        <div className="exp-h-scroll relative flex flex-1 items-center py-6 lg:py-0">
          <div
            ref={track}
            className="exp-works-track flex w-max items-stretch gap-4 px-[var(--exp-gutter)] will-change-transform lg:gap-6"
          >
            {slides.map(({ project, image }, index) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="exp-work-card group flex w-[80vw] max-w-[420px] shrink-0 flex-col sm:w-[56vw] sm:max-w-[500px] lg:w-[38vw] lg:max-w-[560px]"
                data-cursor="Case study"
              >
                <div className="relative aspect-[4/3] max-h-[46svh] w-full overflow-hidden border border-edge bg-panel">
                  <Image
                    src={image}
                    alt={`${project.shortTitle} — illustrative imagery`}
                    fill
                    sizes="(min-width: 1024px) 38vw, 80vw"
                    className="exp-photo object-cover opacity-80 transition-all duration-700 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon/85 via-carbon/10 to-carbon/40" />

                  <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
                    <span className="flex items-center gap-2 rounded-full bg-carbon/60 px-3 py-1.5 font-plex text-[8.5px] uppercase tracking-[0.12em] text-bone/80 backdrop-blur">
                      <span
                        className="h-[4px] w-[4px] rounded-full"
                        style={{
                          background:
                            project.division === "signalling" ? "var(--flare)" : "var(--glow)",
                        }}
                      />
                      {project.division === "signalling" ? "Signalling" : "Telecom"}
                    </span>
                    <span className="font-plex text-[8.5px] uppercase tracking-[0.12em] text-bone/60">
                      {project.status}
                    </span>
                  </div>

                  <p className="absolute bottom-2 left-4 font-plex text-[clamp(2rem,4vw,3rem)] leading-none tracking-[-0.04em] text-bone/85">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="absolute bottom-4 right-4 max-w-[10rem] text-right font-plex text-[8px] uppercase leading-[1.6] tracking-[0.1em] text-bone/50">
                    {project.client}
                    <br />
                    {project.location}
                  </p>
                </div>

                <div className="flex flex-1 items-start justify-between gap-5 pt-4">
                  <div>
                    <p className="exp-label mb-2">
                      {project.clientDivision ?? project.client} · {project.state}
                    </p>
                    <h3 className="text-[clamp(1.05rem,1.6vw,1.35rem)] leading-[1.25] tracking-[-0.02em] text-bone transition-colors duration-300 group-hover:text-glow">
                      {project.shortTitle}
                    </h3>
                    <p className="mt-2 line-clamp-3 max-w-[28rem] sm:line-clamp-2 text-[12px] leading-[1.6] text-fog">
                      {project.summary}
                    </p>
                  </div>
                  <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-edge transition-colors duration-300 group-hover:border-glow/60 group-hover:text-glow">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                      <path d="M1 11 11 1M4 1h7v7" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}

            <div className="exp-works-cta flex w-[80vw] max-w-[420px] shrink-0 flex-col justify-between border border-edge bg-panel p-6 sm:w-[56vw] lg:w-[30vw]">
              <div>
                <p className="exp-kicker mb-5">Full register</p>
                <p className="exp-display text-[clamp(1.8rem,3vw,2.7rem)] leading-[0.95]">
                  Nineteen
                  <br />
                  recorded
                  <br />
                  <span className="exp-serif text-glow">works.</span>
                </p>
                <p className="mt-5 max-w-[20rem] text-[13px] leading-[1.65] text-fog">
                  Filter by discipline and status, then open a case study for scope, challenges,
                  approach and the documentation behind it.
                </p>
              </div>
              <Link href="/projects" className="exp-btn mt-8 self-start" data-cursor="Register">
                Open the register
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M1 11 11 1M4 1h7v7" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <div className="exp-edge relative hidden pb-6 lg:block">
          <div className="flex items-center gap-4">
            <p className="exp-label shrink-0">Scroll</p>
            <div className="relative h-px flex-1 bg-edge">
              <div
                className="absolute inset-y-0 left-0 bg-glow transition-[width] duration-200"
                style={{ width: `${((active + 1) / slides.length) * 100}%` }}
              />
            </div>
            <p className="exp-label shrink-0 text-bone/60">{slides[active]?.project.status}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
