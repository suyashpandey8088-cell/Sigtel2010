"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { academyScroll, clamp, lerp } from "@/lib/academy/scroll-state";
import { academyScore } from "@/lib/academy/score";
import { chapters, palette } from "@/lib/academy/data";
import { AcademyCursor } from "./cursor";
import { AcademyPreloader } from "./preloader";
import { Intro } from "./sections/intro";
import { Hero } from "./sections/hero";
import { Manifesto } from "./sections/manifesto";
import { Journey } from "./sections/journey";
import { Courses } from "./sections/courses";
import { Potential } from "./sections/potential";
import { Wall } from "./sections/wall";
import { Finale, AcademyFooter } from "./sections/finale";

const SCENE_THEME: Record<string, "light" | "dark"> = {
  intro: "dark",
  hero: "light",
  manifesto: "light",
  journey: "dark",
  courses: "dark",
  potential: "dark",
  wall: "light",
  finale: "dark",
};

const BACKGROUNDS: Array<[string, string, string]> = [
  // [scene selector, data-bg key, colour]
  ["#ac-hero", "ivory", palette.ivory],
  ["#ac-journey", "crimson", palette.crimson],
  ["#ac-courses", "orange", palette.orange],
  ["#ac-potential", "deep", "#8E1024"],
  ["#ac-wall", "pink", palette.pink],
  ["#ac-finale", "burgundy", palette.burgundy],
];

/**
 * The whole academy experience: chrome, the colour field, and every scrubbed
 * timeline.
 *
 * Sections are pinned the modern way — a sticky stage inside a tall section —
 * and ScrollTrigger scrubs their timelines across that height. No wheel events
 * are intercepted; Lenis (mounted site-wide) keeps the scroll itself native,
 * so the page stays as responsive as it is cinematic.
 */
