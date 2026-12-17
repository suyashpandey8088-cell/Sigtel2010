"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { infraNodes } from "@/lib/content/infrastructure-3d";

type Mode = "all" | "signalling" | "telecom";

const positions: Record<string, { x: number; y: number; labelX: number; labelY: number }> = {
  signal: { x: 560, y: 246, labelX: 560, labelY: 212 },
  points: { x: 300, y: 286, labelX: 300, labelY: 330 },
  axle: { x: 476, y: 278, labelX: 476, labelY: 252 },
  hut: { x: 790, y: 512, labelX: 790, labelY: 560 },
  cabling: { x: 330, y: 548, labelX: 330, labelY: 522 },
  control: { x: 168, y: 506, labelX: 168, labelY: 584 },
  tower: { x: 1042, y: 520, labelX: 1042, labelY: 564 },
  ofc: { x: 904, y: 588, labelX: 904, labelY: 616 },
  cctv: { x: 700, y: 498, labelX: 700, labelY: 526 },
  platform: { x: 470, y: 332, labelX: 470, labelY: 378 },
};

const modeMeta = {
  all: { label: "All systems", color: "var(--bone)" },
  signalling: { label: "Signalling", color: "var(--flare)" },
  telecom: { label: "Telecom", color: "var(--glow)" },
} as const;

