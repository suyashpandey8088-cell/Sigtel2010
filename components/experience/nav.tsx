"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const anchors = [
  { id: "top", label: "The line", index: "00" },
  { id: "premise", label: "The premise", index: "01" },
  { id: "signal", label: "The signal", index: "02" },
  { id: "disciplines", label: "Two disciplines", index: "03" },
  { id: "schematic", label: "Live section", index: "04" },
  { id: "process", label: "Process", index: "05" },
  { id: "works", label: "Works", index: "06" },
  { id: "presence", label: "Presence", index: "07" },
  { id: "contact", label: "Contact", index: "08" },
];

const routes = [
  { href: "/signalling", label: "Signalling", index: "01" },
  { href: "/telecommunications", label: "Telecommunications", index: "02" },
  { href: "/projects", label: "Projects", index: "03" },
  { href: "/infrastructure", label: "Infrastructure", index: "04" },
  { href: "/about", label: "About", index: "05" },
  { href: "/contact", label: "Contact", index: "06" },
];

export function ExpNav({ active, progress }: { active: string; progress: number }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const current = anchors.find((anchor) => anchor.id === active) ?? anchors[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const lenis = window.__lenis;
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={[
          "fixed inset-x-0 top-0 z-[130] transition-[background-color,backdrop-filter,border-color] duration-500",
          scrolled || open
            ? "border-b border-edge bg-carbon/90 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        ].join(" ")}
      >
        <div className="exp-edge flex h-[68px] items-center justify-between gap-6">
          <a
            href="#top"
            className="group flex items-baseline gap-2"
            aria-label="SIG-TEL home"
            onClick={() => setOpen(false)}
          >
            <span className="text-[1.08rem] font-semibold uppercase tracking-[-0.02em] text-bone">
              SIG<span className="text-glow">—</span>TEL
            </span>
            <span className="font-plex text-[8px] uppercase tracking-[0.2em] text-fog">®</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="group flex items-center gap-4"
            aria-expanded={open}
            aria-controls="exp-menu"
            data-cursor={open ? "Close" : "Menu"}
          >
            <span className="hidden items-center gap-2 sm:flex">
              <span className="exp-label text-glow">{current.index}</span>
              <span className="exp-label text-bone/80">{current.label}</span>
            </span>
            <span className="relative flex h-8 w-8 flex-col items-center justify-center gap-[5px] rounded-full border border-edge transition-colors group-hover:border-glow">
              <span
                className={[
                  "block h-px w-3 bg-bone transition-transform duration-300",
                  open ? "translate-y-[3px] rotate-45" : "",
                ].join(" ")}
              />
              <span
                className={[
                  "block h-px w-3 bg-bone transition-transform duration-300",
                  open ? "-translate-y-[3px] -rotate-45" : "",
                ].join(" ")}
              />
            </span>
          </button>
        </div>
        <div className="relative h-px w-full overflow-hidden bg-edge">
          <span
            className="absolute inset-y-0 left-0 bg-glow/80 transition-[width] duration-150"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="exp-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site index"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[125] overflow-y-auto bg-carbon"
          >
            <div className="exp-grid-lines absolute inset-0 opacity-40" aria-hidden />
            <div className="exp-edge relative flex min-h-[100svh] flex-col pb-10 pt-[92px]">
              <div className="flex items-center justify-between border-b border-edge pb-3">
                <p className="exp-label">Index — SIG-TEL 2026</p>
                <p className="exp-label hidden sm:block">Navi Mumbai · Maharashtra · India</p>
              </div>

              <div className="grid flex-1 gap-12 py-10 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
                <nav aria-label="Pages">
                  <p className="exp-label mb-6">Pages</p>
                  <ul className="space-y-1">
                    {routes.map((route, i) => (
                      <motion.li
                        key={route.href}
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          delay: 0.06 * i + 0.08,
                          duration: 0.6,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="border-b border-edge-soft"
                      >
                        <Link
                          href={route.href}
                          className="exp-menu-link group w-full justify-between py-3"
                          onClick={() => setOpen(false)}
                          data-cursor="Open"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="font-plex text-[10px] tracking-[0.14em] text-glow/70">
                              {route.index}
                            </span>
                            <span className="exp-display text-[clamp(1.55rem,7.2vw,4.6rem)] leading-[0.92] text-bone sm:leading-[0.9] transition-colors group-hover:text-glow">
                              {route.label}
                            </span>
                          </span>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </nav>

                <div className="flex flex-col justify-between gap-10">
                  <div>
                    <p className="exp-label mb-5">On this page</p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                      {anchors.map((anchor) => (
                        <a
                          key={anchor.id}
                          href={`#${anchor.id}`}
                          onClick={() => setOpen(false)}
                          className="group flex items-center gap-3 border-b border-edge-soft py-2"
                        >
                          <span className="font-plex text-[9px] tracking-[0.12em] text-dim">
                            {anchor.index}
                          </span>
                          <span className="text-[14px] text-bone/75 transition-colors group-hover:text-glow">
                            {anchor.label}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <p className="exp-label">Direct</p>
                    <a
                      href="mailto:sigtel2011@gmail.com"
                      className="block border-b border-edge pb-2 text-[clamp(1.05rem,2.2vw,1.6rem)] text-bone transition-colors hover:text-glow"
                    >
                      sigtel2011@gmail.com
                    </a>
                    <div className="flex flex-wrap gap-x-8 gap-y-2">
                      <a href="tel:+919320001996" className="exp-label hover:text-glow">
                        +91 93200 01996
                      </a>
                      <a href="tel:+912246037883" className="exp-label hover:text-glow">
                        022 4603 7883
                      </a>
                    </div>
                    <p className="max-w-sm text-[12px] leading-relaxed text-fog">
                      Unit F-202, 2nd Floor, ITC Tower No. 8, Belapur Railway Station Building,
                      Sector 11, CBD Belapur (W), Navi Mumbai 400614.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-4">
                <p className="exp-label">Mon–Sat · 10:00–19:00 IST</p>
                <p className="exp-label">Railway signalling &amp; telecommunications since 2010</p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function SectionRail({ active, progress }: { active: string; progress: number }) {
  const horizontal = active === "process" || active === "works";

  return (
    <>
      <nav
        aria-label="Section progress"
        className={[
          "fixed right-5 top-1/2 z-[110] hidden -translate-y-1/2 transition-opacity duration-500 xl:block",
          horizontal ? "pointer-events-none opacity-0" : "opacity-100",
        ].join(" ")}
      >
        <div className="relative flex flex-col items-end gap-4">
          <span className="absolute right-[2px] top-1 h-[calc(100%-8px)] w-px bg-edge" aria-hidden>
            <span
              className="absolute left-0 top-0 w-px bg-glow transition-[height] duration-200"
              style={{ height: `${Math.round(progress * 100)}%` }}
            />
          </span>
          {anchors.map((anchor) => {
            const isActive = anchor.id === active;
            return (
              <a
                key={anchor.id}
                href={`#${anchor.id}`}
                className="group relative flex h-3 items-center"
                aria-current={isActive ? "true" : undefined}
                title={anchor.label}
              >
                <span
                  className={[
                    "relative z-10 block rounded-full transition-all duration-300",
                    isActive
                      ? "h-[7px] w-[7px] bg-glow shadow-[0_0_10px_rgba(124,255,178,0.8)]"
                      : "h-[5px] w-[5px] bg-bone/30 group-hover:bg-bone/70",
                  ].join(" ")}
                />
              </a>
            );
          })}
        </div>
      </nav>

      <div className="fixed inset-x-0 bottom-0 z-[118] h-[2px] bg-edge xl:hidden">
        <div
          className="h-full bg-glow shadow-[0_0_10px_rgba(124,255,178,0.8)] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
    </>
  );
}
