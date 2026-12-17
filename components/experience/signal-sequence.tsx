"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Check = { label: string; value: string; on: "true" | "warn" | "false" };

interface State {
  key: string;
  aspect: string;
  color: string;
  title: string;
  accent: string;
  body: string;
  note: string;
  checks: Check[];
  tags: string[];
}

const states: State[] = [
  {
    key: "danger",
    aspect: "RED",
    color: "#ff5c4d",
    title: "Stop.",
    accent: "The route is not proved.",
    body:
      "Detection comes first. Axle counters must count the section clear, points must prove their position and gates must be closed. Until every condition is satisfied the interlocking keeps the signal at danger.",
    note: "Nothing clears on trust.",
    checks: [
      { label: "Track circuit", value: "OCCUPIED", on: "false" },
      { label: "Points", value: "NOT DETECTED", on: "false" },
      { label: "Route", value: "NOT SET", on: "false" },
      { label: "Signal", value: "AT DANGER", on: "warn" },
    ],
    tags: ["Axle counters", "Track circuits", "LC gates"],
  },
  {
    key: "caution",
    aspect: "AMBER",
    color: "#ffb347",
    title: "Caution.",
    accent: "Permission, with conditions.",
    body:
      "A route is set and the overlap is proved, but the block ahead is not yet clear. The driver is authorised to proceed, prepared to stop at the next signal. The system grants movement — never assumption.",
    note: "Movement granted, never assumed.",
    checks: [
      { label: "Track circuit", value: "CLEAR", on: "true" },
      { label: "Points", value: "DETECTED", on: "true" },
      { label: "Route", value: "SET", on: "true" },
      { label: "Signal", value: "AT CAUTION", on: "warn" },
    ],
    tags: ["Route setting", "Block proving", "Overlap"],
  },
  {
    key: "proceed",
    aspect: "GREEN",
    color: "#7cffb2",
    title: "Proceed.",
    accent: "Every condition satisfied.",
    body:
      "The route is locked, the section is clear and the overlap is secured. Only now does the signal clear. We build and prove every link in that chain — and hand over the records that show it.",
    note: "Proof, then permission.",
    checks: [
      { label: "Track circuit", value: "CLEAR", on: "true" },
      { label: "Points", value: "LOCKED", on: "true" },
      { label: "Route", value: "LOCKED", on: "true" },
      { label: "Signal", value: "PROCEED", on: "true" },
    ],
    tags: ["Electronic Interlocking", "Cabling", "Commissioning"],
  },
];

const lampY = [104, 180, 256];
const lampColors = ["#ff5c4d", "#ffb347", "#7cffb2"];
const lampLabels = ["R", "A", "G"];