export function AcademyExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);

  const onLoaded = useCallback(() => setReady(true), []);

  /* ---------------------------------------------------------------- chrome */
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const scenes = Array.from(node.querySelectorAll<HTMLElement>("[data-scene]"));
    if (!scenes.length) return;

    let current = -1;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = scenes.indexOf(entry.target as HTMLElement);
          if (index >= 0 && index !== current) {
            current = index;
            setChapter(index);
          }
        }
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 },
    );
    scenes.forEach((scene) => io.observe(scene));
    return () => io.disconnect();
  }, []);

  /* ------------------------------------------------- scroll field + lanes */
  useEffect(() => {
    const node = root.current;
    if (!node || !ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.dataset.reduced = "true";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(node);
      // Sections are all present in the markup below, so the first match is
      // typed as an element; the guards below still handle a missing node.
      const $ = (sel: string) => (q(sel)[0] ?? null) as unknown as HTMLElement;
      const isMobile = window.innerWidth < 900;
      let raf = 0;
      let lastY = window.scrollY;
      let velocity = 0;
      let pointerX = 0;
      let pointerY = 0;
      let targetX = 0;
      let targetY = 0;
      let marqueeX = 0;

      const bgLayers = q("[data-bg]").map((layer) => ({
        node: layer as HTMLElement,
        light: ["ivory", "pink"].includes(layer.getAttribute("data-bg") ?? ""),
      }));
      let chromeTheme = "";
      // While the film plate still crosses the top bar, the chrome must stay
      // ivory whatever the colour field is doing underneath.
      const introNode = $("[id='ac-intro']");
      const introFrameEl = $("[data-ac='intro-frame']");
      const introEnd = introNode ? introNode.offsetTop + introNode.offsetHeight : 0;

      const heroTitle = $("[data-ac='hero-title']");
      const ribbons = q("[data-ac='ribbon']");
      const marquee = $("[data-ac='marquee-track']");
      const symbols = q("[data-ac='float']");

      /* ------------------------------------------------- page-wide progress */
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          node.style.setProperty("--ac-progress", self.progress.toFixed(4));
          academyScroll.progress = self.progress;
          academyScore.setProgress(self.progress);
        },
      });

      /* ------------------------------------------------------- colour field */
      for (const [section, key] of BACKGROUNDS) {
        const layer = $(`[data-bg='${key}']`);
        const scene = $(section);
        if (!layer || !scene) continue;
        const ivory = key === "ivory";
        gsap.to(layer, {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ivory ? "#ac-intro" : scene,
            start: ivory ? "top top" : "top 100%",
            end: ivory ? "16% top" : "top 25%",
            scrub: true,
          },
        });
      }

      /* -------------------------------------------------------------- intro */
      // The film plate shrinks into a letterbox and then dissolves, handing a
      // fully ivory page to the hero. Runs from the top of the page.
      const introFrame = $("[data-ac='intro-frame']");
      if (introFrame) {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: "#ac-intro",
              start: "top top",
              end: "bottom bottom",
              scrub: 0.5,
            },
          })
          .fromTo(
            introFrame,
            { clipPath: "inset(0% 0% 0% 0% round 0px)" },
            { clipPath: "inset(7% 6% 11% 6% round 14px)", duration: 0.55 },
            0,
          )
          .fromTo("[data-ac='intro-media']", { scale: 1 }, { scale: 1.14, duration: 0.6 }, 0)
          .fromTo("[data-ac='intro-copy']", { opacity: 0 }, { opacity: 1, duration: 0.16 }, 0.1)
          .fromTo(".ac-intro__meta", { opacity: 1 }, { opacity: 0.3, duration: 0.2 }, 0.05)
          .to(".ac-intro__meta", { opacity: 0, duration: 0.14 }, 0.72)
          .to(introFrame, { yPercent: -3, scale: 0.985, duration: 0.2 }, 0.8)
          .set({}, {}, 1);
      }

      /* --------------------------------------------------------------- hero */
      // Letters assemble while the page rises, hold as oversized type, then
      // scatter past the edges as the crimson field opens underneath.
      const chars = q("[data-ac='hero-title'] .ac-char");
      const heroInner = $("[data-ac='hero-inner']");
      const heroEmblem = $("[data-ac='hero-emblem']");
      const halo = $("[data-ac='hero-halo']");

      if (chars.length && heroInner) {
        const scatter = chars.map((_, i) => ({
          x: Math.cos((i / chars.length) * Math.PI * 2.4) * (0.3 + (i % 3) * 0.14),
          y: -(0.3 + (i % 4) * 0.17),
          r: (i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 6),
        }));

        const heroTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-hero",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.55,
          },
        });

        heroTl
          .fromTo(
            chars,
            { yPercent: 116, opacity: 0, rotate: 5 },
            { yPercent: 0, opacity: 1, rotate: 0, stagger: 0.022, duration: 0.22, ease: "expo.out" },
            0,
          )
          .fromTo(
            ["[data-ac='hero-kicker']", "[data-ac='hero-line']", "[data-ac='hero-sub']", "[data-ac='hero-foot']"],
            { y: 34, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.03, duration: 0.18, ease: "power3.out" },
            0.08,
          )
          .to(halo, { scale: 1.3, opacity: 0.45, duration: 0.5 }, 0.35)
          .to(
            chars,
            {
              x: (i: number) => scatter[i].x * window.innerWidth,
              y: (i: number) => scatter[i].y * window.innerHeight,
              rotate: (i: number) => scatter[i].r,
              scale: 1.18,
              duration: 0.42,
              ease: "power2.inOut",
            },
            0.44,
          )
          .to(chars, { opacity: 0, duration: 0.16 }, 0.8)
          .to(["[data-ac='hero-line']", "[data-ac='hero-sub']", "[data-ac='hero-kicker']"], { opacity: 0, y: -20, duration: 0.18 }, 0.7)
          .to(heroEmblem, { scale: 1.16, opacity: 0, duration: 0.34 }, 0.6)
          .to(heroInner, { yPercent: -12, scale: 0.97, duration: 0.2 }, 0.92)
          .to(["[data-ac='hero-foot']"], { opacity: 0, duration: 0.12 }, 0.62)
          .set({}, {}, 1);
      }

      /* ---------------------------------------------------------- manifesto */
      const words = q("[data-ac='words'] span");
      if (words.length) {
        gsap.to(words, {
          opacity: 1,
          stagger: 0.09,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-ac='words']",
            start: "top 82%",
            end: "bottom 48%",
            scrub: true,
          },
        });
      }

      gsap.from("[data-ac='lede']", {
        yPercent: 22,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-ac='lede']",
          start: "top 92%",
          end: "top 58%",
          scrub: true,
        },
      });

      for (const figure of q("[data-ac='figure']")) {
        const img = figure.querySelector("img");
        gsap.fromTo(
          figure,
          { clipPath: "inset(18% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: figure, start: "top 94%", end: "top 52%", scrub: true },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.16, yPercent: -4 },
            {
              scale: 1,
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: figure, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
      }

      /* ------------------------------------------------------------ journey */
      // The staircase rotates and lifts for the whole pin, so the scene is
      // already composed when it arrives; the milestones light in turn.
      const world = $("[data-ac='stairs']");
      if (world) {
        const steps = q("[data-ac='step']");
        const miles = q("[data-ac='mile']");
        const journeyTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-journey",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });

        journeyTl
          .fromTo(
            world,
            { rotateX: 30, rotateY: -36, rotateZ: 5, scale: 0.84, yPercent: 6 },
            { rotateX: 6, rotateY: -8, rotateZ: 0, scale: 1.05, yPercent: -6, duration: 1 },
            0,
          )
          .fromTo(
            steps,
            { opacity: 0, y: 64, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, stagger: 0.02, duration: 0.16, ease: "power2.out" },
            0.01,
          )
          .fromTo(
            "[data-ac='journey-title']",
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" },
            0.04,
          )
          .to(miles, { opacity: 1, stagger: 0.09, duration: 0.1, ease: "power1.out" }, 0.3)
          .set({}, {}, 1);

        symbols.forEach((symbol, i) => {
          gsap.to(symbol, {
            y: -(120 + i * 46),
            rotate: i % 2 === 0 ? 8 : -8,
            ease: "none",
            scrollTrigger: {
              trigger: "#ac-journey",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        });
      }

      /* ------------------------------------------------------------ courses */
      // Vertical scroll becomes horizontal travel; the rail only starts moving
      // once the stage is pinned, so the first card is never missed.
      const rail = $("[data-ac='rail']");
      if (rail) {
        const cards = q("[data-ac='card']");
        const counter = $("[data-ac='course-current']");
        let active = -1;

        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-courses",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.45,
            invalidateOnRefresh: true,
            onUpdate: () => {
              if (!cards.length) return;
              const mid = window.innerWidth / 2;
              let best = 0;
              let bestDistance = Infinity;
              cards.forEach((card, i) => {
                const rect = card.getBoundingClientRect();
                const distance = Math.abs(rect.left + rect.width / 2 - mid);
                if (distance < bestDistance) {
                  bestDistance = distance;
                  best = i;
                }
              });
              if (best !== active) {
                active = best;
                cards.forEach((card, i) => card.setAttribute("data-active", String(i === best)));
                if (counter) {
                  counter.textContent = `${String(Math.min(best + 1, 5)).padStart(2, "0")} / 05`;
                }
              }
            },
          },
        })
          .fromTo(
            "[data-ac='courses-head']",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" },
            0,
          )
          .to(
            rail,
            {
              x: () => -(rail.scrollWidth - window.innerWidth + (isMobile ? 24 : 64)),
              duration: 0.62,
            },
            0.3,
          )
          .to("[data-ac='courses-fill']", { scaleX: 1, duration: 0.62 }, 0.3)
          .fromTo(
            rail,
            { rotateY: 7 },
            { rotateY: -6, duration: 1, transformOrigin: "50% 50%" },
            0,
          )
          .set({}, {}, 1);
      }

      /* ---------------------------------------------------------- potential */
      // A crimson panel wipes up as the scene arrives, then four words take the
      // screen one at a time.
      const potentialWords = q("[data-ac='word']");
      const panel = $("[data-ac='potential-panel']");
      const ghost = $("[data-ac='potential-ghost']");
      const potentialIndex = $("[data-ac='potential-index']");
      if (potentialWords.length && panel) {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-potential",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.55,
            onUpdate: (self) => {
              const i = Math.min(3, Math.max(0, Math.floor((self.progress - 0.16) / 0.19)));
              if (potentialIndex) {
                potentialIndex.textContent = `${String(i + 1).padStart(2, "0")} / 04`;
              }
            },
          },
        });

        tl.fromTo(
          panel,
          { clipPath: "inset(102% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.16 },
          0,
        )
          .fromTo(ghost, { scale: 0.84, opacity: 0 }, { scale: 1.1, opacity: 1, duration: 1 }, 0)
          .fromTo(
            "[data-ac='potential-aside']",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.12 },
            0.1,
          );

        potentialWords.forEach((word, i) => {
          const at = 0.18 + i * 0.19;
          tl.fromTo(
            word,
            { yPercent: 72, opacity: 0, scale: 0.95 },
            { yPercent: 0, opacity: 1, scale: 1, duration: 0.06, ease: "power2.out" },
            at,
          ).to(
            word,
            { yPercent: -56, opacity: 0, scale: 1.04, duration: 0.06, ease: "power2.in" },
            at + 0.13,
          );
        });
        tl.set({}, {}, 1);
      }

      /* --------------------------------------------------------------- wall */
      // Frames fly in from different depths and settle, then the wall pushes
      // towards the viewer until it fills the frame.
      const collage = $("[data-ac='collage']");
      const tiles = q("[data-ac='tile']");
      if (collage && tiles.length) {
        const wallTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-wall",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });

        wallTl.fromTo(
          "[data-ac='wall-head']",
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
          0,
        );

        tiles.forEach((tile, i) => {
          const depth = parseFloat(getComputedStyle(tile).getPropertyValue("--z")) || 0;
          const at = 0.02 + i * 0.032;
          wallTl.fromTo(
            tile,
            {
              opacity: 0,
              yPercent: 34 + (i % 3) * 22,
              z: depth * 0.1 - 220,
              rotate: i % 2 === 0 ? -7 : 7,
              scale: 0.88,
            },
            {
              opacity: 1,
              yPercent: 0,
              z: depth * 0.14,
              rotate: 0,
              scale: 1,
              duration: 0.2,
              ease: "power2.out",
            },
            at,
          );
          const img = tile.querySelector("img");
          if (img) {
            wallTl.fromTo(img, { scale: 1.24 }, { scale: 1, duration: 0.26, ease: "power2.out" }, at);
          }
        });

        wallTl
          .fromTo(collage, { scale: 1 }, { scale: 1.34, duration: 0.55 }, 0.44)
          .to("[data-ac='wall-head']", { opacity: 0.15, duration: 0.24 }, 0.5)
          .to(".ac-wall__count", { opacity: 0, duration: 0.2 }, 0.5)
          .set({}, {}, 1);
      }

      /* ------------------------------------------------------------- finale */
      const flood = $("[data-ac='finale-flood']");
      const finaleLines = q("[data-ac='finale-line']");
      const converge = q("[data-ac='converge']");
      const crest = $("[data-ac='finale-crest']");
      if (flood && finaleLines.length) {
        const finaleTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#ac-finale",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });

        finaleTl
          .fromTo(
            flood,
            { clipPath: "inset(102% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.18 },
            0,
          )
          .fromTo(
            crest,
            { scale: 0.72, opacity: 0, rotate: -10 },
            { scale: 1, opacity: 0.17, rotate: 0, duration: 0.3, ease: "power2.out" },
            0.08,
          )
          .fromTo(
            finaleLines,
            { yPercent: 62, opacity: 0 },
            { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.16, ease: "power3.out" },
            0.14,
          )
          .fromTo(
            "[data-ac='finale-cta']",
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" },
            0.44,
          )
          .to(finaleLines, { scale: 1.05, duration: 0.4 }, 0.6);

        converge.forEach((mark, i) => {
          const angle = (i / converge.length) * Math.PI * 2;
          finaleTl.fromTo(
            mark,
            {
              x: Math.cos(angle) * (isMobile ? 120 : 320),
              y: Math.sin(angle) * (isMobile ? 90 : 240),
              opacity: 0,
              scale: 0.6,
            },
            { x: 0, y: 0, opacity: 0.5, scale: 1, duration: 0.3, ease: "power2.inOut" },
            0.1 + i * 0.02,
          );
        });
        finaleTl.set({}, {}, 1);
      }

      /* ------------------------------------------------------ marquee + lanes */
      const tick = () => {
        const y = window.scrollY;
        const delta = y - lastY;
        lastY = y;
        velocity = lerp(velocity, clamp(delta / 34, -1, 1), 0.12);
        academyScroll.velocity = velocity;

        pointerX = lerp(pointerX, targetX, 0.08);
        pointerY = lerp(pointerY, targetY, 0.08);
        academyScroll.pointerX = pointerX;
        academyScroll.pointerY = pointerY;
        academyScroll.emblem = 1;

        // The chrome must read against whatever the colour field is doing, so it
        // is derived from which wash currently owns the screen.
        let theme = "dark";
        for (const layer of bgLayers) {
          if ((parseFloat(layer.node.style.opacity || "0") || 0) > 0.55) {
            theme = layer.light ? "light" : "dark";
          }
        }
        if (introFrameEl && window.scrollY < introEnd) {
          const rect = introFrameEl.getBoundingClientRect();
          if (rect.top < 35 && rect.bottom > 35) theme = "dark";
        }
        if (theme !== chromeTheme) {
          chromeTheme = theme;
          node.dataset.chrome = theme;
        }

        if (heroTitle) {
          const amount = Math.min(1, Math.abs(velocity));
          heroTitle.style.transform = `scaleY(${(1 + amount * 0.05).toFixed(4)}) scaleX(${(1 - amount * 0.018).toFixed(4)}) skewX(${(-velocity * 0.6).toFixed(3)}deg)`;
        }

        ribbons.forEach((ribbon, i) => {
          const dir = i === 0 ? 1 : -1;
          const mirror = i === 1 ? " scaleX(-1)" : "";
          ribbon.style.transform = `translate3d(${(pointerX * 22 * dir).toFixed(2)}px, ${(pointerY * 16).toFixed(2)}px, 0) rotate(${(pointerX * 2.4 * dir).toFixed(2)}deg)${mirror}`;
        });

        if (marquee) {
          const speed = 42 + Math.abs(velocity) * 320;
          marqueeX -= (speed / 60) * (velocity < -0.02 ? -1 : 1);
          const half = marquee.scrollWidth / 2 || 1;
          if (marqueeX <= -half) marqueeX += half;
          if (marqueeX > 0) marqueeX -= half;
          marquee.style.transform = `translate3d(${marqueeX.toFixed(2)}px, 0, 0)`;
        }

        raf = requestAnimationFrame(tick);
      };

      const pointer = (event: PointerEvent) => {
        targetX = (event.clientX / window.innerWidth) * 2 - 1;
        targetY = (event.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", pointer, { passive: true });
      raf = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", pointer);
      };
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts?.ready) void document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    const timers = [260, 900, 1800].map((ms) => window.setTimeout(refresh, ms));

    return () => {
      window.removeEventListener("load", refresh);
      timers.forEach((id) => window.clearTimeout(id));
      ctx.revert();
    };
  }, [ready]);

  /* ------------------------------------------------------------------ audio */
  const toggleSound = async () => {
    if (muted) {
      await academyScore.start();
      academyScore.setMuted(false);
      setMuted(false);
      academyScore.chime(chapter);
    } else {
      academyScore.setMuted(true);
      setMuted(true);
    }
  };

  useEffect(() => {
    if (!muted) academyScore.chime(chapter);
  }, [chapter, muted]);

  useEffect(() => () => academyScore.dispose(), []);

  const theme = SCENE_THEME[chapters[chapter]?.id.replace("ac-", "") ?? "hero"] ?? "light";
  const chapterLabel = chapters[chapter] ?? chapters[0];

  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (el: Element, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="ac-root" ref={root} data-chrome={theme}>
      <div className="ac-bg" aria-hidden="true">
        {BACKGROUNDS.map(([, key, colour]) => (
          <div
            key={key}
            className="ac-bg__layer"
            data-bg={key}
            style={{ backgroundColor: colour }}
          />
        ))}
        <div className="ac-bg__wash" />
        <div className="ac-bg__grain" />
      </div>

      <AcademyCursor />

      <div className="ac-chrome">
        <div className="ac-progress" aria-hidden="true" />

        <header className="ac-topbar">
          <a className="ac-brand" href="#ac-intro" onClick={(e) => { e.preventDefault(); jumpTo("ac-intro"); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/victory-always-mark.png" alt="" />
            <span className="ac-brand__name">
              Victory Always
              <em>Academy · Navi Mumbai</em>
            </span>
          </a>

          <div className="ac-topbar__right">
            <span className="ac-topbar__chapter" aria-live="polite">
              {String(chapter + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")} —{" "}
              <b>{chapterLabel.label}</b>
            </span>
            <button
              type="button"
              className="ac-mini-cta"
              onClick={toggleSound}
              aria-pressed={!muted}
              data-cursor={muted ? "sound on" : "sound off"}
            >
              <i aria-hidden="true" style={{ opacity: muted ? 0.3 : 1 }} />
              {muted ? "Sound off" : "Sound on"}
            </button>
            <a className="ac-mini-cta" href="/contact" data-cursor="enquire">
              Enquire
            </a>
          </div>
        </header>

        <nav className="ac-rail" aria-label="Chapters" style={{ opacity: chapter > 0 ? 1 : 0 }}>
          {chapters.map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              className="ac-rail__dot"
              data-active={i === chapter}
              onClick={() => jumpTo(entry.id)}
              aria-label={entry.label}
              aria-current={i === chapter ? "true" : undefined}
            >
              <span className="ac-rail__label">{entry.label}</span>
              <span className="ac-rail__mark" aria-hidden="true" />
            </button>
          ))}
        </nav>
      </div>

      <div id="ac-main">
        <Intro />
        <Hero />

        <div className="ac-marquee" data-theme="light" aria-hidden="true">
          <div className="ac-marquee__track" data-ac="marquee-track">
            {[0, 1].map((copy) => (
              <span className="ac-marquee__item" key={copy}>
                Victory Always Academy
                <b>Victory is a mindset</b>
                <b>Discipline is a form of care</b>
                <b>The climb is the point</b>
              </span>
            ))}
          </div>
        </div>

        <Manifesto />
        <Journey />
        <Courses />
        <Potential />
        <Wall />
        <Finale />
      </div>

      <AcademyFooter />

      {!ready ? <AcademyPreloader onDone={onLoaded} /> : null}
    </div>
  );
}
