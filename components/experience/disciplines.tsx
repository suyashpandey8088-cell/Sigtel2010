import Link from "next/link";

const signallingItems = [
  "Electronic & relay interlocking",
  "Level-crossing gate interlocking",
  "Signals, points & axle counters",
  "Earthing & surge protection",
];

const telecomItems = [
  "OFC, HDPE duct & splicing",
  "SDH & IP-MPLS transmission",
  "IP CCTV, PA & EPABX",
  "NMS, AMC & CAMC",
];

export function Disciplines() {
  return (
    <section id="disciplines" className="relative border-b border-edge bg-carbon py-[clamp(4.5rem,8vw,8rem)]">
      <div className="exp-edge">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-edge pb-5">
          <div>
            <p className="exp-kicker mb-5">03 / Two disciplines</p>
            <h2 className="exp-display text-[clamp(2.2rem,6vw,5.4rem)] leading-[0.88]">
              One roof.
              <br />
              <span className="exp-serif mr-2 text-glow sm:mr-3">Two</span> systems.
            </h2>
          </div>
          <p className="max-w-[24rem] text-[13.5px] leading-[1.7] text-fog">
            Signalling and telecom crews sit under one engineering team. The interface between the
            signal, the gate, the fibre and the network has one accountable contractor.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <DisciplinePanel
            href="/signalling"
            index="01"
            title="Signalling"
            accent="var(--flare)"
            tag="Move safely"
            copy="Interlocking, signals, detection, gates and earthing — the layer that proves a train may move."
            items={signallingItems}
            diagram={<SignallingDiagram />}
          />
          <DisciplinePanel
            href="/telecommunications"
            index="02"
            title="Telecom"
            accent="var(--glow)"
            tag="Stay connected"
            copy="Fibre, transmission, surveillance and maintenance — the layer that keeps every command connected."
            items={telecomItems}
            diagram={<TelecomDiagram />}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="exp-label">Same crews · Same test records · Same accountability</p>
          <div className="flex gap-6">
            <span className="flex items-center gap-2 exp-label">
              <span className="h-[5px] w-[5px] rounded-full bg-flare" /> Signalling
            </span>
            <span className="flex items-center gap-2 exp-label">
              <span className="h-[5px] w-[5px] rounded-full bg-glow" /> Telecom
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function DisciplinePanel({
  href,
  index,
  title,
  accent,
  tag,
  copy,
  items,
  diagram,
}: {
  href: string;
  index: string;
  title: string;
  accent: string;
  tag: string;
  copy: string;
  items: string[];
  diagram: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      data-cursor="Explore"
      className="disc-panel group relative flex min-h-[520px] flex-col justify-between overflow-hidden border border-edge bg-panel p-5 sm:p-7"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: `radial-gradient(70% 60% at 50% 40%, ${accent}0f, transparent 70%)` }}
      />

      <div className="flex items-start justify-between">
        <div>
          <p className="exp-label" style={{ color: accent }}>
            {index} / {tag}
          </p>
          <h3 className="exp-display mt-3 text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[0.9]">
            {title}
          </h3>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-edge transition-colors duration-500 group-hover:border-bone/60">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M1 11 11 1M4 1h7v7" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </span>
      </div>

      <div className="relative my-6 h-[220px] w-full sm:h-[250px]">{diagram}</div>

      <div>
        <p className="max-w-[26rem] text-[13px] leading-[1.6] text-bone/60">{copy}</p>
        <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 border-t border-edge-soft pt-2 font-plex text-[9.5px] uppercase tracking-[0.1em] text-bone/70"
            >
              <span className="h-[3px] w-[3px] rounded-full" style={{ background: accent }} />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

function SignallingDiagram() {
  return (
    <svg viewBox="0 0 420 270" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sig-route" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff5c4d" stopOpacity="0.1" />
          <stop offset="1" stopColor="#7cffb2" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* faint grid */}
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={`v${i}`} x1={30 + i * 72} y1="20" x2={30 + i * 72} y2="250" stroke="rgba(237,233,224,0.045)" />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <line key={`h${i}`} x1="20" y1={50 + i * 55} x2="400" y2={50 + i * 55} stroke="rgba(237,233,224,0.045)" />
      ))}

      {/* tracks */}
      <line x1="20" y1="208" x2="400" y2="208" stroke="rgba(237,233,224,0.5)" strokeWidth="1.4" />
      <line x1="20" y1="222" x2="400" y2="222" stroke="rgba(237,233,224,0.5)" strokeWidth="1.4" />
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={26 + i * 24} y1="203" x2={26 + i * 24} y2="227" stroke="rgba(237,233,224,0.16)" />
      ))}

      {/* loop / points */}
      <g className="sig-points">
        <line x1="150" y1="208" x2="300" y2="168" stroke="rgba(237,233,224,0.5)" strokeWidth="1.4" />
        <line x1="150" y1="222" x2="300" y2="182" stroke="rgba(237,233,224,0.5)" strokeWidth="1.4" />
        <circle cx="150" cy="215" r="4" fill="#06080a" stroke="rgba(255,179,71,0.9)" strokeWidth="1.2" />
        <text x="164" y="198" fill="rgba(255,179,71,0.75)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          POINTS / DETECTED
        </text>
      </g>

      {/* route line */}
      <path
        d="M60 215 H300"
        fill="none"
        stroke="url(#sig-route)"
        strokeWidth="3"
        strokeDasharray="4 7"
        className="animate-flow"
        opacity="0.85"
      />

      {/* signal mast */}
      <g>
        <line x1="104" y1="208" x2="104" y2="112" stroke="rgba(237,233,224,0.5)" />
        <rect x="92" y="70" width="24" height="46" rx="11" fill="#0b100e" stroke="rgba(237,233,224,0.4)" />
        <circle cx="104" cy="82" r="6" fill="rgba(255,92,77,0.18)" stroke="rgba(255,92,77,0.4)" />
        <circle
          cx="104"
          cy="98"
          r="7"
          fill="#7cffb2"
          className="transition-all duration-700 group-hover:opacity-30"
          style={{ filter: "drop-shadow(0 0 6px rgba(124,255,178,0.8))" }}
        />
        <line x1="116" y1="120" x2="140" y2="120" stroke="rgba(237,233,224,0.25)" />
        <text x="144" y="122" fill="rgba(237,233,224,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          R456
        </text>
      </g>

      {/* axle counter */}
      <g>
        <rect x="196" y="214" width="16" height="9" rx="1" fill="#ffb347" opacity="0.85" />
        <path d="M188 208 a10 10 0 0 1 0 12" stroke="rgba(255,179,71,0.5)" fill="none" />
        <path d="M182 204 a16 16 0 0 1 0 20" stroke="rgba(255,179,71,0.3)" fill="none" />
        <text x="190" y="242" fill="rgba(237,233,224,0.4)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          AXLE COUNTER
        </text>
      </g>

      {/* train */}
      <g className="sig-train">
        <rect x="36" y="199" width="34" height="12" rx="3" fill="rgba(237,233,224,0.9)" />
        <rect x="40" y="201" width="8" height="4" rx="1" fill="#06080a" opacity="0.6" />
        <circle cx="44" cy="212" r="2" fill="#06080a" opacity="0.8" />
        <circle cx="63" cy="212" r="2" fill="#06080a" opacity="0.8" />
        <rect x="66" y="203" width="3" height="4" fill="#7cffb2" />
      </g>

      <text x="20" y="34" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
        FIG. A — INTERLOCKED ROUTE
      </text>
      <text x="400" y="34" textAnchor="end" fill="rgba(237,233,224,0.25)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
        NOT TO SCALE
      </text>
    </svg>
  );
}