export function SignalSequence() {
  const scope = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!scope.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: scope.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        if (stage.current) {
          stage.current.style.setProperty("--signal-progress", String(self.progress));
        }
        const next = Math.min(2, Math.max(0, Math.floor(self.progress * 3)));
        setIndex((current) => (current === next ? current : next));
      },
    });

    return () => trigger.kill();
  }, []);

  const active = states[index];
  const activeLamp = index;

  return (
    <section
      ref={scope}
      id="signal"
      className="exp-pin-section relative h-[300vh] border-b border-edge bg-void"
    >
      <div
        ref={stage}
        className="exp-signal-stage sticky top-0 flex h-[100svh] flex-col overflow-hidden"
        style={{ ["--accent" as string]: active.color }}
      >
        <div className="pointer-events-none absolute inset-0 exp-grid-lines opacity-30" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 opacity-70 transition-colors duration-700"
          aria-hidden
          style={{
            background: `radial-gradient(70% 70% at 28% 50%, ${active.color}14, transparent 65%)`,
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-carbon to-transparent" />

        <div className="exp-edge relative flex flex-1 flex-col justify-center pb-16 pt-[84px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-3">
            <p className="exp-kicker">02 / The signal — interlocking, proved</p>
            <p className="exp-label">
              Aspect {String(index + 1).padStart(2, "0")} / 03
            </p>
          </div>

          <div className="mt-6 grid flex-1 items-center gap-8 lg:mt-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            {/* signal head */}
            <div className="relative hidden h-full min-h-[380px] flex-col items-center justify-between lg:flex">
              <SignalHead active={activeLamp} color={active.color} />

              <div className="w-full max-w-[320px]">
                <RouteDiagram index={index} />
              </div>

              <div className="absolute right-0 top-2 hidden max-w-[9rem] text-right xl:block">
                <p className="exp-label text-bone/70">Signal R456</p>
                <p className="mt-2 font-plex text-[9px] uppercase leading-[1.8] tracking-[0.12em] text-dim">
                  4-aspect colour light
                  <br />
                  Route &amp; overlap proved
                  <br />
                  Interlocking: electronic
                </p>
              </div>
            </div>

            {/* mobile aspect strip */}
            <div className="flex items-center justify-between rounded-full border border-edge px-5 py-3 lg:hidden">
              <div className="flex items-center gap-5">
                {lampColors.map((color, i) => (
                  <span key={color} className="flex items-center gap-2">
                    <span
                      className="block h-2.5 w-2.5 rounded-full transition-all duration-500"
                      style={{
                        background: i === index ? color : "rgba(237,233,224,0.12)",
                        boxShadow: i === index ? `0 0 14px ${color}` : "none",
                      }}
                    />
                    <span className="font-plex text-[9px] tracking-[0.1em] text-fog">
                      {lampLabels[i]}
                    </span>
                  </span>
                ))}
              </div>
              <span
                className="font-plex text-[10px] tracking-[0.14em]"
                style={{ color: active.color }}
              >
                {active.aspect}
              </span>
            </div>

            {/* state copy */}
            <div className="relative min-h-[330px] sm:min-h-[350px] lg:min-h-[420px]">
              {states.map((state, i) => (
                <div
                  key={state.key}
                  className="exp-signal-state"
                  data-active={i === index}
                  aria-hidden={i !== index}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-[7px] w-[7px] rounded-full"
                      style={{ background: state.color, boxShadow: `0 0 12px ${state.color}` }}
                    />
                    <p className="exp-label" style={{ color: state.color }}>
                      Aspect {String(i + 1).padStart(2, "0")} — {state.aspect}
                    </p>
                  </div>

                  <h2 className="exp-display mt-4 text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.86]">
                    {state.title}
                    <span className="mt-2 block font-plex text-[clamp(0.8rem,1.35vw,1.05rem)] font-normal normal-case leading-snug tracking-[-0.01em] text-bone/85">
                      {state.accent}
                    </span>
                  </h2>

                  <p className="mt-5 max-w-[34rem] text-[13.5px] leading-[1.7] text-bone/60 sm:text-[14.5px]">
                    {state.body}
                  </p>

                  <div className="mt-5 grid max-w-[30rem] gap-x-8 sm:grid-cols-2">
                    {state.checks.map((check) => (
                      <div key={check.label} className="exp-route-row">
                        <div>
                          <p className="font-plex text-[9px] uppercase tracking-[0.12em] text-dim">
                            {check.label}
                          </p>
                          <p
                            className="mt-1 font-plex text-[10px] uppercase tracking-[0.1em]"
                            style={{
                              color:
                                check.on === "false"
                                  ? "rgba(237,233,224,0.5)"
                                  : check.on === "warn"
                                    ? "#ffb347"
                                    : "#7cffb2",
                            }}
                          >
                            {check.value}
                          </p>
                        </div>
                        <span className="exp-route-dot" data-on={check.on} />
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {state.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-edge px-3 py-1.5 font-plex text-[9px] uppercase tracking-[0.1em] text-fog"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="exp-aspect-footer mt-6 flex items-center justify-between gap-4 border-t border-edge pt-4">
            <p className="exp-label hidden sm:block">{active.note}</p>
            <div className="flex items-center gap-2">
              {states.map((state, i) => (
                <button
                  key={state.key}
                  type="button"
                  onClick={() => {
                    const el = scope.current;
                    if (!el) return;
                    const top = el.offsetTop + (el.offsetHeight - window.innerHeight) * (i / 2.4);
                    window.__lenis?.scrollTo(top, { duration: 1.1 }) ?? window.scrollTo({ top });
                  }}
                  aria-label={`Show aspect ${state.aspect}`}
                  className="relative h-6 w-8"
                >
                  <span
                    className="absolute inset-x-0 bottom-1 h-px transition-all duration-300"
                    style={{
                      background: i === index ? state.color : "rgba(237,233,224,0.2)",
                    }}
                  />
                  <span
                    className="absolute left-0 top-0 font-plex text-[8px] tracking-[0.1em]"
                    style={{ color: i === index ? state.color : "rgba(237,233,224,0.35)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
            <p className="exp-label flex items-center gap-2">
              <span className="hidden sm:inline">Scroll to change the aspect</span>
              <span className="block h-px w-8 bg-glow/60" />
            </p>
          </div>
        </div>
      </div>

    </section>
  );
}

function SignalHead({ active, color }: { active: number; color: string }) {
  return (
    <svg
      viewBox="0 0 300 470"
      className="h-[min(42vh,350px)] w-auto"
      role="img"
      aria-label="Four-aspect colour light signal showing the current aspect"
    >
      <defs>
        <filter id="lamp-glow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <linearGradient id="post-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#202724" />
          <stop offset="0.5" stopColor="#111614" />
          <stop offset="1" stopColor="#070a09" />
        </linearGradient>
        <linearGradient id="housing-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1b2220" />
          <stop offset="0.55" stopColor="#101514" />
          <stop offset="1" stopColor="#080b0a" />
        </linearGradient>
      </defs>

      {/* mounting post */}
      <rect x="143" y="330" width="14" height="118" fill="url(#post-grad)" stroke="rgba(237,233,224,0.14)" />
      <path d="M118 448h64l8 14h-80z" fill="#0d1210" stroke="rgba(237,233,224,0.14)" />
      <path d="M137 340 L112 410 M163 340 L188 410" stroke="rgba(237,233,224,0.16)" strokeWidth="2" />

      {/* housing */}
      <rect x="92" y="26" width="116" height="310" rx="54" fill="url(#housing-grad)" stroke="rgba(237,233,224,0.22)" />
      <rect x="100" y="34" width="100" height="294" rx="48" fill="none" stroke="rgba(237,233,224,0.05)" />

      {lampY.map((cy, i) => {
        const isActive = i === active;
        const isLast = i === 2;
        const cyAdjusted = isLast ? cy + 10 : cy;
        const lampColor = lampColors[i];
        return (
          <g key={lampColor}>
            {/* visor hood */}
            <path
              d={`M114 ${cyAdjusted - 20} A38 38 0 0 1 186 ${cyAdjusted - 20}`}
              fill="none"
              stroke="rgba(237,233,224,0.22)"
              strokeWidth="2.4"
            />
            <path
              d={`M114 ${cyAdjusted - 20} A38 30 0 0 1 186 ${cyAdjusted - 20}`}
              fill="none"
              stroke="rgba(237,233,224,0.08)"
              strokeWidth="6"
            />
            <circle
              cx="150"
              cy={cyAdjusted}
              r="29"
              fill="#050706"
              stroke="rgba(237,233,224,0.16)"
              strokeWidth="1.5"
            />
            {isActive ? (
              <circle cx="150" cy={cyAdjusted} r="26" fill={color} filter="url(#lamp-glow)" opacity="0.75" />
            ) : null}
            <circle
              cx="150"
              cy={cyAdjusted}
              r="20"
              fill={isActive ? lampColor : "rgba(237,233,224,0.06)"}
              stroke={isActive ? "rgba(255,255,255,0.5)" : "rgba(237,233,224,0.14)"}
              strokeWidth="1"
              className="exp-lamp"
              opacity={isActive ? 1 : 0.75}
            />
            <circle cx="143" cy={cyAdjusted - 7} r="5" fill="rgba(255,255,255,0.28)" opacity={isActive ? 0.9 : 0.2} />

            {/* aspect labels + leader */}
            <line
              x1="216"
              y1={cyAdjusted}
              x2="252"
              y2={cyAdjusted}
              stroke={isActive ? color : "rgba(237,233,224,0.2)"}
              strokeWidth={isActive ? 1.4 : 1}
            />
            <text
              x="260"
              y={cyAdjusted + 4}
              fill={isActive ? color : "rgba(237,233,224,0.3)"}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="10"
              letterSpacing="1.5"
            >
              {lampLabels[i]}
            </text>
          </g>
        );
      })}

      {/* id plate */}
      <rect x="196" y="300" width="54" height="22" rx="2" fill="rgba(6,8,10,0.9)" stroke="rgba(237,233,224,0.28)" />
      <text x="223" y="315" textAnchor="middle" fill="rgba(237,233,224,0.8)" fontFamily="IBM Plex Mono, monospace" fontSize="9" letterSpacing="1.6">
        R456
      </text>

      {/* side ladder detail */}
      <line x1="72" y1="60" x2="72" y2="330" stroke="rgba(237,233,224,0.18)" />
      <line x1="84" y1="60" x2="84" y2="330" stroke="rgba(237,233,224,0.12)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="72"
          y1={72 + i * 21}
          x2="84"
          y2={72 + i * 21}
          stroke="rgba(237,233,224,0.14)"
        />
      ))}
    </svg>
  );
}

function RouteDiagram({ index }: { index: number }) {
  const trainX = [40, 178, 306][index];
  return (
    <svg viewBox="0 0 360 84" className="w-full" role="img" aria-label="Track block diagram">
      <line x1="8" y1="54" x2="352" y2="54" stroke="rgba(237,233,224,0.16)" strokeWidth="1" />
      <line x1="8" y1="62" x2="352" y2="62" stroke="rgba(237,233,224,0.08)" strokeWidth="1" />
      {[8, 120, 236, 352].map((x) => (
        <line key={x} x1={x} y1="46" x2={x} y2="70" stroke="rgba(237,233,224,0.3)" />
      ))}
      {[120, 236].map((x, i) => (
        <g key={x}>
          <circle
            cx={x}
            cy="36"
            r="3"
            fill={index > i ? "#7cffb2" : index === i ? "#ffb347" : "#ff5c4d"}
            opacity="0.9"
          />
          <line x1={x} y1="40" x2={x} y2="54" stroke="rgba(237,233,224,0.2)" />
        </g>
      ))}
      <rect x={trainX} y="48" width="18" height="8" rx="1" fill="rgba(237,233,224,0.8)" />
      <text x="8" y="80" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6" letterSpacing="1">
        BLOCK A
      </text>
      <text x="128" y="80" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6" letterSpacing="1">
        BLOCK B
      </text>
      <text x="244" y="80" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6" letterSpacing="1">
        BLOCK C
      </text>
    </svg>
  );
}