export function Schematic() {
  const [mode, setMode] = useState<Mode>("all");
  const [selected, setSelected] = useState("signal");

  const node = infraNodes.find((item) => item.key === selected) ?? infraNodes[0];
  const accent = node.division === "telecom" ? "var(--glow)" : node.division === "signalling" ? "var(--flare)" : "var(--warm)";

  const visibleNodes = useMemo(
    () =>
      infraNodes.filter((item) =>
        mode === "all" ? true : item.division === mode || item.division === "both",
      ),
    [mode],
  );

  const isMuted = (division: string) =>
    mode !== "all" && division !== mode && division !== "both";

  const chooseMode = (next: Mode) => {
    setMode(next);
    if (next === "all") return;
    const current = infraNodes.find((item) => item.key === selected);
    if (current && current.division !== next && current.division !== "both") {
      const first = infraNodes.find((item) => item.division === next);
      if (first) setSelected(first.key);
    }
  };

  const step = (direction: number) => {
    const list = visibleNodes;
    const at = list.findIndex((item) => item.key === selected);
    const next = list[(at + direction + list.length) % list.length];
    if (next) setSelected(next.key);
  };

  return (
    <section
      id="schematic"
      className="relative border-b border-edge bg-void py-[clamp(4.5rem,8vw,8rem)]"
    >
      <div className="exp-edge">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-edge pb-5">
          <div>
            <p className="exp-kicker mb-5">04 / The live section</p>
            <h2 className="exp-display text-[clamp(2.2rem,6vw,5.4rem)] leading-[0.88]">
              Read the
              <br />
              <span className="exp-serif text-glow">railway.</span>
            </h2>
          </div>
          <p className="max-w-[26rem] text-[13.5px] leading-[1.7] text-fog">
            A double line, a loop, a station, a gate and the fibre beneath it. Ten components, one
            system. Select any marker to see what it does and how we deliver it.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1 rounded-full border border-edge p-1">
            {(Object.keys(modeMeta) as Mode[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => chooseMode(key)}
                aria-pressed={mode === key}
                className={[
                  "rounded-full px-4 py-2 font-plex text-[9px] uppercase tracking-[0.14em] transition-colors duration-300",
                  mode === key ? "bg-bone text-carbon" : "text-fog hover:text-bone",
                ].join(" ")}
              >
                {modeMeta[key].label}
              </button>
            ))}
          </div>
          <p className="exp-label">
            {String(visibleNodes.length).padStart(2, "0")} components ·{" "}
            <span className="hidden sm:inline">click a marker</span>
            <span className="sm:hidden">swipe the plate · tap a marker</span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-4 border-y border-edge py-2.5 lg:hidden">
          <p className="font-plex text-[9px] uppercase tracking-[0.12em] text-glow">{node.short}</p>
          <p className="text-right font-plex text-[9px] uppercase tracking-[0.06em] text-bone/55">
            {node.label}
          </p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="exp-plate exp-scan relative overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-edge px-3 py-3 sm:px-4">
              <p className="exp-label whitespace-nowrap text-[9px] sm:text-[0.62rem]">
                Plate 04.1 — Typical arrangement
              </p>
              <p
                className="exp-label flex shrink-0 items-center gap-2 text-[9px] sm:text-[0.62rem]"
                style={{ color: modeMeta[mode].color }}
              >
                <span className="h-[5px] w-[5px] rounded-full" style={{ background: modeMeta[mode].color }} />
                {modeMeta[mode].label}
              </p>
            </div>

            <div className="relative overflow-x-auto exp-no-scrollbar lg:overflow-visible">
              <div className="min-w-[860px] lg:min-w-0">
                <StationPlate
                  mode={mode}
                  selected={selected}
                  onSelect={setSelected}
                  isMuted={isMuted}
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_50%,transparent_55%,rgba(6,8,10,0.5)_100%)]" />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-edge px-3 py-3 sm:px-4">
              <p className="exp-label text-[9px] sm:text-[0.62rem]">SIG-TEL / DWG 04.1 / Illustrative</p>
              <p className="exp-label text-right text-[9px] sm:text-[0.62rem]">
                Not to scale · Not a site record
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="border border-edge bg-panel p-5" style={{ borderColor: `${accent}33` }}>
              <div className="flex items-start justify-between gap-3">
                <p
                  className="font-plex text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: accent }}
                >
                  {node.division === "both" ? "Both systems" : node.division}
                </p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous component"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-edge text-fog transition-colors hover:border-bone hover:text-bone"
                  >
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                      <path d="M8 4.5H1M4 1.5 1 4.5l3 3" stroke="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next component"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-edge text-fog transition-colors hover:border-bone hover:text-bone"
                  >
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                      <path d="M1 4.5h7M5 1.5l3 3-3 3" stroke="currentColor" />
                    </svg>
                  </button>
                </div>
              </div>

              <h3 className="mt-4 text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.08] tracking-[-0.025em] text-bone">
                {node.label}
              </h3>

              <div className="mt-5 space-y-4 border-t border-edge-soft pt-4">
                <div>
                  <p className="exp-label mb-1.5">Purpose</p>
                  <p className="text-[12.5px] leading-[1.65] text-bone/65">{node.purpose}</p>
                </div>
                <div>
                  <p className="exp-label mb-1.5">How we deliver</p>
                  <p className="text-[12.5px] leading-[1.65] text-bone/65">{node.capability}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {node.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-edge px-2.5 py-1 font-plex text-[8.5px] uppercase tracking-[0.1em] text-fog"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="border border-edge bg-panel/60 p-4">
              <p className="exp-label mb-3">Component index</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {infraNodes.map((item) => {
                  const muted = isMuted(item.division);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSelected(item.key)}
                      className={[
                        "flex items-center gap-2 border-b border-edge-soft py-1.5 text-left transition-colors",
                        item.key === selected
                          ? "text-glow"
                          : muted
                            ? "text-dim hover:text-fog"
                            : "text-fog hover:text-bone",
                      ].join(" ")}
                    >
                      <span
                        className="h-[3px] w-[3px] shrink-0 rounded-full"
                        style={{
                          background:
                            item.division === "telecom"
                              ? "var(--glow)"
                              : item.division === "signalling"
                                ? "var(--flare)"
                                : "var(--warm)",
                        }}
                      />
                      <span className="font-plex text-[8.5px] uppercase tracking-[0.08em]">
                        {item.short}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Link
              href="/infrastructure"
              className="group flex items-center justify-between border border-edge px-4 py-3 transition-colors hover:border-glow/60"
            >
              <span className="exp-label text-bone/80 group-hover:text-glow">
                Full capability map
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M1 11 11 1M4 1h7v7" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function StationPlate({
  mode,
  selected,
  onSelect,
  isMuted,
}: {
  mode: Mode;
  selected: string;
  onSelect: (key: string) => void;
  isMuted: (division: string) => boolean;
}) {
  return (
    <svg
      viewBox="0 100 1200 570"
      className="exp-map h-auto w-full"
      role="group"
      aria-label="Interactive plan of a typical double-line station with signalling and telecom components"
    >
      <defs>
        <linearGradient id="plate-route" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7cffb2" stopOpacity="0" />
          <stop offset="0.3" stopColor="#7cffb2" stopOpacity="0.65" />
          <stop offset="0.7" stopColor="#7cffb2" stopOpacity="0.65" />
          <stop offset="1" stopColor="#7cffb2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="plate-ofc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* plate grid */}
      {Array.from({ length: 20 }).map((_, i) => (
        <line
          key={`v${i}`}
          x1={i * 60 + 30}
          y1="20"
          x2={i * 60 + 30}
          y2="660"
          stroke="rgba(237,233,224,0.035)"
        />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line
          key={`h${i}`}
          x1="20"
          y1={i * 60 + 40}
          x2="1180"
          y2={i * 60 + 40}
          stroke="rgba(237,233,224,0.035)"
        />
      ))}

      {/* grid coordinates */}
      {["A", "B", "C", "D", "E", "F"].map((letter, i) => (
        <text
          key={letter}
          x={40 + i * 220}
          y="666"
          fill="rgba(237,233,224,0.18)"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="8"
          letterSpacing="2"
        >
          {letter}
        </text>
      ))}

      {/* main lines */}
      <g>
        <Track y={280} label="UP MAIN" />
        <Track y={400} label="DOWN MAIN" />
        <Track y={170} x1={282} x2={960} label="LOOP" dashed />
      </g>

      {/* points at both ends of the loop */}
      <g>
        <path d="M282 280 L360 190 L282 170" fill="none" stroke="rgba(255,179,71,0.5)" strokeWidth="1.2" />
        <path d="M960 170 L1040 250 L960 262" fill="none" stroke="rgba(255,179,71,0.5)" strokeWidth="1.2" />
        <circle cx="282" cy="280" r="4" fill="none" stroke="rgba(255,179,71,0.8)" />
        <circle cx="960" cy="270" r="4" fill="none" stroke="rgba(255,179,71,0.5)" />
      </g>

      {/* island platform */}
      <g>
        <rect x="410" y="310" width="430" height="44" fill="rgba(237,233,224,0.045)" stroke="rgba(237,233,224,0.24)" />
        <line x1="410" y1="318" x2="840" y2="318" stroke="rgba(237,233,224,0.4)" strokeWidth="2" />
        <line x1="410" y1="346" x2="840" y2="346" stroke="rgba(237,233,224,0.4)" strokeWidth="2" />
        <text x="625" y="338" textAnchor="middle" fill="rgba(237,233,224,0.42)" fontFamily="IBM Plex Mono, monospace" fontSize="8" letterSpacing="2">
          ISLAND PLATFORM 01
        </text>
      </g>

      {/* platform 2 */}
      <g>
        <rect x="410" y="452" width="360" height="30" fill="rgba(237,233,224,0.03)" stroke="rgba(237,233,224,0.16)" />
        <text x="590" y="471" textAnchor="middle" fill="rgba(237,233,224,0.32)" fontFamily="IBM Plex Mono, monospace" fontSize="7.5" letterSpacing="2">
          PLATFORM 02
        </text>
      </g>

      {/* control & telecom room */}
      <g>
        <rect x="80" y="480" width="180" height="86" fill="rgba(11,16,15,0.9)" stroke="rgba(237,233,224,0.3)" />
        <line x1="80" y1="502" x2="260" y2="502" stroke="rgba(237,233,224,0.18)" />
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={i} x={94 + i * 38} y="514" width="26" height="34" fill="none" stroke="rgba(237,233,224,0.16)" />
        ))}
        <text x="92" y="496" fill="rgba(237,233,224,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
          CONTROL &amp; TELECOM ROOM
        </text>
      </g>

      {/* relay room hut */}
      <g>
        <rect x="742" y="486" width="96" height="52" fill="rgba(11,16,15,0.9)" stroke="rgba(237,233,224,0.28)" />
        <line x1="742" y1="500" x2="838" y2="500" stroke="rgba(237,233,224,0.16)" />
        <text x="750" y="516" fill="rgba(237,233,224,0.4)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          EI RELAY ROOM
        </text>
        <line x1="790" y1="486" x2="790" y2="452" stroke="rgba(237,233,224,0.2)" />
      </g>

      {/* signals beside the tracks */}
      <g>
        <Signal x={560} y={250} color="#7cffb2" label="S1" />
        <Signal x={860} y={250} color="#ff5c4d" label="S2" />
        <Signal x={350} y={430} color="#7cffb2" label="S3" />
        <Signal x={1010} y={430} color="#ffb347" label="S4" />
      </g>

      {/* axle counters */}
      <g>
        <AxleCounter x={476} y={280} />
        <AxleCounter x={700} y={400} />
      </g>

      {/* level crossing gate */}
      <g>
        <rect x="1090" y="210" width="52" height="280" fill="rgba(237,233,224,0.024)" stroke="rgba(237,233,224,0.16)" />
        <line x1="1116" y1="210" x2="1116" y2="490" stroke="rgba(237,233,224,0.12)" strokeDasharray="6 6" />
        <rect x="1116" y="248" width="42" height="4" fill="#ff5c4d" opacity="0.8" />
        <rect x="1090" y="358" width="42" height="4" fill="#ff5c4d" opacity="0.8" />
        <circle cx="1116" cy="250" r="3" fill="#ff5c4d" />
        <circle cx="1092" cy="360" r="3" fill="#ff5c4d" />
        <text x="1116" y="502" textAnchor="middle" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          LC GATE
        </text>
      </g>

      {/* OFC route */}
      <g>
        <path d="M60 600 H1140" stroke="rgba(255,179,71,0.18)" strokeWidth="1" fill="none" />
        <path d="M60 600 H1140" stroke="url(#plate-ofc)" strokeWidth="4" fill="none" strokeDasharray="2 14" className="animate-flow" opacity="0.8" />
        <path d="M300 600 V520 M560 600 V470 M900 600 V552" stroke="rgba(255,179,71,0.22)" strokeDasharray="3 5" />
        <text x="70" y="620" fill="rgba(255,179,71,0.45)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
          OFC IN HDPE DUCT — 12F
        </text>
      </g>

      {/* CCTV camera */}
      <g>
        <line x1="640" y1="498" x2="640" y2="472" stroke="rgba(237,233,224,0.4)" />
        <rect x="626" y="460" width="22" height="10" rx="2" fill="none" stroke="rgba(124,255,178,0.6)" />
        <path d="M668 462 L700 452 L700 480 L668 472 Z" fill="rgba(124,255,178,0.08)" stroke="rgba(124,255,178,0.25)" />
        <circle cx="640" cy="465" r="2" fill="#7cffb2" />
      </g>

      {/* radio mast */}
      <g>
        <line x1="1042" y1="540" x2="1042" y2="500" stroke="rgba(237,233,224,0.4)" />
        <line x1="1036" y1="500" x2="1048" y2="500" stroke="rgba(237,233,224,0.4)" />
        <path d="M1028 492 a18 18 0 0 1 28 0" fill="none" stroke="rgba(255,179,71,0.5)" />
        <path d="M1018 484 a30 30 0 0 1 48 0" fill="none" stroke="rgba(255,179,71,0.25)" />
        <circle cx="1042" cy="498" r="2.5" fill="#ffb347" />
      </g>

      {/* earthing pits */}
      <g>
        {[300, 330, 360].map((x) => (
          <g key={x}>
            <line x1={x} y1="280" x2={x} y2="548" stroke="rgba(237,233,224,0.09)" strokeDasharray="2 6" />
            <circle cx={x} cy="548" r="4" fill="none" stroke="rgba(237,233,224,0.25)" />
          </g>
        ))}
        <text x="250" y="576" textAnchor="middle" fill="rgba(237,233,224,0.28)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          EARTH PITS
        </text>
      </g>

      {/* direction labels */}
      <g>
        <text x="60" y="258" fill="rgba(237,233,224,0.24)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
          ← TO MUMBAI
        </text>
        <text x="1140" y="438" textAnchor="end" fill="rgba(237,233,224,0.24)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
          TO PUNE →
        </text>
      </g>

      {/* interactive nodes */}
      {infraNodes.map((item) => {
        const position = positions[item.key];
        if (!position) return null;
        const muted = isMuted(item.division);
        const isSelected = selected === item.key;
        return (
          <g
            key={item.key}
            role="button"
            tabIndex={0}
            aria-label={`${item.label}${muted ? " (outside the current filter)" : ""}`}
            aria-pressed={isSelected}
            className="exp-node"
            data-selected={isSelected}
            data-muted={muted}
            onClick={() => {
              if (!muted) onSelect(item.key);
            }}
            onKeyDown={(event) => {
              if ((event.key === "Enter" || event.key === " ") && !muted) {
                event.preventDefault();
                onSelect(item.key);
              }
            }}
          >
            <title>{item.label}</title>
            <circle className="exp-node-hit" cx={position.x} cy={position.y} r="26" />
            {isSelected ? (
              <circle cx={position.x} cy={position.y} r="20" fill="none" stroke="rgba(124,255,178,0.4)">
                <animate attributeName="r" values="14;26" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            ) : null}
            <circle
              cx={position.x}
              cy={position.y}
              r="6"
              fill="rgba(6,8,10,0.55)"
            />
            <circle
              className="exp-node-ring"
              cx={position.x}
              cy={position.y}
              r={isSelected ? 12 : 9}
              fill="none"
              stroke="rgba(237,233,224,0.45)"
              strokeWidth="1.2"
            />
            <circle
              className="exp-node-core"
              cx={position.x}
              cy={position.y}
              r="3"
              fill={isSelected ? "#7cffb2" : "rgba(237,233,224,0.75)"}
            />
            <text
              className="exp-node-label"
              x={position.labelX}
              y={position.labelY}
              textAnchor="middle"
              fill={isSelected ? "#7cffb2" : "rgba(237,233,224,0.55)"}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="9.5"
              letterSpacing="1.1"
            >
              {item.short.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* title block */}
      <g opacity="0.6">
        <rect x="940" y="620" width="200" height="34" fill="none" stroke="rgba(237,233,224,0.2)" />
        <line x1="1040" y1="620" x2="1040" y2="654" stroke="rgba(237,233,224,0.2)" />
        <text x="950" y="634" fill="rgba(237,233,224,0.4)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          SIG-TEL / S&amp;T
        </text>
        <text x="950" y="646" fill="rgba(237,233,224,0.25)" fontFamily="IBM Plex Mono, monospace" fontSize="6" letterSpacing="1">
          TYPICAL STATION
        </text>
        <text x="1050" y="640" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          DWG 04.1
        </text>
      </g>
    </svg>
  );
}

function Track({
  y,
  x1 = 40,
  x2 = 1160,
  label,
  dashed = false,
}: {
  y: number;
  x1?: number;
  x2?: number;
  label: string;
  dashed?: boolean;
}) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="rgba(237,233,224,0.5)" strokeWidth="1.5" />
      <line x1={x1} y1={y + 18} x2={x2} y2={y + 18} stroke="rgba(237,233,224,0.5)" strokeWidth="1.5" />
      {Array.from({ length: Math.floor((x2 - x1) / 26) }).map((_, i) => (
        <line
          key={i}
          x1={x1 + i * 26 + 8}
          y1={y - 3}
          x2={x1 + i * 26 + 8}
          y2={y + 21}
          stroke="rgba(237,233,224,0.13)"
          strokeWidth="1"
        />
      ))}
      {dashed ? (
        <line x1={x1} y1={y + 9} x2={x2} y2={y + 9} stroke="rgba(237,233,224,0.2)" strokeDasharray="8 6" />
      ) : null}
      <text
        x={x1 + 6}
        y={y - 9}
        fill="rgba(237,233,224,0.25)"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="6.5"
        letterSpacing="1.4"
      >
        {label}
      </text>
    </g>
  );
}

function Signal({ x, y, color, label }: { x: number; y: number; color: string; label: string }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + 64} stroke="rgba(237,233,224,0.35)" strokeWidth="1.2" />
      <circle cx={x} cy={y - 4} r="8" fill="rgba(6,8,10,0.9)" stroke="rgba(237,233,224,0.4)" />
      <circle cx={x} cy={y - 4} r="3.2" fill={color} />
      <circle cx={x} cy={y - 4} r="10" fill="none" stroke={color} opacity="0.18">
        <animate attributeName="r" values="8;14" dur="3.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.3;0" dur="3.4s" repeatCount="indefinite" />
      </circle>
      <text x={x + 14} y={y - 1} fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5">
        {label}
      </text>
    </g>
  );
}

function AxleCounter({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 7} y={y + 22} width="14" height="8" rx="1" fill="#ffb347" opacity="0.8" />
      <path d={`M${x - 16} ${y + 18} a10 10 0 0 1 0 14`} fill="none" stroke="rgba(255,179,71,0.5)" />
      <path d={`M${x - 24} ${y + 14} a16 16 0 0 1 0 22`} fill="none" stroke="rgba(255,179,71,0.28)" />
    </g>
  );
}