function TelecomDiagram() {
  const nodes = [
    { x: 78, y: 92, label: "OFC" },
    { x: 196, y: 58, label: "SDH" },
    { x: 318, y: 108, label: "MPLS" },
    { x: 132, y: 188, label: "NMS" },
    { x: 254, y: 204, label: "CCTV" },
    { x: 354, y: 204, label: "PA" },
    { x: 44, y: 198, label: "HQ" },
  ];
  const links: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 4],
    [0, 6],
    [3, 6],
  ];

  return (
    <svg viewBox="0 0 420 270" className="h-full w-full" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={`v${i}`} x1={30 + i * 72} y1="20" x2={30 + i * 72} y2="250" stroke="rgba(237,233,224,0.045)" />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <line key={`h${i}`} x1="20" y1={50 + i * 55} x2="400" y2={50 + i * 55} stroke="rgba(237,233,224,0.045)" />
      ))}

      {links.map(([a, b], i) => {
        const start = nodes[a];
        const end = nodes[b];
        return (
          <g key={`${a}-${b}`}>
            <line
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="rgba(124,255,178,0.22)"
              strokeWidth="1"
            />
            <line
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="#7cffb2"
              strokeWidth="1.4"
              strokeDasharray="3 10"
              className="animate-flow"
              style={{ animationDelay: `${i * 0.4}s`, animationDuration: `${5 + i * 0.5}s` }}
              opacity="0.75"
            />
          </g>
        );
      })}

      {nodes.map((node) => (
        <g key={node.label}>
          <circle cx={node.x} cy={node.y} r="13" fill="rgba(124,255,178,0.05)" />
          <circle cx={node.x} cy={node.y} r="5" fill="#0b100f" stroke="rgba(124,255,178,0.8)" strokeWidth="1.2">
            <animate attributeName="r" values="4.5;6;4.5" dur="4s" repeatCount="indefinite" begin={`${node.x / 300}s`} />
          </circle>
          <circle cx={node.x} cy={node.y} r="1.8" fill="#7cffb2" />
          <text
            x={node.x}
            y={node.y - 14}
            textAnchor="middle"
            fill="rgba(237,233,224,0.55)"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="6.5"
            letterSpacing="1"
          >
            {node.label}
          </text>
        </g>
      ))}

      {/* radio mast */}
      <g>
        <line x1="86" y1="250" x2="96" y2="140" stroke="rgba(237,233,224,0.45)" />
        <line x1="110" y1="250" x2="96" y2="140" stroke="rgba(237,233,224,0.3)" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={92 - i * 2} y1={220 - i * 26} x2={104 + i * 2} y2={220 - i * 26} stroke="rgba(237,233,224,0.25)" />
        ))}
        <circle cx="96" cy="140" r="3" fill="#ffb347" />
        <path d="M84 134 a16 16 0 0 1 24 0" stroke="rgba(255,179,71,0.5)" fill="none" />
        <path d="M76 126 a28 28 0 0 1 40 0" stroke="rgba(255,179,71,0.25)" fill="none" />
        <text x="96" y="264" textAnchor="middle" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="1">
          VHF RADIO
        </text>
      </g>

      <text x="20" y="34" fill="rgba(237,233,224,0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
        FIG. B — NETWORK TOPOLOGY
      </text>
      <text x="400" y="34" textAnchor="end" fill="rgba(237,233,224,0.25)" fontFamily="IBM Plex Mono, monospace" fontSize="7" letterSpacing="1.5">
        LIVE LINKS
      </text>
    </svg>
  );
}
