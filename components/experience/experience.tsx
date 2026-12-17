"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/lib/types";
import { Preloader } from "./preloader";
import { ExpCursor } from "./cursor";
import { ExpNav, SectionRail } from "./nav";
import { Hero } from "./hero";
import { Premise } from "./premise";
import { ImageBand } from "./image-band";
import { SignalSequence } from "./signal-sequence";
import { Disciplines } from "./disciplines";
import { Schematic } from "./schematic";
import { Process } from "./process";
import { Works } from "./works";
import { Presence } from "./presence";
import { Closing } from "./closing";

const sectionIds = [
  "top",
  "premise",
  "signal",
  "disciplines",
  "schematic",
  "process",
  "works",
  "presence",
  "contact",
];

export function Experience({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState("top");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    document.body.dataset.experience = "on";
    return () => {
      delete document.body.dataset.experience;
    };
  }, []);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(nextProgress);

      const line = window.scrollY + window.innerHeight * 0.42;
      let current = "top";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= line) current = id;
      }
      setActive((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const timer = window.setTimeout(measure, 1200);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="exp relative">
      <Preloader />
      <div className="exp-grain" aria-hidden />
      <div className="exp-vignette" aria-hidden />

      <ExpNav active={active} progress={progress} />
      <SectionRail active={active} progress={progress} />

      <Hero />
      <Premise />

      <ImageBand
        src="/images/signalling-daylight.jpg"
        alt="A colour-light signal and location case beside an electrified double line in daylight"
        eyebrow="Fig. 01 — Signalling, working section"
        lines={["THE WORK HAPPENS", "WHERE THE SYSTEM", "CANNOT STOP."]}
        note="Relay modifications, gate interlocking and S&T works at working stations — planned around traffic blocks."
      />

      <SignalSequence />
      <Disciplines />
      <Schematic />

      <ImageBand
        src="/images/control-room.jpg"
        alt="A railway control room with illuminated signalling panels and a route diagram desk"
        eyebrow="Fig. 03 — Control room, joint commissioning"
        lines={["PROOF, THEN", "PERMISSION."]}
        note="Test reports, OTDR traces, as-built drawings and joint commissioning records — handed over with the system."
      />

      <Process />
      <Works projects={projects} />
      <Presence projects={projects} />
      <Closing />
      <ExpCursor />
    </div>
  );
}
